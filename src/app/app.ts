import { Component, signal } from '@angular/core';
import { Header } from './core/layout/header/header';
import { Sidebar } from './core/layout/sidebar/sidebar';
import { Toast } from './core/layout/toast/toast';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { UserList } from './features/users/components/user-list/user-list';
import { ToggleOption, ViewToggle } from './shared/components/view-toggle/view-toggle';

@Component({
  imports: [Header, Sidebar, Toast, ProjectList, UserList, ViewToggle],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('TaskFlow');

  protected readonly viewOptions: ToggleOption[] = [
    { value: 'tasks', label: 'Par tâche' },
    { value: 'users', label: 'Par user' },
  ];
  protected readonly view = signal('tasks');
}
