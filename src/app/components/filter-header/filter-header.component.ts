import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventItem } from '../../models/event.model';

export const EVENT_CATEGORIES = ['Tous', 'Concert', 'Conférence', 'Sport', 'Théâtre'];

export function matchesEventFilter(
  event: Pick<EventItem, 'title' | 'category'>,
  category: string,
  searchTerm: string
): boolean {
  const matchesCategory = category === 'Tous' || event.category === category;
  const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
  return matchesCategory && matchesSearch;
}

@Component({
  selector: 'app-filter-header',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-8">
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <span class="text-xs font-semibold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            {{ badge }}
          </span>
          <h1 class="text-3xl md:text-4xl font-extrabold mt-3 tracking-tight">{{ title }}</h1>
          <p class="text-indigo-100 text-sm mt-1.5">{{ subtitle }}</p>
        </div>

        <div class="w-full md:w-72">
          <input
            type="text"
            [ngModel]="searchTerm"
            (ngModelChange)="searchTermChange.emit($event)"
            [placeholder]="searchPlaceholder"
            class="w-full bg-white/95 text-slate-900 placeholder-slate-400 rounded-xl px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-white"
          />
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mt-6">
        @for (cat of categories; track cat) {
          <button
            type="button"
            (click)="selectedCategoryChange.emit(cat)"
            [class]="selectedCategory === cat
              ? 'bg-white text-indigo-700 font-semibold'
              : 'bg-white/15 text-white hover:bg-white/25'"
            class="px-4 py-1.5 rounded-full text-xs transition cursor-pointer"
          >
            {{ cat }}
          </button>
        }
      </div>
    </div>
  `
})
export class FilterHeaderComponent {
  @Input({ required: true }) badge!: string;
  @Input({ required: true }) title!: string;
  @Input({ required: true }) subtitle!: string;
  @Input() searchPlaceholder = 'Rechercher...';
  @Input() searchTerm = '';
  @Input() selectedCategory = 'Tous';

  @Output() searchTermChange = new EventEmitter<string>();
  @Output() selectedCategoryChange = new EventEmitter<string>();

  readonly categories = EVENT_CATEGORIES;
}
