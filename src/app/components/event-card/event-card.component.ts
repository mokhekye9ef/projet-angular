import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventItem } from '../../models/event.model';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { FavoritesService } from '../../services/favorites.service';
import { ToastService } from '../../services/toast.service';
import { MiniSeatMapComponent } from '../mini-seat-map/mini-seat-map.component';
import { LAST_SEATS_THRESHOLD, seatsLeft } from '../../utils/seating';

/**
 * COMPOSANT IMBRIQUÉ : une ligne du programme (enfant de EventListComponent).
 *
 * - @Input event  : l'événement à afficher, fourni par le parent ;
 * - @Input isNext : vrai pour l'événement mis en avant dans le hero ;
 * - @Output selectEvent : prévient le parent quand on clique sur "Choisir mes places".
 * Il contient lui-même un composant enfant : <app-mini-seat-map>.
 */
@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [DatePipe, NgClass, RouterLink, CurrencyTndPipe, MiniSeatMapComponent],
  templateUrl: './event-card.component.html'
})
export class EventCardComponent {
  @Input() event!: EventItem;
  @Input() isNext = false;
  @Output() selectEvent = new EventEmitter<string>();

  private readonly favorites = inject(FavoritesService);
  private readonly toast = inject(ToastService);
  readonly lastSeats = LAST_SEATS_THRESHOLD;

  get isFavorite(): boolean {
    return this.favorites.has(this.event.id);
  }

  get left(): number {
    return seatsLeft(this.event);
  }

  toggleFavorite(): void {
    this.favorites.toggle(this.event.id);
    this.toast.show(this.isFavorite ? `${this.event.title} ajouté à vos favoris` : `${this.event.title} retiré de vos favoris`);
  }

  onBook(): void {
    this.selectEvent.emit(this.event.id);
  }
}
