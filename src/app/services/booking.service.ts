import { Injectable, signal } from '@angular/core';
import { MAX_SEATS_PER_BOOKING } from '../utils/seating';

/**
 * SERVICE PARTAGÉ entre composants (singleton grâce à providedIn: 'root').
 * Il garde la sélection de places en cours dans des signals :
 * on peut commencer à choisir sur l'accueil et terminer sur la page détail,
 * et la barre de navigation lit le nombre de réservations pour son badge.
 * La sélection appartient à un seul événement à la fois.
 */
@Injectable({
  providedIn: 'root'
})
export class BookingService {
  selectedSeats = signal<string[]>([]);
  eventId = signal<string | null>(null);
  /** Vrai pendant 2,5 s quand on essaie de dépasser le maximum de places (message d'alerte). */
  limitHit = signal(false);
  reservationCount = signal<number>(0);

  private limitTimer?: ReturnType<typeof setTimeout>;

  toggleSeat(eventId: string, seat: string): void {
    if (this.eventId() !== eventId) {
      this.eventId.set(eventId);
      this.selectedSeats.set([]);
    }
    const current = this.selectedSeats();
    if (current.includes(seat)) {
      this.selectedSeats.set(current.filter((s) => s !== seat));
    } else if (current.length < MAX_SEATS_PER_BOOKING) {
      this.selectedSeats.set([...current, seat]);
    } else {
      this.limitHit.set(true);
      clearTimeout(this.limitTimer);
      this.limitTimer = setTimeout(() => this.limitHit.set(false), 2500);
    }
  }

  /** Garde la sélection seulement si elle concerne cet événement. */
  useEvent(eventId: string): void {
    if (this.eventId() !== eventId) {
      this.eventId.set(eventId);
      this.selectedSeats.set([]);
    }
  }

  /** Retire les places réservées entre-temps par quelqu'un d'autre. */
  dropUnavailable(bookedSeats: string[]): void {
    this.selectedSeats.update((seats) => seats.filter((s) => !bookedSeats.includes(s)));
  }

  clearSeats(): void {
    this.selectedSeats.set([]);
    this.eventId.set(null);
  }

  setReservationCount(count: number): void {
    this.reservationCount.set(count);
  }
}
