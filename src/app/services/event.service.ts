import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EventItem } from '../models/event.model';
import { API_URL } from './api';

/**
 * SERVICE HTTP : accès aux événements stockés dans json-server (db.json).
 *
 * - @Injectable({ providedIn: 'root' }) : une seule instance (singleton) partagée
 *   par toute l'application, injectée là où on en a besoin.
 * - HttpClient renvoie des Observable : la requête ne part que lorsqu'un
 *   composant fait .subscribe() (ou via un resolver du routeur).
 */
@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly url = `${API_URL}/events`;

  constructor(private http: HttpClient) {}

  /** GET /events : la liste complète des événements. */
  getEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(this.url);
  }

  /** GET /events/:id : un seul événement (utilisé par la page détail et le resolver). */
  getEventById(id: string): Observable<EventItem> {
    return this.http.get<EventItem>(`${this.url}/${id}`);
  }

  /** PATCH /events/:id : met à jour uniquement la liste des places réservées. */
  updateEventSeats(id: string, bookedSeats: string[]): Observable<EventItem> {
    return this.http.patch<EventItem>(`${this.url}/${id}`, { bookedSeats });
  }
}
