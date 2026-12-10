import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { EventItem } from '../models/event.model';
import { EventService } from './event.service';

/**
 * RESOLVER (routing) : charge l'événement AVANT d'ouvrir la page détail.
 * Le composant le lit ensuite dans route.snapshot.data['event'].
 * En cas d'erreur HTTP il renvoie null, et la page affiche son état d'erreur
 * avec un bouton "Réessayer".
 */
export const eventResolver: ResolveFn<EventItem | null> = (route) =>
  inject(EventService)
    .getEventById(route.paramMap.get('id') ?? '')
    .pipe(catchError(() => of(null)));
