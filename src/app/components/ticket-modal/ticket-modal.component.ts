import { Component, EventEmitter, Input, OnInit, Output, ViewChild, inject, signal } from '@angular/core';
import { DatePipe, NgStyle, UpperCasePipe } from '@angular/common';
import QRCode from 'qrcode';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { ToastService } from '../../services/toast.service';
import { downloadIcs, shareEvent } from '../../utils/calendar';
import { SheetComponent } from '../sheet/sheet.component';

/**
 * COMPOSANT IMBRIQUÉ : le billet électronique (enfant de MyTicketsComponent).
 * - @Input event / reservation / justBooked ; @Output closed ;
 * - s'affiche dans le composant réutilisable <app-sheet> ;
 * - génère un QR code avec la bibliothèque qrcode.
 */
@Component({
  selector: 'app-ticket-modal',
  standalone: true,
  imports: [DatePipe, UpperCasePipe, NgStyle, CurrencyTndPipe, SheetComponent],
  template: `
    <app-sheet #sheet labelledBy="ticket-title" width="46rem" (closed)="closed.emit()">
      <div class="p-4 sm:p-5">
        @if (justBooked) {
          <p class="mb-3 text-center font-display text-2xl font-bold uppercase" role="status">Réservation confirmée</p>
        }

        <!-- Billet vertical sur mobile, horizontal avec un talon à partir de la tablette -->
        <div class="bg-stage text-house md:grid md:grid-cols-[1fr_2px_13rem]">
          <div>
            <div class="flex items-center justify-between border-b-2 border-house px-5 py-3">
              <img src="logo.png" alt="EventTicket" class="h-5 w-auto" />
              <span class="font-display text-sm font-bold uppercase tracking-[0.14em]">Billet</span>
            </div>

            <div class="px-5 pt-4">
              <p class="font-display text-sm font-bold uppercase tracking-[0.14em] text-ink-muted">{{ event.category }}</p>
              <h2 id="ticket-title" class="mt-1 text-4xl sm:text-5xl">{{ event.title }}</h2>
            </div>

            <dl class="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 text-sm">
              <div>
                <dt class="text-ink-muted">Date</dt>
                <dd class="font-bold first-letter:uppercase">{{ event.date | date: 'EEE d MMM yyyy' }}</dd>
              </div>
              <div>
                <dt class="text-ink-muted">Heure</dt>
                <dd class="font-bold">{{ event.time || 'À confirmer' }}</dd>
              </div>
              <div class="col-span-2">
                <dt class="text-ink-muted">Lieu</dt>
                <dd class="font-bold">{{ event.venue }}</dd>
              </div>
              <div>
                <dt class="text-ink-muted">Au nom de</dt>
                <dd class="truncate font-bold">{{ reservation.customerName }}</dd>
              </div>
              <div>
                <dt class="text-ink-muted">Total</dt>
                <dd class="font-bold">{{ reservation.totalPrice | currencyTnd }}</dd>
              </div>
              <div class="col-span-2">
                <dt class="text-ink-muted">Places</dt>
                <dd class="mt-1 flex flex-wrap gap-1.5">
                  @for (seat of reservation.seats; track seat) {
                    <span class="rounded-t-[6px] rounded-b-[2px] bg-house px-2.5 py-1 font-display text-lg font-bold leading-none text-stage">{{ seat }}</span>
                  }
                </dd>
              </div>
            </dl>
          </div>

          <!-- Ligne de découpe avec encoches, comme un billet papier -->
          <div class="ticket-tear" aria-hidden="true"></div>

          <div class="flex items-center gap-4 px-5 py-4 md:flex-col md:justify-center md:gap-3 md:text-center">
            @if (qr()) {
              <!-- Directive prédéfinie [ngStyle] : le QR code est rendu net (pixels carrés, pas de lissage) -->
              <img [src]="qr()" alt="QR code du billet" class="anim-in h-28 w-28 shrink-0 md:h-36 md:w-36" [ngStyle]="{ 'image-rendering': 'pixelated' }" />
            } @else {
              <div class="h-28 w-28 shrink-0 animate-pulse bg-house/10 md:h-36 md:w-36" aria-label="QR code en préparation"></div>
            }
            <div>
              <p class="text-sm text-ink-muted">Code</p>
              <!-- Pipe prédéfini uppercase -->
              <p class="font-display text-2xl font-bold tracking-wider">{{ code | uppercase }}</p>
              <p class="mt-1 text-sm text-ink-muted">À présenter à l'entrée.</p>
            </div>
          </div>
        </div>

        <div class="mt-3 grid grid-cols-3 gap-2 md:ml-auto md:max-w-md">
          <button type="button" class="btn-quiet px-2 text-sm" (click)="addToCalendar()">Calendrier</button>
          <button type="button" class="btn-quiet px-2 text-sm" (click)="share()">Partager</button>
          <button type="button" class="btn px-2 text-sm" (click)="sheet.close()" autofocus>Fermer</button>
        </div>
      </div>
    </app-sheet>
  `
})
export class TicketModalComponent implements OnInit {
  @Input({ required: true }) event!: EventItem;
  @Input({ required: true }) reservation!: Reservation;
  @Input() justBooked = false;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('sheet') sheet?: SheetComponent;

  private readonly toast = inject(ToastService);
  readonly qr = signal('');
  code = '';

  ngOnInit(): void {
    this.code = `ET-${(this.reservation.id ?? '').slice(0, 8)}`;
    const payload = JSON.stringify({ t: 'eventticket', r: this.reservation.id, e: this.event.id, s: this.reservation.seats });
    QRCode.toDataURL(payload, { margin: 1, width: 256, errorCorrectionLevel: 'M', color: { dark: '#021D48', light: '#EEF2F8' } })
      .then((url) => this.qr.set(url))
      .catch(() => this.qr.set(''));
  }

  addToCalendar(): void {
    downloadIcs(this.event, this.reservation.seats);
    this.toast.show('Fichier calendrier téléchargé');
  }

  async share(): Promise<void> {
    const result = await shareEvent(this.event);
    if (result === 'copied') this.toast.show('Lien copié', 'success');
    if (result === 'failed') this.toast.show('Impossible de partager le lien', 'alert');
  }
}
