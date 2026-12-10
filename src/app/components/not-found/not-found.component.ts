import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * COMPOSANT PAGE 404 : affiché par la route joker '**' pour toute adresse inconnue.
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="mx-auto max-w-xl px-4 py-24">
      <p class="label">Erreur 404</p>
      <h1 class="mt-3 text-7xl">Cette salle est vide</h1>
      <p class="mt-4 text-muted">La page demandée n'existe pas ou a été déplacée.</p>
      <a routerLink="/events" class="btn mt-8">Voir le programme</a>
    </div>
  `
})
export class NotFoundComponent {}
