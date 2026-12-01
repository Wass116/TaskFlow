import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  KeyValuePipe,
  NgStyle,
  PercentPipe,
  SlicePipe,
  UpperCasePipe,
} from '@angular/common';
import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { LinkHoverDirective } from '../../../../shared/directives/link-hover.directive';
import { PluralPipe } from '../../../../shared/pipes/plural.pipe';
import { Project, ProjectStatus } from '../../models/project.model';
import { User } from '../../../users/models/user.model';
import {
  Task,
  TaskDelete,
  TaskFormValue,
  TaskPriority,
  TaskStatusChange,
} from '../../models/task.model';
import { TaskForm } from '../../../tasks/components/task-form/task-form';
import { TaskList } from '../task-list/task-list';

@Component({
  selector: 'app-project-card',
  imports: [
    TaskList,
    TaskForm,
    UpperCasePipe,
    DatePipe,
    CurrencyPipe,
    PercentPipe,
    DecimalPipe,
    SlicePipe,
    KeyValuePipe,
    NgStyle,
    HighlightDirective,
    LinkHoverDirective,
    PluralPipe,
  ],
  templateUrl: './project-card.html',
})
export class ProjectCard {
  project = input.required<Project>();
  users = input<User[]>([]);
  selected = input(false);
  projectSelected = output<Project>();
  taskStatusChange = output<TaskStatusChange>();
  taskDelete = output<TaskDelete>();
  projectEdit = output<Project>();
  projectDelete = output<Project>();

  protected readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly notifications = inject(NotificationService);

  showAllTasks = signal(false);

  /** Formulaire de tâche ouvert dans la carte ; editingTask = null en mode création. */
  taskFormOpen = signal(false);
  editingTask = signal<Task | null>(null);
  taskSaving = signal(false);
  private readonly taskForm = viewChild(TaskForm);

  doneCount = computed(() => this.project().tasks.filter((task) => task.status === 'Terminé').length);

  completionRate = computed(() => {
    const total = this.project().tasks.length;
    return total > 0 ? this.doneCount() / total : 0;
  });

  averageCost = computed(() => {
    const tasks = this.project().tasks;
    return tasks.length > 0 ? this.project().budget / tasks.length : 0;
  });

  priorityCounts = computed(() => {
    const counts: Record<TaskPriority, number> = { Haute: 0, Moyenne: 0, Basse: 0 };
    for (const task of this.project().tasks) {
      counts[task.priority]++;
    }
    return counts;
  });

  get barColor(): string {
    const percent = this.completionRate() * 100;
    if (percent < 34) {
      return '#ef4444';
    }
    if (percent <= 66) {
      return '#f59e0b';
    }
    return '#22c55e';
  }

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  onTaskStatusChange(change: TaskStatusChange): void {
    this.taskStatusChange.emit({ ...change, projectId: this.project().id });
  }

  onTaskDelete(event: TaskDelete): void {
    this.taskDelete.emit({ ...event, projectId: this.project().id });
  }

  openTaskForm(task: Task | null): void {
    this.editingTask.set(task);
    this.taskFormOpen.set(true);
  }

  closeTaskForm(): void {
    this.taskFormOpen.set(false);
    this.editingTask.set(null);
  }

  /** Transmet la tâche saisie à ProjectList (taskId absent = nouvelle tâche). */
  onTaskSubmit(value: TaskFormValue): void {
    const editing = this.editingTask();
    const request = editing
      ? this.taskService.updateTask(editing.id, { ...value, id: editing.id })
      : this.taskService.addTask(this.project().id, value);

    this.taskSaving.set(true);
    request.pipe(finalize(() => this.taskSaving.set(false))).subscribe({
      next: (task) => {
        if (editing) {
          this.notifications.success(`Tâche « ${task.title} » modifiée.`);
          this.closeTaskForm();
        } else {
          // Le formulaire reste ouvert, vidé, pour enchaîner une autre tâche.
          this.notifications.success(`Tâche « ${task.title} » ajoutée.`);
          this.taskForm()?.reset();
        }
      },
      error: (error: Error) => this.notifications.error(error.message),
    });
  }

  statusClasses(status: ProjectStatus): string {
    switch (status) {
      case 'Terminé':
        return 'bg-green-100 text-green-800';
      case 'En cours':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-amber-100 text-amber-800';
    }
  }
}
