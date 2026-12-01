import { inject, Injectable } from '@angular/core';
import { map, Observable, throwError } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';
import { Task, TaskStatus } from '../../features/projects/models/task.model';
import { ProjectService } from './project.service';

/**
 * Dans db.json les tâches n'ont pas leur propre ressource : elles sont dans le tableau « tasks »
 * de leur projet. Chaque opération calcule la nouvelle liste puis l'enregistre via ProjectService,
 * ce qui met aussi à jour le Signal des projets.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly projectService = inject(ProjectService);

  addTask(projectId: number, task: Omit<Task, 'id'>): Observable<Task> {
    const project = this.projectService.projects().find((p) => p.id === projectId);
    if (!project) {
      return throwError(() => new Error('Projet introuvable.'));
    }
    const created: Task = { ...task, id: this.nextTaskId() };
    return this.projectService
      .updateTasks(projectId, [...project.tasks, created], 'ajouter la tâche')
      .pipe(map(() => created));
  }

  updateTask(id: number, task: Task): Observable<Task> {
    const project = this.projectOf(id);
    if (!project) {
      return throwError(() => new Error('Tâche introuvable.'));
    }
    const updated: Task = { ...task, id };
    const tasks = project.tasks.map((t) => (t.id === id ? updated : t));
    return this.projectService.updateTasks(project.id, tasks, 'modifier la tâche').pipe(map(() => updated));
  }

  changeStatus(id: number, status: TaskStatus): Observable<Task> {
    const task = this.projectOf(id)?.tasks.find((t) => t.id === id);
    if (!task) {
      return throwError(() => new Error('Tâche introuvable.'));
    }
    return this.updateTask(id, { ...task, status });
  }

  deleteTask(id: number): Observable<void> {
    const project = this.projectOf(id);
    if (!project) {
      return throwError(() => new Error('Tâche introuvable.'));
    }
    const tasks = project.tasks.filter((t) => t.id !== id);
    return this.projectService.updateTasks(project.id, tasks, 'supprimer la tâche').pipe(map(() => undefined));
  }

  private projectOf(taskId: number): Project | undefined {
    return this.projectService.projects().find((p) => p.tasks.some((t) => t.id === taskId));
  }

  /** Id unique sur l'ensemble des projets. */
  private nextTaskId(): number {
    const ids = this.projectService.projects().flatMap((p) => p.tasks.map((t) => t.id));
    return Math.max(0, ...ids) + 1;
  }
}
