import { CurrencyTndPipe } from './currency-tnd.pipe';

describe('CurrencyTndPipe', () => {
  const pipe = new CurrencyTndPipe();

  it('should format number as TND', () => {
    expect(pipe.transform(65)).toBe('65 TND');
    expect(pipe.transform(null)).toBe('0 TND');
  });
});
