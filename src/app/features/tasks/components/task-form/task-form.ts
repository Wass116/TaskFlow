import { Component, computed, effect, inject, input, OnInit, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import {
  doneTaskAssigneeValidator,
  noWhitespaceValidator,
  notInPastValidator,
} from '../../../../shared/validators/task.validators';
import { Task, TaskFormValue, TaskPriority, TaskStatus } from '../../../projects/models/task.model';

type TaskField = 'title' | 'description' | 'priority' | 'status' | 'dueDate' | 'assigneeId';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
})
export class TaskForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly userService = inject(UserService);

  /** Tâche à modifier ; null = mode création. */
  task = input<Task | null>(null);
  /** Vrai pendant l'enregistrement HTTP (géré par le parent). */
  saving = input(false);

  taskSubmit = output<TaskFormValue>();
  cancel = output<void>();

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];
  readonly descriptionMaxLength = 200;

  /** Liste partagée par UserService (déjà chargée par ProjectList en général). */
  users = this.userService.users;
  isEditMode = computed(() => this.task() !== null);

  form = this.fb.group(
    {
      title: ['', [Validators.required, Validators.minLength(3), noWhitespaceValidator]],
      description: ['', Validators.maxLength(this.descriptionMaxLength)],
      priority: this.fb.control<TaskPriority>('Moyenne', Validators.required),
      status: this.fb.control<TaskStatus>('En attente', Validators.required),
      // En modification, la date déjà enregistrée reste acceptée même si elle est passée.
      dueDate: ['', [Validators.required, notInPastValidator(() => this.task()?.dueDate)]],
      assigneeId: this.fb.control<number | null>(null),
    },
    { validators: doneTaskAssigneeValidator },
  );

  constructor() {
    // Mode modification : préremplit avec patchValue() ; mode création : valeurs par défaut.
    effect(() => {
      const task = this.task();
      if (task) {
        this.form.patchValue({
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate ?? '',
          assigneeId: task.assigneeId ?? null,
        });
      } else {
        this.form.reset();
      }
    });
  }

  ngOnInit(): void {
    if (this.users().length === 0) {
      this.userService.getUsers().subscribe();
    }
  }

  /** Vrai si le champ est invalide et a déjà été touché. */
  isInvalid(field: TaskField): boolean {
    const control = this.form.controls[field];
    return control.invalid && control.touched;
  }

  /** Bordure rouge si invalide, verte si valide après interaction, neutre sinon. */
  fieldClass(field: TaskField): string {
    const control = this.form.controls[field];
    if (this.isInvalid(field) || (field === 'assigneeId' && this.showGroupError())) {
      return 'border-red-500 bg-red-50 dark:bg-red-950/30 focus:ring-red-200 dark:focus:ring-red-900';
    }
    if (control.valid && (control.touched || control.dirty)) {
      return 'border-green-500 focus:ring-green-200 dark:focus:ring-green-900';
    }
    return 'border-gray-300 dark:border-gray-600 focus:ring-indigo-200 dark:focus:ring-indigo-900';
  }

  /** Erreur de groupe affichée dès que statut ou utilisateur ont été modifiés. */
  showGroupError(): boolean {
    const { status, assigneeId } = this.form.controls;
    return this.form.hasError('doneWithoutAssignee') && (status.dirty || assigneeId.dirty || status.touched);
  }

  onSubmit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const value: TaskFormValue = {
      title: raw.title.trim(),
      priority: raw.priority,
      status: raw.status,
      dueDate: raw.dueDate,
      description: raw.description.trim() || undefined,
      assigneeId: raw.assigneeId ?? undefined,
    };
    console.log('Tâche soumise :', value);
    this.taskSubmit.emit(value);
  }

  /** Appelé par le parent après un enregistrement réussi. */
  reset(): void {
    this.form.reset();
  }
}
