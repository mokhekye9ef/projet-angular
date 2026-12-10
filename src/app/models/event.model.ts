export interface EventItem {
  id: string;
  title: string;
  category: 'Concert' | 'Conférence' | 'Sport' | 'Théâtre';
  date: string;
  time: string;
  venue: string;
  price: number;
  totalSeats: number;
  bookedSeats: string[];
  image: string;
  description: string;
}
