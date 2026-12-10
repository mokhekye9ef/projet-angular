import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * VALIDATEUR PERSONNALISÉ (formulaires réactifs).
 *
 * Un validateur est une fonction qui reçoit le contrôle et renvoie :
 *  - null si la valeur est valide ;
 *  - un objet d'erreur sinon, ici { fullName: true }.
 *
 * Règle : au moins deux mots (prénom + nom), composés uniquement de lettres
 * (accents compris), d'espaces, de tirets ou d'apostrophes.
 * La valeur vide est laissée à Validators.required.
 */
export function fullNameValidator(): ValidatorFn {
  const allowed = /^[\p{L}][\p{L}' -]*$/u;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value) return null;
    const words = value.split(/\s+/).filter(Boolean);
    return allowed.test(value) && words.length >= 2 ? null : { fullName: true };
  };
}
