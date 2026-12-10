import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appSeatStatus]',
  standalone: true
})
export class SeatStatusDirective implements OnChanges {
  @Input() appSeatStatus: 'available' | 'selected' | 'booked' = 'available';

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(): void {
    const nativeEl = this.el.nativeElement;
    this.renderer.removeClass(nativeEl, 'bg-emerald-100');
    this.renderer.removeClass(nativeEl, 'text-emerald-800');
    this.renderer.removeClass(nativeEl, 'border-emerald-300');
    this.renderer.removeClass(nativeEl, 'bg-indigo-600');
    this.renderer.removeClass(nativeEl, 'text-white');
    this.renderer.removeClass(nativeEl, 'border-indigo-700');
    this.renderer.removeClass(nativeEl, 'bg-slate-200');
    this.renderer.removeClass(nativeEl, 'text-slate-400');
    this.renderer.removeClass(nativeEl, 'cursor-not-allowed');

    if (this.appSeatStatus === 'booked') {
      this.renderer.addClass(nativeEl, 'bg-slate-200');
      this.renderer.addClass(nativeEl, 'text-slate-400');
      this.renderer.addClass(nativeEl, 'cursor-not-allowed');
      this.renderer.setProperty(nativeEl, 'disabled', true);
    } else if (this.appSeatStatus === 'selected') {
      this.renderer.addClass(nativeEl, 'bg-indigo-600');
      this.renderer.addClass(nativeEl, 'text-white');
      this.renderer.addClass(nativeEl, 'border-indigo-700');
      this.renderer.setProperty(nativeEl, 'disabled', false);
    } else {
      this.renderer.addClass(nativeEl, 'bg-emerald-100');
      this.renderer.addClass(nativeEl, 'text-emerald-800');
      this.renderer.addClass(nativeEl, 'border-emerald-300');
      this.renderer.setProperty(nativeEl, 'disabled', false);
    }
  }
}
