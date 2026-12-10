import { TestBed } from '@angular/core/testing';
import { BookingFormComponent } from './booking-form.component';

describe('BookingFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingFormComponent]
    }).compileComponents();
  });

  it('should validate required fields and phone pattern', () => {
    const fixture = TestBed.createComponent(BookingFormComponent);
    const component = fixture.componentInstance;

    expect(component.form.valid).toBe(false);

    component.form.setValue({
      name: 'Elyes Sallem',
      email: 'elyes@example.com',
      phone: '22334455'
    });
    expect(component.form.valid).toBe(true);
  });

  it('affiche le message du validateur personnalisé pour un nom incomplet', () => {
    const fixture = TestBed.createComponent(BookingFormComponent);
    const component = fixture.componentInstance;
    component.form.get('name')!.setValue('Elyes');
    expect(component.form.get('name')!.hasError('fullName')).toBe(true);
    expect(component.errorFor('name')).toContain('prénom et votre nom');
  });

  it("n'émet rien et marque les champs si le formulaire est invalide", () => {
    const fixture = TestBed.createComponent(BookingFormComponent);
    const component = fixture.componentInstance;
    component.selectedSeats = ['A1'];
    let emitted = false;
    component.bookingSubmitted.subscribe(() => (emitted = true));
    component.onSubmit();
    expect(emitted).toBe(false);
    expect(component.form.get('email')!.touched).toBe(true);
  });
});
