import { Component, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, map, switchMap } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { ReservationService } from '../../services/reservation.service';
import { BookingService } from '../../services/booking.service';
import { FavoritesService } from '../../services/favorites.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { SeatMapComponent } from '../seat-map/seat-map.component';
import { BookingFormComponent } from '../booking-form/booking-form.component';
import { SheetComponent } from '../sheet/sheet.component';
import { ToastService } from '../../services/toast.service';
import { downloadIcs, shareEvent } from '../../utils/calendar';
import { LAST_SEATS_THRESHOLD, seatsLeft } from '../../utils/seating';

/**
 * COMPOSANT PAGE (route /events/:id) : choix des places et réservation.
 * - lit l'événement fourni par le resolver (route.snapshot.data) ;
 * - composants enfants : app-seat-map, app-booking-form, app-sheet ;
 * - réserve en enchaînant les requêtes HTTP avec switchMap :
 *   relire l'événement, créer la réservation, puis marquer les places comme prises.
 */
@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, SeatMapComponent, BookingFormComponent, SheetComponent],
  templateUrl: './event-detail.component.html'
})
export class EventDetailComponent implements OnInit, OnDestroy {
  event = signal<EventItem | null>(null);
  loading = signal(true);
  loadError = signal(false);
  submitting = signal(false);
  submitError = signal('');
  shareLabel = signal('Partager');
  /** Coordonnées saisies, en attente de confirmation dans la fenêtre de vérification. */
  pending = signal<{ name: string; email: string; phone: string } | null>(null);

  @ViewChild('review') reviewSheet?: SheetComponent;
  private readonly toast = inject(ToastService);

  readonly lastSeats = LAST_SEATS_THRESHOLD;
  left = computed(() => {
    const ev = this.event();
    return ev ? seatsLeft(ev) : 0;
  });

  private id = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    private reservationService: ReservationService,
    public bookingService: BookingService,
    public favorites: FavoritesService
  ) {}

  /** Cycle de vie : appelé une fois, à la création du composant. */
  ngOnInit(): void {
    // Paramètre de route :id (ex. /events/3 → '3').
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    // On garde les places choisies sur l'accueil seulement si elles concernent cet événement.
    this.bookingService.useEvent(this.id);
    // Événement déjà chargé par le resolver (null si la requête a échoué).
    const resolved = this.route.snapshot.data['event'] as EventItem | null | undefined;
    if (resolved) {
      this.show(resolved);
    } else if (resolved === null) {
      this.loadError.set(true);
      this.loading.set(false);
    } else {
      this.load();
    }
  }

  private show(data: EventItem): void {
    this.event.set(data);
    this.bookingService.dropUnavailable(data.bookedSeats);
    this.loading.set(false);
    if (this.route.snapshot.fragment === 'coordonnees' && this.bookingService.selectedSeats().length) {
      setTimeout(() => document.getElementById('coordonnees')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  }

  /** Cycle de vie : en quittant la page, on vide la sélection de places. */
  ngOnDestroy(): void {
    this.bookingService.clearSeats();
  }

  /** Recharge l'événement (bouton « Réessayer » de l'état d'erreur). */
  load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.eventService.getEventById(this.id).subscribe({
      next: (data) => this.show(data),
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      }
    });
  }

  onSeatToggled(seat: string): void {
    this.submitError.set('');
    this.bookingService.toggleSeat(this.id, seat);
  }

  toggleFavorite(ev: EventItem): void {
    this.favorites.toggle(ev.id);
    this.toast.show(this.favorites.has(ev.id) ? 'Ajouté à vos favoris' : 'Retiré de vos favoris');
  }

  addToCalendar(ev: EventItem): void {
    downloadIcs(ev);
    this.toast.show('Fichier calendrier téléchargé');
  }

  async share(ev: EventItem): Promise<void> {
    const result = await shareEvent(ev);
    if (result === 'copied') this.toast.show('Lien copié', 'success');
    if (result === 'failed') this.toast.show("Impossible de partager le lien", 'alert');
  }

  /** Reçu de l'enfant <app-booking-form> (@Output) : on ouvre la fenêtre de vérification. */
  onBookingSubmitted(customer: { name: string; email: string; phone: string }): void {
    if (!this.event() || this.bookingService.selectedSeats().length === 0) return;
    this.submitError.set('');
    this.pending.set(customer);
  }

  closeReview(): void {
    this.pending.set(null);
  }

  /** Confirmation finale : enchaîne les requêtes HTTP de la réservation. */
  confirmBooking(): void {
    const customer = this.pending();
    const seats = this.bookingService.selectedSeats();
    if (!customer || !this.event() || seats.length === 0) return;
    this.submitting.set(true);
    this.submitError.set('');

    // On relit d'abord la salle : quelqu'un a pu prendre ces places entre-temps.
    this.eventService
      .getEventById(this.id)
      .pipe(
        switchMap((fresh) => {
          this.event.set(fresh);
          const taken = seats.filter((s) => fresh.bookedSeats.includes(s));
          if (taken.length) {
            this.bookingService.dropUnavailable(fresh.bookedSeats);
            this.submitError.set(
              `${taken.join(', ')} ${taken.length > 1 ? 'viennent' : 'vient'} d'être réservée${taken.length > 1 ? 's' : ''}. Choisissez d'autres places.`
            );
            this.submitting.set(false);
            this.reviewSheet?.close();
            return EMPTY;
          }
          const reservation: Reservation = {
            eventId: fresh.id,
            eventTitle: fresh.title,
            eventDate: fresh.date,
            customerName: customer.name.trim(),
            customerEmail: customer.email.trim(),
            customerPhone: customer.phone,
            seats,
            totalPrice: seats.length * fresh.price,
            createdAt: new Date().toISOString().split('T')[0]
          };
          return this.reservationService.create(reservation).pipe(
            switchMap((created) =>
              this.eventService
                .updateEventSeats(fresh.id, [...fresh.bookedSeats, ...seats])
                .pipe(map(() => created))
            )
          );
        })
      )
      .subscribe({
        next: (created) => {
          this.bookingService.clearSeats();
          this.bookingService.setReservationCount(this.bookingService.reservationCount() + 1);
          this.submitting.set(false);
          this.router.navigate(['/my-tickets'], { queryParams: { nouveau: created.id } });
        },
        error: () => {
          this.submitting.set(false);
          this.submitError.set("La réservation n'a pas abouti. Vos places sont toujours sélectionnées, réessayez.");
          this.reviewSheet?.close();
        }
      });
  }
}
