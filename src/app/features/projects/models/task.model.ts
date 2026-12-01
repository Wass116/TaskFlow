export type TaskPriority = 'Haute' | 'Moyenne' | 'Basse';

export type TaskStatus = 'En attente' | 'En cours' | 'Terminé';

export interface Task {
  id: number;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId?: number;
  dueDate?: string;
  description?: string;
}

/** Données saisies dans TaskForm (l'id est attribué par TaskService). */
export type TaskFormValue = Omit<Task, 'id'>;

/** Événement remonté lorsqu'une tâche est supprimée. */
export interface TaskDelete {
  taskId: number;
  /** Ajouté par ProjectCard, car les id de tâches ne sont pas garantis uniques entre projets. */
  projectId?: number;
}

/** Événement remonté lorsqu'une tâche change de statut. */
export interface TaskStatusChange {
  taskId: number;
  status: TaskStatus;
  /** Ajouté par ProjectCard, car les id de tâches ne sont pas garantis uniques entre projets. */
  projectId?: number;
}
