import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 class="text-6xl font-extrabold text-indigo-600 mb-3">404</h1>
      <p class="text-xl font-semibold text-slate-800 mb-2">Page introuvable</p>
      <p class="text-slate-500 text-sm mb-6">L'URL demandée n'existe pas.</p>
      <a routerLink="/events" class="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700">
        Retour à l'accueil
      </a>
    </div>
  `
})
export class NotFoundComponent {}
