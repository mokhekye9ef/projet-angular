import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { SeatMapComponent } from '../seat-map/seat-map.component';
import { BookingFormComponent } from '../booking-form/booking-form.component';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, SeatMapComponent, BookingFormComponent],
  templateUrl: './event-detail.component.html'
})
export class EventDetailComponent implements OnInit, OnDestroy {
  event = signal<EventItem | null>(null);
  loading = signal(true);
  submitting = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    public bookingService: BookingService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.eventService.getEventById(id).subscribe({
        next: (data) => {
          this.event.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.bookingService.clearSeats();
  }

  onSeatToggled(seat: string): void {
    this.bookingService.toggleSeat(seat);
  }

  onBookingSubmitted(customer: { name: string; email: string; phone: string }): void {
    const currentEvent = this.event();
    if (!currentEvent) return;
    this.submitting.set(true);
    const seats = this.bookingService.selectedSeats();
    const updatedBookedSeats = [...currentEvent.bookedSeats, ...seats];

    const reservation: Reservation = {
      eventId: currentEvent.id,
      eventTitle: currentEvent.title,
      eventDate: currentEvent.date,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      seats,
      totalPrice: seats.length * currentEvent.price,
      createdAt: new Date().toISOString().split('T')[0]
    };

    this.eventService
      .createReservation(reservation)
      .pipe(switchMap(() => this.eventService.updateEventSeats(currentEvent.id, updatedBookedSeats)))
      .subscribe({
        next: () => {
          this.bookingService.clearSeats();
          this.submitting.set(false);
          this.router.navigate(['/my-tickets']);
        },
        error: () => {
          this.submitting.set(false);
        }
      });
  }
}
