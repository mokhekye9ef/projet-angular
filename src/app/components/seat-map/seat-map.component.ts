import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SeatStatusDirective } from '../../directives/seat-status.directive';

@Component({
  selector: 'app-seat-map',
  standalone: true,
  imports: [SeatStatusDirective],
  templateUrl: './seat-map.component.html'
})
export class SeatMapComponent {
  @Input() bookedSeats: string[] = [];
  @Input() selectedSeats: string[] = [];
  @Output() seatToggled = new EventEmitter<string>();

  rows = ['A', 'B', 'C', 'D'];
  cols = [1, 2, 3, 4, 5, 6];

  getSeatId(row: string, col: number): string {
    return `${row}${col}`;
  }

  getSeatStatus(seatId: string): 'available' | 'selected' | 'booked' {
    if (this.bookedSeats.includes(seatId)) return 'booked';
    if (this.selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  }

  onToggle(seatId: string): void {
    if (!this.bookedSeats.includes(seatId)) {
      this.seatToggled.emit(seatId);
    }
  }
}
