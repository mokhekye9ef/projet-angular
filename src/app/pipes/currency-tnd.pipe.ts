import { Pipe, PipeTransform } from '@angular/core';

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
