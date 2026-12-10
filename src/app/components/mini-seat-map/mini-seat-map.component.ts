import { Component, Input } from '@angular/core';
import { AISLE_BEFORE_COL, SEAT_COLS, SEAT_ROWS, seatId } from '../../utils/seating';

/**
 * COMPOSANT IMBRIQUÉ (petit-enfant de la liste : EventList > EventCard > MiniSeatMap).
 * Petit plan qui montre le remplissage réel de la salle, d'après bookedSeats.
 * Plein = occupé, contour = libre, comme sur le grand plan.
 */
@Component({
  selector: 'app-mini-seat-map',
  standalone: true,
  template: `
    <div role="img" class="inline-block" [attr.aria-label]="summary">
      <div class="mb-1 h-1 rounded-b-full bg-stage/70" aria-hidden="true"></div>
      <div class="grid gap-[3px]" aria-hidden="true">
        @for (row of rows; track row) {
          <div class="flex gap-[3px]">
            @for (col of cols; track col) {
              @if (col === aisle) {
                <span class="w-[3px]"></span>
              }
              <span
                class="h-[9px] w-[9px] rounded-t-[3px]"
                [class]="booked.includes(seatId(row, col)) ? 'bg-muted' : 'border border-seat-edge/80'"
              ></span>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class MiniSeatMapComponent {
  @Input() booked: string[] = [];
  @Input() total = SEAT_ROWS.length * SEAT_COLS.length;

  readonly rows = SEAT_ROWS;
  readonly cols = SEAT_COLS;
  readonly aisle = AISLE_BEFORE_COL;
  readonly seatId = seatId;

  get summary(): string {
    return `Salle : ${this.booked.length} places réservées sur ${this.total}`;
  }
}
