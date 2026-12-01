import { Pipe, PipeTransform } from '@angular/core';
import { daysUntil } from '../utils/date.utils';

@Pipe({ name: 'deadline' })
export class DeadlinePipe implements PipeTransform {
  transform(dueDate: string | null | undefined): string {
    if (!dueDate) {
      return "Pas d'échéance";
    }
    const days = daysUntil(dueDate);
    if (days === 0) {
      return "Aujourd'hui";
    }
    if (days === 1) {
      return 'Demain';
    }
    if (days > 1) {
      return `Dans ${days} jours`;
    }
    const late = -days;
    return `En retard de ${late} ${late === 1 ? 'jour' : 'jours'}`;
  }
}
