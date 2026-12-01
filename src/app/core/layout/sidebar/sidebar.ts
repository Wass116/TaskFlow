import { Component, inject } from '@angular/core';
import { RecentProjectsService } from '../../services/recent-projects.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly recent = inject(RecentProjectsService);
}
