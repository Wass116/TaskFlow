import { FormControl, FormGroup } from '@angular/forms';
import { doneTaskAssigneeValidator, noWhitespaceValidator, notInPastValidator } from './task.validators';

describe('Validateurs personnalisés', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 1, 10, 0)); // 1er décembre 2026
  });

  afterEach(() => vi.useRealTimers());

  it('noWhitespaceValidator', () => {
    expect(noWhitespaceValidator(new FormControl("Développer la page d'accueil"))).toBeNull();
    expect(noWhitespaceValidator(new FormControl('    '))).toEqual({ whitespace: true });
    expect(noWhitespaceValidator(new FormControl(''))).toBeNull(); // laissé à Validators.required
  });

  it('notInPastValidator : aujourd’hui et le futur sont acceptés, le passé refusé', () => {
    const validator = notInPastValidator();
    expect(validator(new FormControl('2026-12-01'))).toBeNull();
    expect(validator(new FormControl('2026-12-31'))).toBeNull();
    expect(validator(new FormControl('2026-11-30'))).toEqual({ pastDate: true });
    expect(validator(new FormControl(''))).toBeNull();
  });

  it('notInPastValidator : la date autorisée (déjà enregistrée) reste valide', () => {
    const validator = notInPastValidator(() => '2026-10-02');
    expect(validator(new FormControl('2026-10-02'))).toBeNull();
    expect(validator(new FormControl('2026-10-03'))).toEqual({ pastDate: true });
  });

  it('doneTaskAssigneeValidator (validation de groupe)', () => {
    const group = new FormGroup(
      { status: new FormControl('Terminé'), assigneeId: new FormControl<number | null>(null) },
      { validators: doneTaskAssigneeValidator },
    );
    expect(group.hasError('doneWithoutAssignee')).toBe(true);
    group.controls.assigneeId.setValue(3);
    expect(group.valid).toBe(true);
    group.patchValue({ status: 'En cours', assigneeId: null });
    expect(group.valid).toBe(true);
  });
});
