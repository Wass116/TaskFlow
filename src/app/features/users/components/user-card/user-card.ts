import { LowerCasePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { Project } from '../../../projects/models/project.model';
import { User, UserRole } from '../../models/user.model';
import { UserProjectGroup } from '../user-project-group/user-project-group';

@Component({
  selector: 'app-user-card',
  imports: [
    UserProjectGroup,
    EmptyState,
    TitleCasePipe,
    LowerCasePipe,
    InitialsPipe,
    NgClass,
    NgStyle,
    HighlightDirective,
  ],
  templateUrl: './user-card.html',
})
export class UserCard {
  user = input.required<User>();
  projects = input.required<Project[]>();
  selected = input(false);
  userSelected = output<User>();

  readonly roleColors: Record<UserRole, string> = {
    Développeur: '#6366f1',
    Designer: '#ec4899',
    'Chef de projet': '#0ea5e9',
    Testeur: '#f59e0b',
  };

  assignedTasks = computed(() =>
    this.projects()
      .flatMap((project) => project.tasks)
      .filter((task) => task.assigneeId === this.user().id),
  );

  todoCount = computed(() => this.assignedTasks().filter((t) => t.status === 'En attente').length);
  inProgressCount = computed(() => this.assignedTasks().filter((t) => t.status === 'En cours').length);
  doneCount = computed(() => this.assignedTasks().filter((t) => t.status === 'Terminé').length);

  userProjects = computed(() =>
    this.projects().filter((project) =>
      project.tasks.some((task) => task.assigneeId === this.user().id),
    ),
  );

  selectUser(): void {
    this.userSelected.emit(this.user());
  }
}
