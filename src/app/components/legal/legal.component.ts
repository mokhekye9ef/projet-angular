import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

/**
 * COMPOSANT : page légale provisoire (chargée en lazy loading).
 * Le titre vient des `data` de la route, lues via ActivatedRoute.
 * Marquée "brouillon" tant que le vrai texte n'est pas fourni.
 */
@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <p class="inline-block rounded-sm border border-gold/60 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-gold">
        Brouillon
      </p>
      <h1 class="mt-4 text-5xl">{{ title }}</h1>
      <div class="mt-6 border border-dashed border-seat-edge/60 p-6 text-muted">
        <p class="font-bold text-stage">Texte à fournir</p>
        <p class="mt-2 text-sm">
          Cette page attend le texte officiel. Aucun contenu juridique n'a été rédigé ici.
        </p>
      </div>
      <a routerLink="/events" class="link mt-8 inline-block">Retour aux événements</a>
    </article>
  `
})
export class LegalComponent {
  readonly title: string = inject(ActivatedRoute).snapshot.data['title'] ?? '';
}
