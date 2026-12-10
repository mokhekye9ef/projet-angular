import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ToastOutletComponent } from './components/toast-outlet/toast-outlet.component';

/**
 * COMPOSANT RACINE (bootstrapé dans main.ts).
 * Son template (app.html) contient la barre de navigation, la zone des notifications,
 * le <router-outlet> où s'affiche la page de la route courante, et le pied de page.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NavbarComponent, ToastOutletComponent],
  templateUrl: './app.html'
})
export class App {
  readonly year = new Date().getFullYear();
}
