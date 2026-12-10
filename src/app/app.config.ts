import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

registerLocaleData(localeFr);

/**
 * CONFIGURATION GLOBALE de l'application (remplace l'ancien AppModule).
 * - provideRouter      : active le routing (routes définies dans app.routes.ts) ;
 * - provideHttpClient  : permet d'injecter HttpClient dans les services HTTP ;
 * - LOCALE_ID 'fr'     : le pipe date affiche les dates en français (« mar. 15 déc. »).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      // Transitions douces entre les pages ; désactivées si l'utilisateur demande moins d'animations.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition }) => {
          // Une transition annulée parce que l'onglet est caché n'est pas une erreur.
          transition.ready.catch(() => {});
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) transition.skipTransition();
        }
      })
    ),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'fr' }
  ]
};
