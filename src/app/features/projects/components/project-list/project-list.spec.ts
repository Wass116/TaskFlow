import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { USERS } from '../../../users/data/users.data';
import { UserList } from '../../../users/components/user-list/user-list';
import { PROJECTS } from '../../data/projects.data';
import { ProjectList } from './project-list';

const API = 'http://localhost:3000';

describe('ProjectList (HTTP + état partagé)', () => {
  let fixture: ComponentFixture<ProjectList>;
  let list: ProjectList;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProjectList);
    list = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${API}/projects`).flush(structuredClone(PROJECTS));
    http.expectOne(`${API}/users`).flush(structuredClone(USERS));
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('charge les projets et les utilisateurs via HTTP', () => {
    expect(list.projects().length).toBe(4);
    expect(list.users().length).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('app-project-card').length).toBe(4);
  });

  it('affiche une erreur si le serveur est injoignable', async () => {
    TestBed.inject(ProjectService).getProjects().subscribe();
    http.expectOne(`${API}/projects`).error(new ProgressEvent('error'), { status: 0 });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('le serveur est injoignable');
  });

  it('supprime un projet : il disparaît aussi de UserList (même instance du service)', async () => {
    TestBed.inject(FavoritesService).toggle(1);
    list.onProjectDelete(list.projects()[0]);
    const req = http.expectOne(`${API}/projects/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
    expect(list.projects().map((p) => p.id)).toEqual([2, 3, 4]);
    expect(TestBed.inject(FavoritesService).count()).toBe(0);

    const userList = TestBed.createComponent(UserList);
    userList.detectChanges();
    http.expectOne(`${API}/users`).flush(structuredClone(USERS)); // les projets sont déjà dans le service
    expect(userList.componentInstance.projectService).toBe(list.projectService);
    expect(userList.componentInstance.projects().map((p) => p.id)).toEqual([2, 3, 4]);
  });

  it('ajoute un projet (POST) : chargement, Signal mis à jour, message de confirmation', () => {
    list.openProjectForm(null);
    const value = { name: 'Nouveau', description: 'Description du projet', status: 'En cours' as const, startDate: '2026-12-01', budget: 1000 };
    list.onProjectSubmit(value);
    expect(list.projectSaving()).toBe(true);
    const req = http.expectOne(`${API}/projects`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ ...value, tasks: [] });
    req.flush({ id: 5, ...value, tasks: [] });
    expect(list.projectSaving()).toBe(false);
    expect(list.projects().at(-1)).toMatchObject({ id: 5, name: 'Nouveau' });
    expect(list.projectFormOpen()).toBe(true); // reste ouvert (vidé) pour un autre ajout
    expect(TestBed.inject(NotificationService).notifications().at(-1)).toMatchObject({
      type: 'success',
      message: 'Projet « Nouveau » ajouté.',
    });
  });

  it('modifie un projet (PATCH) puis ferme le formulaire', () => {
    const before = list.projects()[0];
    list.openProjectForm(before);
    list.onProjectSubmit({ ...before, name: 'Site renommé' });
    const req = http.expectOne(`${API}/projects/1`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...before, name: 'Site renommé' });
    expect(list.projects()[0].name).toBe('Site renommé');
    expect(before.name).toBe('Refonte du site web'); // mise à jour immuable
    expect(list.projectFormOpen()).toBe(false);
  });

  it('erreur d’enregistrement : message d’erreur et formulaire conservé', () => {
    list.openProjectForm(null);
    list.onProjectSubmit({ name: 'X', description: 'Description du projet', status: 'En cours', startDate: '2026-12-01', budget: 1 });
    http.expectOne(`${API}/projects`).error(new ProgressEvent('error'), { status: 500 });
    expect(list.projectSaving()).toBe(false);
    expect(list.projectFormOpen()).toBe(true);
    expect(TestBed.inject(NotificationService).notifications().at(-1)).toMatchObject({
      type: 'error',
      message: "Impossible d'ajouter le projet (erreur 500).",
    });
  });

  it('modifie le statut d’une tâche (PATCH du projet) sans muter l’ancien état', () => {
    const before = list.projects()[0];
    list.onTaskStatusChange({ projectId: 1, taskId: 3, status: 'Terminé' });
    const req = http.expectOne(`${API}/projects/1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.tasks[2].status).toBe('Terminé');
    req.flush({ ...before, tasks: req.request.body.tasks });
    expect(list.projects()[0].tasks[2].status).toBe('Terminé');
    expect(before.tasks[2].status).toBe('En cours');
  });

  it('TaskService : addTask (id unique) puis updateTask sur la bonne ressource', () => {
    const tasks = TestBed.inject(TaskService);
    const value = { title: 'Nouvelle tâche', priority: 'Basse' as const, status: 'En attente' as const, dueDate: '2026-12-20' };

    let created: unknown;
    tasks.addTask(4, value).subscribe((task) => (created = task));
    const add = http.expectOne(`${API}/projects/4`);
    expect(add.request.body.tasks).toEqual([{ id: 13, ...value }]);
    add.flush({ ...list.projects()[3], tasks: add.request.body.tasks });
    expect(created).toEqual({ id: 13, ...value });
    expect(list.projects()[3].tasks.length).toBe(1);

    tasks.updateTask(13, { id: 13, ...value, status: 'Terminé', assigneeId: 2 }).subscribe();
    const update = http.expectOne(`${API}/projects/4`); // retrouve le projet qui contient la tâche 13
    expect(update.request.method).toBe('PATCH');
    update.flush({ ...list.projects()[3], tasks: update.request.body.tasks });
    expect(list.projects()[3].tasks[0]).toMatchObject({ id: 13, status: 'Terminé', assigneeId: 2 });
  });
});
