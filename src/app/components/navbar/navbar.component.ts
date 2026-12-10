import { Component, HostListener, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { ReservationService } from '../../services/reservation.service';

/**
 * COMPOSANT : barre de navigation flottante, présente sur toutes les pages (dans app.html).
 *
 * - Directives prédéfinies du routeur : routerLink (navigation sans rechargement)
 *   et routerLinkActive (ajoute une classe CSS au lien de la page courante).
 * - @HostListener('window:scroll') : écoute le défilement de la fenêtre pour cacher
 *   la barre quand on descend et la réafficher quand on remonte.
 * - Le badge "Mes billets" lit un signal du BookingService (service PARTAGÉ) :
 *   quand la page détail ou "Mes billets" modifie ce compteur, la barre se met à jour seule.
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html'
})
export class NavbarComponent implements OnInit {
  /** true = barre cachée (on descend dans la page). */
  readonly hidden = signal(false);
  /** true = la page a défilé : la bordure de la barre devient plus visible. */
  readonly scrolled = signal(false);

  private lastY = 0;

  constructor(
    public bookingService: BookingService,
    private reservationService: ReservationService
  ) {}

  /** Au démarrage : on charge le nombre de réservations pour le badge. */
  ngOnInit(): void {
    this.reservationService.getAll().subscribe({
      next: (list) => this.bookingService.setReservationCount(list.length),
      error: () => {
        /* API éteinte : le badge reste simplement à 0 */
      }
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    const delta = y - this.lastY;
    this.scrolled.set(y > 8);
    // Les petits mouvements sont ignorés pour éviter que la barre clignote.
    if (Math.abs(delta) > 6) {
      this.hidden.set(delta > 0 && y > 140);
      this.lastY = y;
    }
    if (y <= 0) this.hidden.set(false);
  }
}
