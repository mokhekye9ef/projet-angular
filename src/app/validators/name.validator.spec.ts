import { FormControl } from '@angular/forms';
import { fullNameValidator } from './name.validator';

/** Test du validateur personnalisé fullNameValidator. */
describe('fullNameValidator', () => {
  const check = (value: string) => fullNameValidator()(new FormControl(value));

  it('accepte un prénom et un nom, accents et tirets compris', () => {
    expect(check('Elyes Sallem')).toBeNull();
    expect(check('Hélène Ben-Ali')).toBeNull();
  });

  it('refuse un seul mot ou des chiffres', () => {
    expect(check('Elyes')).toEqual({ fullName: true });
    expect(check('Elyes 123')).toEqual({ fullName: true });
  });

  it('laisse la valeur vide à Validators.required', () => {
    expect(check('')).toBeNull();
  });
});
