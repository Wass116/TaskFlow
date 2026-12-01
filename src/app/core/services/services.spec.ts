import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PROJECTS } from '../../features/projects/data/projects.data';
import { USERS } from '../../features/users/data/users.data';
import { FavoritesService } from './favorites.service';
import { ProjectService } from './project.service';
import { RecentProjectsService } from './recent-projects.service';
import { UserService } from './user.service';

describe('Injection de dépendances', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  it('providedIn root : une seule instance, donc un seul id', () => {
    const first = TestBed.inject(ProjectService);
    const second = TestBed.inject(ProjectService);
    expect(first).toBe(second);
    expect(first.id).toMatch(/^[a-z0-9]+$/);
  });

  it('UserService : chargement, getUserById et signal loading', () => {
    const users = TestBed.inject(UserService);
    const http = TestBed.inject(HttpTestingController);

    users.getUsers().subscribe();
    expect(users.loading()).toBe(true);
    http.expectOne('http://localhost:3000/users').flush(structuredClone(USERS));
    expect(users.loading()).toBe(false);
    expect(users.users().length).toBe(4);

    let found: unknown;
    users.getUserById(1).subscribe((user) => (found = user));
    http.expectOne('http://localhost:3000/users/1').flush(USERS[0]);
    expect(found).toEqual(USERS[0]);
    http.verify();
  });
});

describe('FavoritesService', () => {
  it('toggle / isFavorite / count', () => {
    const favorites = TestBed.inject(FavoritesService);
    favorites.toggle(1);
    favorites.toggle(3);
    expect(favorites.isFavorite(1)).toBe(true);
    expect(favorites.count()).toBe(2);
    favorites.toggle(1);
    expect(favorites.isFavorite(1)).toBe(false);
    expect(favorites.count()).toBe(1);
  });
});

describe('RecentProjectsService', () => {
  it('garde les 5 derniers projets ouverts, sans doublon, le plus récent en tête', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const many = Array.from({ length: 7 }, (_, i) => ({ ...PROJECTS[0], id: i + 1, name: `P${i + 1}` }));
    TestBed.inject(ProjectService).getProjects().subscribe();
    TestBed.inject(HttpTestingController).expectOne('http://localhost:3000/projects').flush(many);

    const recent = TestBed.inject(RecentProjectsService);
    for (const id of [1, 2, 3, 2, 4, 5, 6, 7]) {
      recent.open(many[id - 1]);
    }
    expect(recent.recentProjects().map((p) => p.id)).toEqual([7, 6, 5, 4, 2]);
  });
});
