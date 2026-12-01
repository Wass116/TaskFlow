import { DatePipe, NgClass, NgStyle } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { daysUntil } from '../../../../shared/utils/date.utils';
import { User } from '../../../users/models/user.model';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  'En attente': 'En cours',
  'En cours': 'Terminé',
  Terminé: 'En attente',
};

@Component({
  selector: 'app-task-item',
  imports: [
    NgClass,
    NgStyle,
    DatePipe,
    TruncatePipe,
    DeadlinePipe,
    InitialsPipe,
    HighlightDirective,
    OverdueDirective,
    TooltipDirective,
  ],
  templateUrl: './task-item.html',
})
export class TaskItem {
  task = input.required<Task>();
  assignee = input<User | undefined>(undefined);
  showAssignee = input(true);
  editable = input(true);

  taskStatusChange = output<TaskStatus>();
  taskDelete = output<Task>();
  taskEdit = output<Task>();

  nextStatus = computed(() => NEXT_STATUS[this.task().status]);

  dueColor = computed(() => {
    const { dueDate, status } = this.task();
    if (!dueDate) {
      return '#9ca3af';
    }
    if (status === 'Terminé') {
      return '#22c55e';
    }
    const days = daysUntil(dueDate);
    if (days < 0) {
      return '#ef4444';
    }
    return days <= 7 ? '#f59e0b' : '#22c55e';
  });

  changeStatus(): void {
    this.taskStatusChange.emit(this.nextStatus());
  }

  deleteTask(): void {
    this.taskDelete.emit(this.task());
  }

  priorityClasses(priority: TaskPriority): string {
    switch (priority) {
      case 'Haute':
        return 'bg-red-100 text-red-700';
      case 'Moyenne':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  }
}
