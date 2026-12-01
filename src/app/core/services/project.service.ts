import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, of, tap, throwError } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';
import { Task } from '../../features/projects/models/task.model';
import { FavoritesService } from './favorites.service';
import { httpErrorMessage } from './http-error';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly favorites = inject(FavoritesService);
  private readonly apiUrl = 'http://localhost:3000/projects';

  /** Identifiant aléatoire : permet de vérifier qu'une seule instance existe (singleton). */
  readonly id = Math.random().toString(36).slice(2, 8);

  /** État partagé par tous les composants qui injectent ce service. */
  private readonly _projects = signal<Project[]>([]);
  readonly projects = this._projects.asReadonly();

  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  /** Erreur de chargement de la liste (les erreurs d'enregistrement sont renvoyées à l'appelant). */
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  /** Favoris : les composants passent par ProjectService, qui délègue à FavoritesService. */
  readonly favoritesCount = this.favorites.count;

  constructor() {
    console.log(`ProjectService créé — id : ${this.id}`);
  }

  getProjects(): Observable<Project[]> {
    this._loading.set(true);
    this._error.set(null);
    return this.http.get<Project[]>(this.apiUrl).pipe(
      tap((projects) => this._projects.set(projects)),
      catchError((error) => {
        this._error.set(httpErrorMessage(error, 'charger les projets'));
        return of([]);
      }),
      finalize(() => this._loading.set(false)),
    );
  }

  /** POST : le serveur attribue l'id, puis le projet est ajouté au Signal. */
  addProject(project: Omit<Project, 'id'>): Observable<Project> {
    return this.http.post<Project>(this.apiUrl, project).pipe(
      tap((created) => this._projects.update((projects) => [...projects, created])),
      catchError((error) => this.fail(error, 'ajouter le projet')),
    );
  }

  /** PATCH : seuls les champs envoyés sont modifiés (les tâches sont conservées). */
  updateProject(id: number, project: Partial<Project>): Observable<Project> {
    return this.http.patch<Project>(`${this.apiUrl}/${id}`, project).pipe(
      tap((updated) => this.replace(updated)),
      catchError((error) => this.fail(error, 'modifier le projet')),
    );
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this._projects.update((projects) => projects.filter((project) => project.id !== id));
        this.favorites.remove(id);
      }),
      catchError((error) => this.fail(error, 'supprimer le projet')),
    );
  }

  /**
   * Utilisé par TaskService : dans db.json, les tâches sont stockées dans leur projet.
   * On envoie la nouvelle liste (PATCH) puis on remplace le projet par la réponse du serveur.
   */
  updateTasks(projectId: number, tasks: Task[], action: string): Observable<Project> {
    return this.http.patch<Project>(`${this.apiUrl}/${projectId}`, { tasks }).pipe(
      tap((updated) => this.replace(updated)),
      catchError((error) => this.fail(error, action)),
    );
  }

  isFavorite(projectId: number): boolean {
    return this.favorites.isFavorite(projectId);
  }

  toggleFavorite(projectId: number): void {
    this.favorites.toggle(projectId);
  }

  /** Remplacement immuable d'un projet dans le Signal. */
  private replace(updated: Project): void {
    this._projects.update((projects) => projects.map((p) => (p.id === updated.id ? updated : p)));
  }

  /** Transforme l'erreur HTTP en message lisible, transmis au composant via subscribe({ error }). */
  private fail(error: unknown, action: string): Observable<never> {
    return throwError(() => new Error(httpErrorMessage(error, action)));
  }
}
