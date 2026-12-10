import { EventItem } from '../models/event.model';

/**
 * Constantes et fonctions utilitaires du plan de salle.
 * Tous les événements de db.json utilisent la même salle type : 4 rangs de 6 places.
 * L'interface l'indique comme "plan indicatif" tant que les vraies salles ne sont pas fournies.
 */
export const SEAT_ROWS = ['A', 'B', 'C', 'D'] as const;
export const SEAT_COLS = [1, 2, 3, 4, 5, 6] as const;
export const AISLE_BEFORE_COL = 4;
export const MAX_SEATS_PER_BOOKING = 5;
export const LAST_SEATS_THRESHOLD = 5;

export type SeatStatus = 'available' | 'selected' | 'booked';

export const seatId = (row: string, col: number) => `${row}${col}`;

export function seatsLeft(ev: Pick<EventItem, 'totalSeats' | 'bookedSeats'>): number {
  return Math.max(0, ev.totalSeats - ev.bookedSeats.length);
}

export function startsAt(ev: Pick<EventItem, 'date' | 'time'>): number {
  return new Date(`${ev.date}T${ev.time || '00:00'}:00`).getTime();
}
