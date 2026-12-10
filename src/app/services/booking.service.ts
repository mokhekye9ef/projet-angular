import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  selectedSeats = signal<string[]>([]);
  reservationCount = signal<number>(0);

  toggleSeat(seat: string): void {
    const current = this.selectedSeats();
    if (current.includes(seat)) {
      this.selectedSeats.set(current.filter((s) => s !== seat));
    } else if (current.length < 5) {
      this.selectedSeats.set([...current, seat]);
    }
  }

  clearSeats(): void {
    this.selectedSeats.set([]);
  }

  setReservationCount(count: number): void {
    this.reservationCount.set(count);
  }
}
