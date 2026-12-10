import { Routes } from '@angular/router';
import { EventListComponent } from './components/event-list/event-list.component';
import { EventDetailComponent } from './components/event-detail/event-detail.component';
import { eventResolver } from './services/event.resolver';

/**
 * ROUTING de l'application (enregistré dans app.config.ts avec provideRouter).
 *
 * - redirectTo        : l'adresse vide renvoie vers /events.
 * - :id               : paramètre de route, lu dans EventDetailComponent via ActivatedRoute.
 * - resolve           : eventResolver charge l'événement AVANT d'afficher la page.
 * - title             : titre de l'onglet du navigateur pour chaque page.
 * - data              : données statiques passées au composant (titre de la page légale).
 * - loadComponent     : chargement paresseux (lazy loading) : le code de la page n'est
 *                       téléchargé qu'à la première visite, ce qui allège le démarrage.
 * - '**'              : route joker, en dernier : toute adresse inconnue affiche la page 404.
 *
 * Les composants s'affichent dans <router-outlet> (app.html).
 */
export const routes: Routes = [
  { path: '', redirectTo: '/events', pathMatch: 'full' },
  { path: 'events', component: EventListComponent, title: 'EventTicket · Réservez vos places' },
  {
    path: 'events/:id',
    component: EventDetailComponent,
    resolve: { event: eventResolver },
    title: 'Choisir mes places · EventTicket'
  },
  {
    path: 'my-tickets',
    loadComponent: () => import('./components/my-tickets/my-tickets.component').then((m) => m.MyTicketsComponent),
    title: 'Mes billets · EventTicket'
  },
  {
    path: 'conditions',
    loadComponent: () => import('./components/legal/legal.component').then((m) => m.LegalComponent),
    data: { title: "Conditions d'utilisation" },
    title: 'Conditions (brouillon) · EventTicket'
  },
  {
    path: 'confidentialite',
    loadComponent: () => import('./components/legal/legal.component').then((m) => m.LegalComponent),
    data: { title: 'Confidentialité' },
    title: 'Confidentialité (brouillon) · EventTicket'
  },
  {
    path: '**',
    loadComponent: () => import('./components/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Page introuvable · EventTicket'
  }
];
