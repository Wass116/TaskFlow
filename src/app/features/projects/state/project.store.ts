import { Injectable, signal } from '@angular/core';
import { Project } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectStore {
  readonly selectedProject = signal<Project | null>(null);

  select(project: Project): void {
    this.selectedProject.set(project);
  }

  clear(): void {
    this.selectedProject.set(null);
  }
}
