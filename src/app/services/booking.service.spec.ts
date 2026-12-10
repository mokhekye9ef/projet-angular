import { BookingService } from './booking.service';

describe('BookingService', () => {
  it('should toggle seats up to 5 max', () => {
    const service = new BookingService();
    ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'].forEach((s) => service.toggleSeat(s));
    expect(service.selectedSeats()).toEqual(['A1', 'A2', 'A3', 'A4', 'A5']);

    service.toggleSeat('A3');
    expect(service.selectedSeats()).toEqual(['A1', 'A2', 'A4', 'A5']);
  });

  it('should clear seats', () => {
    const service = new BookingService();
    service.toggleSeat('B1');
    service.clearSeats();
    expect(service.selectedSeats()).toEqual([]);
  });
});
