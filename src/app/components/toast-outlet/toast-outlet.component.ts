import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

/**
 * COMPOSANT : affiche les notifications du ToastService (service partagé).
 * animate.enter / animate.leave : animations d'entrée et de sortie d'Angular.
 */
@Component({
  selector: 'app-toast-outlet',
  standalone: true,
  template: `
    <div class="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6"
      role="status" aria-live="polite">
      @for (t of toasts.toasts(); track t.id) {
        <div
          animate.enter="anim-in"
          animate.leave="anim-out"
          class="pointer-events-auto flex max-w-sm items-center gap-3 rounded-[10px] border bg-floor py-2.5 pl-4 pr-2 text-sm font-bold"
          [class]="t.tone === 'alert' ? 'border-alert/60 text-alert' : t.tone === 'success' ? 'border-signal text-stage' : 'border-seat-edge/50 text-stage'"
        >
          @if (t.tone === 'success') {
            <span class="h-2 w-2 shrink-0 rounded-full bg-signal" aria-hidden="true"></span>
          }
          <span>{{ t.text }}</span>
          <button type="button" (click)="toasts.dismiss(t.id)"
            class="ml-1 grid h-7 w-7 cursor-pointer place-items-center rounded-[6px] text-muted transition-colors hover:bg-white/5 hover:text-stage"
            aria-label="Fermer la notification">
            <span aria-hidden="true" class="text-lg leading-none">×</span>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastOutletComponent {
  readonly toasts = inject(ToastService);
}
