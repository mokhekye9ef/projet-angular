/**
 * MODÈLE : un événement, tel qu'il est stocké dans db.json (collection "events").
 * Une interface TypeScript n'existe qu'à la compilation : elle sert à typer les données.
 */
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
