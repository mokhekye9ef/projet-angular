import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';

/**
 * COMPOSANT RÉUTILISABLE : fenêtre modale basée sur l'élément natif <dialog>.
 * Le focus reste dans la fenêtre, Échap la ferme, la page derrière n'est plus cliquable,
 * et le focus revient au bouton qui l'a ouverte.
 * Sur mobile elle monte du bas de l'écran ; sur ordinateur elle s'affiche au centre.
 *
 * - <ng-content /> : le parent fournit le contenu (projection de contenu) ;
 * - @Output closed : prévient le parent une fois la fenêtre fermée.
 * Utilisation : l'afficher dans un @if, appeler close(), puis la retirer sur (closed).
 */
@Component({
  selector: 'app-sheet',
  standalone: true,
  template: `
    <dialog
      #dlg
      class="sheet m-auto max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain border border-seat-edge/40 bg-house p-0 text-stage
        max-sm:rounded-t-[18px] max-sm:border-b-0 sm:rounded-[14px]"
      [style.max-width]="width"
      [attr.aria-labelledby]="labelledBy"
      (close)="onNativeClose()"
      (cancel)="onCancel($event)"
      (click)="onBackdropClick($event)"
    >
      <!-- Poignée sur mobile : indique que la fenêtre peut se fermer -->
      <div class="mx-auto mt-2.5 h-1 w-10 rounded-full bg-seat-edge/60 sm:hidden" aria-hidden="true"></div>
      <ng-content />
    </dialog>
  `
})
export class SheetComponent implements AfterViewInit, OnDestroy {
  @Input() labelledBy = '';
  @Input() width = '28rem';
  /** Si false, cliquer à l'extérieur ne ferme pas (pendant un enregistrement par exemple). */
  @Input() dismissible = true;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dlg', { static: true }) dlg!: ElementRef<HTMLDialogElement>;

  private closeTimer?: ReturnType<typeof setTimeout>;

  ngAfterViewInit(): void {
    this.dlg.nativeElement.showModal();
  }

  ngOnDestroy(): void {
    clearTimeout(this.closeTimer);
    if (this.dlg.nativeElement.open) this.dlg.nativeElement.close();
  }

  close(): void {
    this.dlg.nativeElement.close();
  }

  onBackdropClick(e: MouseEvent): void {
    // Un clic dont la cible est le <dialog> lui-même a eu lieu sur le fond sombre.
    if (this.dismissible && e.target === this.dlg.nativeElement) this.close();
  }

  /** Échap : bloqué tant que la fenêtre n'est pas fermable (pendant un enregistrement). */
  onCancel(e: Event): void {
    if (!this.dismissible) e.preventDefault();
  }

  onNativeClose(): void {
    // On laisse l'animation de fermeture se jouer avant que le parent retire la fenêtre.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.closeTimer = setTimeout(() => this.closed.emit(), reduce ? 0 : 280);
  }
}
