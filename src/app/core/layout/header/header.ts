import { Component, inject, input } from '@angular/core';
import { ProjectService } from '../../services/project.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
})
export class Header {
  protected readonly projectService = inject(ProjectService);
  protected readonly themeService = inject(ThemeService);

  title = input.required<string>();
}
