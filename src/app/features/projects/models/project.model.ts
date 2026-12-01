import { Task } from './task.model';

export type ProjectStatus = 'En attente' | 'En cours' | 'Terminé';

export interface Project {
  id: number;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  budget: number;
  tasks: Task[];
}

/** Données saisies dans ProjectForm (l'id et les tâches sont gérés par ProjectList). */
export type ProjectFormValue = Omit<Project, 'id' | 'tasks'>;
