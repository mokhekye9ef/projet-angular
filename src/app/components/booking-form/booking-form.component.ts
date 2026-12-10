import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyTndPipe } from '../../pipes/currency-tnd.pipe';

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
  @Output() bookingSubmitted = new EventEmitter<{ name: string; email: string; phone: string }>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]]
    });
  }

  get totalPrice(): number {
    return this.selectedSeats.length * this.pricePerSeat;
  }

  onSubmit(): void {
    if (this.form.invalid || this.selectedSeats.length === 0) {
      this.form.markAllAsTouched();
      return;
    }
    this.bookingSubmitted.emit(this.form.value);
  }
}
