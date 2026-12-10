import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReservationService } from './reservation.service';
import { API_URL } from './api';

/**
 * Test du service HTTP : HttpTestingController intercepte les requêtes,
 * donc aucun json-server n'est nécessaire pour ce test.
 */
describe('ReservationService', () => {
  let service: ReservationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ReservationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lit les réservations avec GET /reservations', () => {
    let count = -1;
    service.getAll().subscribe((list) => (count = list.length));
    const req = http.expectOne(`${API_URL}/reservations`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 'r1' }, { id: 'r2' }]);
    expect(count).toBe(2);
  });

  it('annule avec DELETE /reservations/:id', () => {
    service.delete('r1').subscribe();
    const req = http.expectOne(`${API_URL}/reservations/r1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
