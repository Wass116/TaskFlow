import { computed, inject, Injectable, signal } from '@angular/core';
import { Project } from '../../features/projects/models/project.model';
import { ProjectService } from './project.service';

const MAX_RECENT = 5;

@Injectable({ providedIn: 'root' })
export class RecentProjectsService {
  private readonly projectService = inject(ProjectService);

  /** Ids des derniers projets ouverts, du plus récent au plus ancien. */
  private readonly recentIds = signal<number[]>([]);

  /** Résolus depuis ProjectService : un projet modifié ou supprimé est à jour ici aussi. */
  readonly recentProjects = computed(() =>
    this.recentIds()
      .map((id) => this.projectService.projects().find((project) => project.id === id))
      .filter((project): project is Project => project !== undefined),
  );

  /** Place le projet en tête, sans doublon, 5 au maximum. */
  open(project: Project): void {
    this.recentIds.update((ids) => [project.id, ...ids.filter((id) => id !== project.id)].slice(0, MAX_RECENT));
  }
}
