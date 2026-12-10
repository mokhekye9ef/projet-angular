import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';
import { SeatStatus } from '../utils/seating';

/*
 * DIRECTIVE PERSONNALISÉE (directive d'attribut) : [appSeatStatus]="statut".
 * Elle applique au bouton les classes Tailwind de l'état de la place,
 * et désactive le bouton si la place est déjà réservée.
 *
 * L'état ne repose jamais sur la couleur seule :
 *  - available (libre)    : contour seulement, avec le numéro ;
 *  - selected  (choisie)  : bleu, contour clair, animation de siège qui se rabat ;
 *  - booked    (réservée) : remplie, sans numéro, barrée.
 */
const STATUS_CLASSES: Record<SeatStatus, string[]> = {
  available: ['bg-floor', 'text-stage', 'border-seat-edge', 'hover:border-stage', 'hover:bg-seat'],
  selected: ['bg-signal', 'text-white', 'border-stage', 'seat-fold'],
  booked: ['bg-seat', 'text-transparent', 'border-seat', 'cursor-not-allowed', 'seat-booked']
};

const ALL_CLASSES = Array.from(new Set(Object.values(STATUS_CLASSES).flat()));

@Directive({
  selector: '[appSeatStatus]',
  standalone: true
})
export class SeatStatusDirective implements OnChanges {
  @Input() appSeatStatus: SeatStatus = 'available';

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(): void {
    const nativeEl = this.el.nativeElement;
    ALL_CLASSES.forEach((cls) => this.renderer.removeClass(nativeEl, cls));
    STATUS_CLASSES[this.appSeatStatus].forEach((cls) => this.renderer.addClass(nativeEl, cls));
    this.renderer.setProperty(nativeEl, 'disabled', this.appSeatStatus === 'booked');
  }
}
