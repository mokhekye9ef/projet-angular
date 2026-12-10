import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'alert';
}

/**
 * SERVICE PARTAGÉ : petites notifications après une action ("Ajouté à vos favoris", "Lien copié"…).
 * N'importe quel composant appelle show() ; <app-toast-outlet> les affiche.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 0;

  show(text: string, tone: Toast['tone'] = 'info', ms = 3200): void {
    const id = this.nextId++;
    // Au plus 3 notifications à l'écran.
    this.toasts.update((list) => [...list.slice(-2), { id, text, tone }]);
    setTimeout(() => this.dismiss(id), ms);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
