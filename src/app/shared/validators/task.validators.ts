import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { daysUntil } from '../utils/date.utils';

/** Refuse un texte composé uniquement d'espaces (le champ vide reste géré par Validators.required). */
export function noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  return value.trim().length === 0 ? { whitespace: true } : null;
}

/**
 * Refuse une date passée (format 'YYYY-MM-DD'). Aujourd'hui est accepté.
 * `allowed` permet de conserver la date déjà enregistrée d'une tâche en modification,
 * sinon une tâche en retard ne pourrait plus être modifiée sans changer son échéance.
 */
export function notInPastValidator(allowed: () => string | undefined = () => undefined): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value || value === allowed()) {
      return null;
    }
    return daysUntil(value) < 0 ? { pastDate: true } : null;
  };
}

/** Validation de groupe : une tâche « Terminé » doit être assignée à un utilisateur. */
export const doneTaskAssigneeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const status = group.get('status')?.value;
  const assigneeId = group.get('assigneeId')?.value;
  return status === 'Terminé' && assigneeId == null ? { doneWithoutAssignee: true } : null;
};
