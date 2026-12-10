export interface Reservation {
  id?: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  seats: string[];
  totalPrice: number;
  createdAt: string;
}
