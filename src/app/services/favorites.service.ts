import { Injectable, computed, effect, signal } from '@angular/core';

const STORAGE_KEY = 'eventticket.favorites';

/**
 * SERVICE PARTAGÉ : événements favoris, enregistrés dans le localStorage du navigateur.
 * Utilisé par la liste, les lignes d'événement et la page détail.
 * effect() réécrit le localStorage à chaque changement du signal ids.
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly ids = signal<string[]>(this.load());
  readonly count = computed(() => this.ids().length);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.ids()));
      } catch {
        /* stockage indisponible (navigation privée) : on garde en mémoire seulement */
      }
    });
  }

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  toggle(id: string): void {
    this.ids.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  private load(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
}
