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
});
