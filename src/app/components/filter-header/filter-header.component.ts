import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventItem } from '../../models/event.model';

export const EVENT_CATEGORIES = ['Tous', 'Concert', 'Conférence', 'Sport', 'Théâtre'];

export function matchesEventFilter(
  event: Pick<EventItem, 'title' | 'category' | 'venue'>,
  category: string,
  searchTerm: string
): boolean {
  const term = searchTerm.trim().toLowerCase();
  const matchesCategory = category === 'Tous' || event.category === category;
  const matchesSearch =
    !term || event.title.toLowerCase().includes(term) || event.venue.toLowerCase().includes(term);
  return matchesCategory && matchesSearch;
}

let nextId = 0;

/**
 * COMPOSANT IMBRIQUÉ réutilisé deux fois (accueil et "Mes billets") : titre, onglets de catégorie, recherche.
 *
 * - Formulaire piloté par le template : [ngModel] + (ngModelChange) sur le champ de recherche ;
 * - liaison à double sens côté parent : [(searchTerm)] et [(selectedCategory)],
 *   possible grâce au couple @Input X + @Output XChange ;
 * - <ng-content select="[toolbar-end]"> : projection de contenu, le parent peut y ajouter ses boutons.
 */
@Component({
  selector: 'app-filter-header',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (hideTitle) {
      <h2 [id]="headingId" class="sr-only">{{ title }}</h2>
    } @else {
      <div class="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
        <h2 [id]="headingId" class="text-4xl sm:text-5xl">{{ title }}</h2>
        <ng-content select="[toolbar-end]" />
      </div>
    }

    <div [class.mt-4]="!hideTitle" class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div class="flex gap-1.5" role="group" [attr.aria-labelledby]="headingId">
          @for (cat of categories; track cat) {
            <button
              type="button"
              (click)="selectedCategoryChange.emit(cat)"
              [attr.aria-pressed]="selectedCategory === cat"
              [class]="selectedCategory === cat
                ? 'bg-stage text-house border-stage'
                : 'text-muted border-rule hover:border-seat-edge hover:text-stage'"
              class="shrink-0 cursor-pointer rounded-sm border px-3.5 py-1.5 font-display text-[15px] font-bold uppercase tracking-[0.1em] transition-colors"
            >
              {{ cat }}
            </button>
          }
        </div>
      </div>

      <label class="block w-full lg:max-w-xs">
        <span class="sr-only">{{ searchPlaceholder }}</span>
        <input
          type="search"
          [ngModel]="searchTerm"
          (ngModelChange)="searchTermChange.emit($event)"
          [placeholder]="searchPlaceholder"
          class="field"
        />
      </label>
    </div>
  `
})
export class FilterHeaderComponent {
  @Input({ required: true }) title!: string;
  @Input() hideTitle = false;
  @Input() searchPlaceholder = 'Rechercher';
  @Input() searchTerm = '';
  @Input() selectedCategory = 'Tous';

  @Output() searchTermChange = new EventEmitter<string>();
  @Output() selectedCategoryChange = new EventEmitter<string>();

  readonly categories = EVENT_CATEGORIES;
  readonly headingId = `filter-heading-${nextId++}`;
}
