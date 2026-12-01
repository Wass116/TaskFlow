import { Component, input, output } from '@angular/core';
import { User } from '../../../users/models/user.model';
import { Task, TaskDelete, TaskStatus, TaskStatusChange } from '../../models/task.model';
import { TaskItem } from '../task-item/task-item';

@Component({
  selector: 'app-task-list',
  imports: [TaskItem],
  templateUrl: './task-list.html',
})
export class TaskList {
  tasks = input.required<Task[]>();
  users = input<User[]>([]);
  showAssignee = input(true);
  editable = input(true);

  taskStatusChange = output<TaskStatusChange>();
  taskDelete = output<TaskDelete>();
  taskEdit = output<Task>();

  assigneeOf(task: Task): User | undefined {
    return this.users().find((user) => user.id === task.assigneeId);
  }

  onTaskStatusChange(task: Task, status: TaskStatus): void {
    this.taskStatusChange.emit({ taskId: task.id, status });
  }

  onTaskDelete(task: Task): void {
    this.taskDelete.emit({ taskId: task.id });
  }
}
