import { Component, computed, inject, OnInit, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { TaskService } from '../../../../core/services/task.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Project, ProjectFormValue } from '../../models/project.model';
import { TaskDelete, TaskStatusChange } from '../../models/task.model';
import { ProjectStore } from '../../state/project.store';
import { ProjectCard } from '../project-card/project-card';
import { ProjectForm } from '../project-form/project-form';

@Component({
  selector: 'app-project-list',
  imports: [FormsModule, ProjectCard, ProjectForm, EmptyState],
  templateUrl: './project-list.html',
})
export class ProjectList implements OnInit {
  readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly userService = inject(UserService);
  private readonly notifications = inject(NotificationService);
  private readonly recentProjects = inject(RecentProjectsService);
  protected readonly store = inject(ProjectStore);

  /** Signals partagés : le même état que celui affiché par UserList. */
  projects = this.projectService.projects;
  users = this.userService.users;
  searchTerm = signal('');

  /** Formulaire de projet ouvert ; editingProject = null en mode création. */
  projectFormOpen = signal(false);
  editingProject = signal<Project | null>(null);
  projectSaving = signal(false);
  private readonly projectForm = viewChild(ProjectForm);

  filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.projects().filter((project) => project.name.toLowerCase().includes(term));
  });

  ngOnInit(): void {
    console.log(`ProjectList → ProjectService id : ${this.projectService.id}`);
    this.projectService.getProjects().subscribe();
    this.userService.getUsers().subscribe();
  }

  onProjectSelected(project: Project): void {
    console.log(project);
    this.store.select(project);
    this.recentProjects.open(project);
  }

  openProjectForm(project: Project | null): void {
    this.editingProject.set(project);
    this.projectFormOpen.set(true);
  }

  closeProjectForm(): void {
    this.projectFormOpen.set(false);
    this.editingProject.set(null);
  }

  /**
   * Création : le formulaire reste ouvert et est réinitialisé pour saisir un autre projet.
   * Modification : il se ferme. En cas d'erreur, la saisie est conservée.
   */
  onProjectSubmit(value: ProjectFormValue): void {
    const editing = this.editingProject();
    const request = editing
      ? this.projectService.updateProject(editing.id, value)
      : this.projectService.addProject({ ...value, tasks: [] });

    this.projectSaving.set(true);
    request.pipe(finalize(() => this.projectSaving.set(false))).subscribe({
      next: (project) => {
        if (editing) {
          this.notifications.success(`Projet « ${project.name} » modifié.`);
          this.closeProjectForm();
        } else {
          this.notifications.success(`Projet « ${project.name} » ajouté.`);
          this.projectForm()?.reset();
        }
      },
      error: (error: Error) => this.notifications.error(error.message),
    });
  }

  onProjectDelete(project: Project): void {
    this.projectService.deleteProject(project.id).subscribe({
      next: () => {
        if (this.store.selectedProject()?.id === project.id) {
          this.store.clear();
        }
        this.notifications.success(`Projet « ${project.name} » supprimé.`);
      },
      error: (error: Error) => this.notifications.error(error.message),
    });
  }

  onTaskStatusChange({ taskId, status }: TaskStatusChange): void {
    this.taskService.changeStatus(taskId, status).subscribe({
      error: (error: Error) => this.notifications.error(error.message),
    });
  }

  onTaskDelete({ taskId }: TaskDelete): void {
    this.taskService.deleteTask(taskId).subscribe({
      next: () => this.notifications.success('Tâche supprimée.'),
      error: (error: Error) => this.notifications.error(error.message),
    });
  }
}
