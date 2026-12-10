import { Component, OnInit, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EventItem } from '../../models/event.model';
import { EventService } from '../../services/event.service';
import { EventCardComponent } from '../event-card/event-card.component';
import { FilterHeaderComponent, matchesEventFilter } from '../filter-header/filter-header.component';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [EventCardComponent, FilterHeaderComponent],
  templateUrl: './event-list.component.html'
})
export class EventListComponent implements OnInit {
  events = signal<EventItem[]>([]);
  searchTerm = signal('');
  selectedCategory = signal('Tous');
  loading = signal(true);
  error = signal('');

  filteredEvents = computed(() =>
    this.events().filter((ev) => matchesEventFilter(ev, this.selectedCategory(), this.searchTerm()))
  );

  constructor(private eventService: EventService, private router: Router) {}

  ngOnInit(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les événements. Vérifiez que json-server est lancé.');
        this.loading.set(false);
      }
    });
  }

  goToEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }
}
