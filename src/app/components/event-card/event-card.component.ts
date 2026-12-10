import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { EventItem } from '../../models/event.model';
import { Reservation } from '../../models/reservation.model';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { DaysUntilPipe } from '../../pipes/days-until.pipe';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [DatePipe, CurrencyTndPipe, DaysUntilPipe],
  templateUrl: './event-card.component.html'
})
export class EventCardComponent {
  @Input() event!: EventItem;
  @Input() reservation?: Reservation;
  @Output() selectEvent = new EventEmitter<string>();
  @Output() cancelTicket = new EventEmitter<string>();

  get availableSeats(): number {
    return this.event.totalSeats - this.event.bookedSeats.length;
  }

  onBook(): void {
    this.selectEvent.emit(this.event.id);
  }

  onCancel(): void {
    if (this.reservation?.id) {
      this.cancelTicket.emit(this.reservation.id);
    }
  }
}
