import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';
import { fullNameValidator } from '../../validators/name.validator';

/** Données envoyées au parent quand le formulaire est valide. */
export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

/**
 * COMPOSANT IMBRIQUÉ : formulaire de réservation (enfant de EventDetailComponent).
 *
 * FORMULAIRE RÉACTIF (ReactiveFormsModule) :
 *  - le modèle du formulaire est créé en TypeScript avec FormBuilder ;
 *  - le template s'y relie avec [formGroup] et formControlName ;
 *  - validateurs prédéfinis : required, minLength, email, pattern ;
 *  - validateur personnalisé : fullNameValidator (prénom + nom).
 *
 * Communication parent / enfant :
 *  - @Input  : le parent donne les places choisies, le prix, l'état d'envoi, un message d'erreur ;
 *  - @Output : l'enfant émet bookingSubmitted avec les coordonnées quand tout est valide.
 */
@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyTndPipe],
  templateUrl: './booking-form.component.html'
})
export class BookingFormComponent {
  @Input() selectedSeats: string[] = [];
  @Input() pricePerSeat = 0;
  @Input() submitting = false;
  @Input() errorMessage = '';
  @Output() bookingSubmitted = new EventEmitter<CustomerDetails>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), fullNameValidator()]],
      email: ['', [Validators.required, Validators.email]],
      // Numéro tunisien : exactement 8 chiffres (le préfixe +216 est affiché à côté).
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]]
    });
  }

  /** Un champ s'affiche en erreur seulement après que l'utilisateur l'a touché. */
  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && control.touched;
  }

  /** Message d'erreur précis selon le validateur qui a échoué. */
  errorFor(name: 'name' | 'email' | 'phone'): string {
    const errors = this.form.get(name)?.errors;
    if (!errors) return '';
    if (errors['required']) return 'Ce champ est obligatoire.';
    if (errors['minlength']) return `Au moins ${errors['minlength'].requiredLength} caractères.`;
    if (errors['fullName']) return 'Indiquez votre prénom et votre nom, en lettres.';
    if (errors['email']) return 'Adresse email invalide.';
    if (errors['pattern']) return '8 chiffres, sans espaces.';
    return 'Valeur invalide.';
  }

  /** Total affiché dans le résumé (getter recalculé à chaque détection de changements). */
  get totalPrice(): number {
    return this.selectedSeats.length * this.pricePerSeat;
  }

  /**
   * Envoi : si le formulaire est invalide, on marque tous les champs comme "touchés"
   * pour afficher les erreurs ; sinon on prévient le parent via l'@Output.
   */
  onSubmit(): void {
    if (this.form.invalid || this.selectedSeats.length === 0) {
      this.form.markAllAsTouched();
      return;
    }
    this.bookingSubmitted.emit(this.form.value);
  }
}
