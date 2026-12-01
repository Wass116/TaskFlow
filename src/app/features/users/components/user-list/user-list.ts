import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { User } from '../../models/user.model';
import { UserCard } from '../user-card/user-card';

@Component({
  selector: 'app-user-list',
  imports: [FormsModule, UserCard, EmptyState],
  templateUrl: './user-list.html',
})
export class UserList implements OnInit {
  protected readonly userService = inject(UserService);
  readonly projectService = inject(ProjectService);

  /** Signals partagés : les mêmes projets que ceux affichés (et modifiés) par ProjectList. */
  users = this.userService.users;
  projects = this.projectService.projects;
  searchTerm = signal('');
  selectedUser = signal<User | null>(null);

  loading = computed(() => this.userService.loading() || this.projectService.loading());

  filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.users().filter((user) => user.name.toLowerCase().includes(term));
  });

  ngOnInit(): void {
    console.log(`UserList → ProjectService id : ${this.projectService.id}`);
    this.userService.getUsers().subscribe();
    // L'état est déjà dans le service si ProjectList l'a chargé : pas de nouvelle requête.
    if (this.projects().length === 0) {
      this.projectService.getProjects().subscribe();
    }
  }

  onUserSelected(user: User): void {
    console.log(user);
    this.selectedUser.set(user);
  }
}
