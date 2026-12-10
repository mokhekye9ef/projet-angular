import { Component, OnInit, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { EventItem } from '../../models/event.model';
import { EventService } from '../../services/event.service';
import { BookingService } from '../../services/booking.service';
import { FavoritesService } from '../../services/favorites.service';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { EventCardComponent } from '../event-card/event-card.component';
import { SeatMapComponent } from '../seat-map/seat-map.component';
import { FilterHeaderComponent, matchesEventFilter } from '../filter-header/filter-header.component';
import { LAST_SEATS_THRESHOLD, seatsLeft, startsAt } from '../../utils/seating';

export type SortKey = 'date' | 'price-asc' | 'price-desc' | 'popular';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'date', label: 'Date' },
  { value: 'popular', label: 'Les plus remplis' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' }
];

const fillRate = (ev: EventItem) => (ev.totalSeats ? ev.bookedSeats.length / ev.totalSeats : 0);

/**
 * COMPOSANT PAGE (route /events) : l'accueil.
 * - charge les événements avec EventService (service HTTP) ;
 * - utilise des signals et des computed pour le filtrage et le tri ;
 * - composants enfants : app-seat-map (hero), app-filter-header, app-event-card ;
 * - partage la sélection de places avec la page détail via BookingService.
 */
@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [DatePipe, RouterLink, CurrencyTndPipe, EventCardComponent, SeatMapComponent, FilterHeaderComponent],
  templateUrl: './event-list.component.html'
})
export class EventListComponent implements OnInit {
  events = signal<EventItem[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('Tous');
  sortKey = signal<SortKey>('date');
  favoritesOnly = signal(false);
  loading = signal(true);
  error = signal(false);

  readonly sortOptions = SORT_OPTIONS;
  readonly lastSeats = LAST_SEATS_THRESHOLD;
  readonly seatsLeft = seatsLeft;

  /** Signal calculé (computed) : le prochain événement à venir qui a encore des places. */
  next = computed(() => {
    const now = Date.now();
    return [...this.events()]
      .filter((ev) => startsAt(ev) > now && seatsLeft(ev) > 0)
      .sort((a, b) => startsAt(a) - startsAt(b))[0] ?? null;
  });

  /** Les trois événements suivants, affichés en bas du hero. */
  afterNext = computed(() => {
    const next = this.next();
    const now = Date.now();
    return [...this.events()]
      .filter((ev) => ev.id !== next?.id && startsAt(ev) > now)
      .sort((a, b) => startsAt(a) - startsAt(b))
      .slice(0, 3);
  });

  /** Places choisies sur le plan du hero (lues dans le BookingService partagé). */
  heroSeats = computed(() => {
    const next = this.next();
    return next && this.booking.eventId() === next.id ? this.booking.selectedSeats() : [];
  });

  /** computed : se recalcule seul quand la recherche, la catégorie, le tri ou les favoris changent. */
  filteredEvents = computed(() => {
    const favs = this.favorites.ids();
    const list = this.events().filter(
      (ev) =>
        matchesEventFilter(ev, this.selectedCategory(), this.searchTerm()) &&
        (!this.favoritesOnly() || favs.includes(ev.id))
    );
    const sorters: Record<SortKey, (a: EventItem, b: EventItem) => number> = {
      date: (a, b) => startsAt(a) - startsAt(b),
      popular: (a, b) => fillRate(b) - fillRate(a),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price
    };
    return [...list].sort(sorters[this.sortKey()]);
  });

  filtersActive = computed(
    () => !!this.searchTerm() || this.selectedCategory() !== 'Tous' || this.favoritesOnly()
  );

  constructor(
    private eventService: EventService,
    private router: Router,
    public booking: BookingService,
    public favorites: FavoritesService
  ) {}

  /** Cycle de vie : chargement des événements au démarrage de la page. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  toggleHeroSeat(seat: string): void {
    const next = this.next();
    if (next) this.booking.toggleSeat(next.id, seat);
  }

  continueBooking(): void {
    const next = this.next();
    if (next) this.router.navigate(['/events', next.id], { fragment: 'coordonnees' });
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('Tous');
    this.favoritesOnly.set(false);
  }

  onSortChange(value: string): void {
    this.sortKey.set(value as SortKey);
  }

  goToEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }
}
