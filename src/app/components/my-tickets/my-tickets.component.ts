import { Component, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { ReservationService } from '../../services/reservation.service';
import { BookingService } from '../../services/booking.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { DaysUntilPipe } from '../../pipes/days-until.pipe';
import { TicketModalComponent } from '../ticket-modal/ticket-modal.component';
import { SheetComponent } from '../sheet/sheet.component';
import { ToastService } from '../../services/toast.service';
import { FilterHeaderComponent, matchesEventFilter } from '../filter-header/filter-header.component';
import { startsAt } from '../../utils/seating';

interface TicketView {
  reservation: Reservation;
  event: EventItem;
}

/**
 * COMPOSANT PAGE (route /my-tickets, chargée en lazy loading) : les billets réservés.
 * - forkJoin lance deux requêtes HTTP en parallèle (réservations + événements) ;
 * - composants enfants : app-filter-header, app-ticket-modal, app-sheet ;
 * - pipes : date (prédéfini), currencyTnd et daysUntil (personnalisés).
 */
@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, DaysUntilPipe, FilterHeaderComponent, TicketModalComponent, SheetComponent],
  templateUrl: './my-tickets.component.html'
})
export class MyTicketsComponent implements OnInit {
  tickets = signal<TicketView[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('Tous');
  loading = signal(true);
  loadError = signal(false);
  openTicket = signal<TicketView | null>(null);
  justBooked = signal(false);
  /** Billet affiché dans la fenêtre de confirmation d'annulation. */
  confirmingCancel = signal<TicketView | null>(null);
  cancelling = signal(false);
  cancelError = signal('');

  @ViewChild('cancelSheet') cancelSheet?: SheetComponent;
  private readonly toast = inject(ToastService);

  filteredTickets = computed(() =>
    this.tickets()
      .filter((t) => matchesEventFilter(t.event, this.selectedCategory(), this.searchTerm()))
      .sort((a, b) => startsAt(a.event) - startsAt(b.event))
  );

  constructor(
    private eventService: EventService,
    private reservationService: ReservationService,
    private bookingService: BookingService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(false);
    forkJoin({
      reservations: this.reservationService.getAll(),
      events: this.eventService.getEvents()
    }).subscribe({
      next: ({ reservations, events }) => {
        const mapped = reservations.map((reservation) => ({
          reservation,
          event: events.find((e) => e.id === reservation.eventId) ?? this.buildFallbackEvent(reservation)
        }));
        this.tickets.set(mapped);
        this.bookingService.setReservationCount(mapped.length);
        this.loading.set(false);
        this.openNewBooking(mapped);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      }
    });
  }

  showTicket(ticket: TicketView): void {
    this.openTicket.set(ticket);
  }

  closeTicket(): void {
    this.openTicket.set(null);
    this.justBooked.set(false);
  }

  askCancel(ticket: TicketView): void {
    this.cancelError.set('');
    this.confirmingCancel.set(ticket);
  }

  keep(): void {
    this.confirmingCancel.set(null);
    this.cancelling.set(false);
  }

  /**
   * Annulation : DELETE de la réservation, puis on relit l'événement et on libère
   * ses places (PATCH). switchMap enchaîne les requêtes HTTP l'une après l'autre.
   */
  cancelReservation(ticket: TicketView): void {
    const id = ticket.reservation.id;
    if (!id) return;
    this.cancelling.set(true);
    this.cancelError.set('');
    this.reservationService
      .delete(id)
      .pipe(
        switchMap(() => this.eventService.getEventById(ticket.event.id)),
        switchMap((fresh) =>
          this.eventService.updateEventSeats(
            fresh.id,
            fresh.bookedSeats.filter((s) => !ticket.reservation.seats.includes(s))
          )
        )
      )
      .subscribe({
        next: () => {
          this.cancelSheet?.close();
          this.removeLocally(id);
          this.toast.show(`Réservation annulée. ${ticket.reservation.seats.join(', ')} de nouveau libres.`, 'success');
        },
        error: () => {
          // La réservation a pu être supprimée même si la libération a échoué : on recharge la liste.
          this.cancelling.set(false);
          this.cancelError.set("L'annulation n'a pas abouti. Réessayez dans un instant.");
          this.load();
        }
      });
  }

  private removeLocally(id: string): void {
    const updated = this.tickets().filter((t) => t.reservation.id !== id);
    this.tickets.set(updated);
    this.bookingService.setReservationCount(updated.length);
  }

  /** Après une réservation, l'URL contient ?nouveau=<id> (query param) : on ouvre ce billet directement. */
  private openNewBooking(tickets: TicketView[]): void {
    const newId = this.route.snapshot.queryParamMap.get('nouveau');
    if (!newId) return;
    const fresh = tickets.find((t) => t.reservation.id === newId);
    if (fresh) {
      this.justBooked.set(true);
      this.openTicket.set(fresh);
    }
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  private buildFallbackEvent(res: Reservation): EventItem {
    return {
      id: res.eventId,
      title: res.eventTitle,
      category: 'Concert',
      date: res.eventDate,
      time: '',
      venue: 'Lieu non communiqué',
      price: res.totalPrice,
      totalSeats: 24,
      bookedSeats: res.seats,
      image: '',
      description: ''
    };
  }
}
