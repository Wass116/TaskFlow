import { Directive, HostBinding, input } from '@angular/core';
import { daysUntil } from '../utils/date.utils';

@Directive({ selector: '[appOverdue]' })
export class OverdueDirective {
  dueDate = input<string | undefined>(undefined);
  done = input(false);

  @HostBinding('class')
  get overdueClasses(): string {
    const dueDate = this.dueDate();
    if (!dueDate || this.done()) {
      return '';
    }
    return daysUntil(dueDate) < 0 ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : '';
  }
}
