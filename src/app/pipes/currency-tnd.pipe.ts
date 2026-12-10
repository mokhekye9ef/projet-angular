import { Pipe, PipeTransform } from '@angular/core';

/**
 * PIPE PERSONNALISÉ : {{ 65 | currencyTnd }} affiche « 65 TND ».
 * Un pipe transforme une valeur pour l'affichage, sans modifier la donnée.
 * Il est "pur" par défaut : recalculé seulement quand la valeur d'entrée change.
 */
@Pipe({
  name: 'currencyTnd',
  standalone: true
})
export class CurrencyTndPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value == null) return '0 TND';
    return `${value.toFixed(0)} TND`;
  }
}
