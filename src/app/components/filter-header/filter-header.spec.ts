import { matchesEventFilter } from './filter-header.component';

/** Test du filtre partagé par l'accueil et "Mes billets". */
describe('matchesEventFilter', () => {
  const ev = { title: 'Carthage Jazz Night', category: 'Concert' as const, venue: 'Théâtre Romain de Carthage' };

  it('filtre par catégorie', () => {
    expect(matchesEventFilter(ev, 'Tous', '')).toBe(true);
    expect(matchesEventFilter(ev, 'Concert', '')).toBe(true);
    expect(matchesEventFilter(ev, 'Sport', '')).toBe(false);
  });

  it('cherche dans le titre et le lieu, sans tenir compte des majuscules', () => {
    expect(matchesEventFilter(ev, 'Tous', 'jazz')).toBe(true);
    expect(matchesEventFilter(ev, 'Tous', 'théâtre')).toBe(true);
    expect(matchesEventFilter(ev, 'Tous', 'radès')).toBe(false);
  });
});
