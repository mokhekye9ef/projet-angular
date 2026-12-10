import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SeatStatus } from '../utils/seating';
import { SeatStatusDirective } from './seat-status.directive';

/** Composant hôte minimal pour tester la directive dans un vrai template. */
@Component({
  standalone: true,
  imports: [SeatStatusDirective],
  template: `<button [appSeatStatus]="status()">A1</button>`
})
class HostComponent {
  status = signal<SeatStatus>('available');
}

describe('SeatStatusDirective', () => {
  it('applique les classes et désactive une place réservée', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.classList.contains('bg-floor')).toBe(true);
    expect(button.disabled).toBe(false);

    fixture.componentInstance.status.set('booked');
    fixture.detectChanges();
    expect(button.classList.contains('seat-booked')).toBe(true);
    expect(button.classList.contains('bg-floor')).toBe(false);
    expect(button.disabled).toBe(true);
  });
});
