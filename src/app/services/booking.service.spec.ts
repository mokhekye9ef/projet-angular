import { BookingService } from './booking.service';

describe('BookingService', () => {
  it('should toggle seats up to 5 max and flag the limit', () => {
    const service = new BookingService();
    ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'].forEach((s) => service.toggleSeat('1', s));
    expect(service.selectedSeats()).toEqual(['A1', 'A2', 'A3', 'A4', 'A5']);
    expect(service.limitHit()).toBe(true);

    service.toggleSeat('1', 'A3');
    expect(service.selectedSeats()).toEqual(['A1', 'A2', 'A4', 'A5']);
  });

  it('should reset the selection when switching event', () => {
    const service = new BookingService();
    service.toggleSeat('1', 'B1');
    service.toggleSeat('2', 'C2');
    expect(service.eventId()).toBe('2');
    expect(service.selectedSeats()).toEqual(['C2']);
  });

  it('should drop seats booked meanwhile', () => {
    const service = new BookingService();
    service.toggleSeat('1', 'B1');
    service.toggleSeat('1', 'B2');
    service.dropUnavailable(['B2']);
    expect(service.selectedSeats()).toEqual(['B1']);
  });

  it('should clear seats', () => {
    const service = new BookingService();
    service.toggleSeat('1', 'B1');
    service.clearSeats();
    expect(service.selectedSeats()).toEqual([]);
    expect(service.eventId()).toBeNull();
  });
});
