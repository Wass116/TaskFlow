import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PROJECTS } from '../../../projects/data/projects.data';
import { TaskFormValue } from '../../../projects/models/task.model';
import { USERS } from '../../../users/data/users.data';
import { TaskForm } from './task-form';

/** Date au format 'YYYY-MM-DD', décalée de `days` jours par rapport à aujourd'hui. */
function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

describe('TaskForm (reactive)', () => {
  let fixture: ComponentFixture<TaskForm>;
  let component: TaskForm;
  let el: HTMLElement;

  const submitButton = () => el.querySelector('button[type="submit"]') as HTMLButtonElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(TaskForm);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('http://localhost:3000/users').flush(structuredClone(USERS));
    await fixture.whenStable();
  });

  it('initialise les valeurs par défaut et charge les utilisateurs', () => {
    expect(component.form.getRawValue()).toEqual({
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '',
      assigneeId: null,
    });
    expect(el.querySelectorAll('#task-assignee option').length).toBe(5); // « Non assignée » + 4 users
  });

  it('applique les validateurs Angular', () => {
    const { title, description, dueDate } = component.form.controls;
    title.setValue('ab');
    expect(title.hasError('minlength')).toBe(true);
    description.setValue('x'.repeat(201));
    expect(description.hasError('maxlength')).toBe(true);
    expect(dueDate.hasError('required')).toBe(true);
    expect(component.form.controls.assigneeId.valid).toBe(true);
  });

  it('validateurs personnalisés : titre en espaces, date passée, Terminé sans utilisateur', () => {
    const { title, dueDate, status, assigneeId } = component.form.controls;
    title.setValue('     ');
    expect(title.hasError('whitespace')).toBe(true);
    title.setValue("Développer la page d'accueil");
    expect(title.valid).toBe(true);

    dueDate.setValue(inDays(-1));
    expect(dueDate.hasError('pastDate')).toBe(true);
    dueDate.setValue(inDays(0));
    expect(dueDate.valid).toBe(true);

    status.setValue('Terminé');
    expect(component.form.hasError('doneWithoutAssignee')).toBe(true);
    assigneeId.setValue(1);
    expect(component.form.hasError('doneWithoutAssignee')).toBe(false);
  });

  it('affiche les messages d’erreur et un style rouge sur les champs invalides touchés', async () => {
    expect(submitButton().disabled).toBe(true);
    component.form.controls.title.setValue('   ');
    component.form.controls.status.setValue('Terminé');
    component.form.markAllAsTouched();
    component.form.controls.status.markAsDirty();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(el.textContent).toContain('uniquement des espaces');
    expect(el.textContent).toContain("La date d'échéance est obligatoire");
    expect(el.textContent).toContain('doit être assignée à un utilisateur');
    expect(el.querySelector('#task-title')!.className).toContain('border-red-500');
    expect(el.querySelector('#task-priority')!.className).toContain('border-green-500');
  });

  it('émet la tâche saisie ; reset() remet les valeurs par défaut', () => {
    const emitted: TaskFormValue[] = [];
    component.taskSubmit.subscribe((v) => emitted.push(v));
    const dueDate = inDays(10);
    component.form.setValue({
      title: '  Écrire les tests  ',
      description: '',
      priority: 'Haute',
      status: 'En cours',
      dueDate,
      assigneeId: 2,
    });
    component.onSubmit();
    expect(emitted).toEqual([
      { title: 'Écrire les tests', description: undefined, priority: 'Haute', status: 'En cours', dueDate, assigneeId: 2 },
    ]);
    expect(component.form.controls.title.value).toBe('  Écrire les tests  '); // conservé jusqu'au succès

    component.reset();
    expect(component.form.controls.title.value).toBe('');
    expect(component.form.controls.priority.value).toBe('Moyenne');
  });

  it('mode modification : préremplit avec patchValue() et accepte la date déjà enregistrée', async () => {
    fixture.componentRef.setInput('task', PROJECTS[0].tasks[2]); // échéance 2026-10-02, déjà passée
    await fixture.whenStable();
    expect(component.form.getRawValue()).toMatchObject({
      title: 'Formulaire de contact',
      priority: 'Moyenne',
      status: 'En cours',
      dueDate: '2026-10-02',
      assigneeId: 1,
    });
    expect(component.form.controls.dueDate.valid).toBe(true);
    expect(submitButton().textContent).toContain('Modifier la tâche');

    component.form.controls.dueDate.setValue('2026-01-01'); // une autre date passée reste refusée
    expect(component.form.controls.dueDate.hasError('pastDate')).toBe(true);
  });
});
