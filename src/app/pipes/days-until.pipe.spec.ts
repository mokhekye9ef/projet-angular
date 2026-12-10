import { DaysUntilPipe } from './days-until.pipe';

/** Test du pipe personnalisé daysUntil : texte relatif à la date du jour. */
describe('DaysUntilPipe', () => {
  const pipe = new DaysUntilPipe();
  const isoInDays = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T12:00:00`;
  };

  it('dit "Aujourd\'hui", "Demain" et "Dans N jours"', () => {
    expect(pipe.transform(isoInDays(0))).toBe("Aujourd'hui");
    expect(pipe.transform(isoInDays(1))).toBe('Demain');
    expect(pipe.transform(isoInDays(5))).toBe('Dans 5 jours');
  });

  it('dit "Passé" pour une date dépassée', () => {
    expect(pipe.transform(isoInDays(-2))).toBe('Passé');
  });
});
