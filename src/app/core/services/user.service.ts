import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, of, tap } from 'rxjs';
import { User } from '../../features/users/models/user.model';
import { httpErrorMessage } from './http-error';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  /** Identifiant aléatoire : permet de vérifier qu'une seule instance existe (singleton). */
  readonly id = Math.random().toString(36).slice(2, 8);

  private readonly _users = signal<User[]>([]);
  readonly users = this._users.asReadonly();

  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  constructor() {
    console.log(`UserService créé — id : ${this.id}`);
  }

  getUsers(): Observable<User[]> {
    this._loading.set(true);
    this._error.set(null);
    return this.http.get<User[]>(this.apiUrl).pipe(
      tap((users) => this._users.set(users)),
      catchError((error) => {
        this._error.set(httpErrorMessage(error, 'charger les utilisateurs'));
        return of([]);
      }),
      finalize(() => this._loading.set(false)),
    );
  }

  getUserById(id: number): Observable<User | undefined> {
    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        this._error.set(httpErrorMessage(error, "charger l'utilisateur"));
        return of(undefined);
      }),
    );
  }
}
