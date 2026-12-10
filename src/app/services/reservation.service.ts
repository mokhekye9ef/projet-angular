import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation } from '../models/reservation.model';
import { API_URL } from './api';

/**
 * SERVICE HTTP : CRUD des réservations dans json-server (collection "reservations").
 * Utilisé par la page détail (création) et par "Mes billets" (lecture, annulation).
 */
@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private readonly url = `${API_URL}/reservations`;

  constructor(private http: HttpClient) {}

  /** GET /reservations : toutes les réservations. */
  getAll(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.url);
  }

  /** POST /reservations : json-server génère l'id et renvoie la réservation créée. */
  create(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.url, reservation);
  }

  /** DELETE /reservations/:id : annule une réservation. */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
