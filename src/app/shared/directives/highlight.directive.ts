import { Directive, ElementRef, HostListener, inject, input, Renderer2 } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';

/** Couleur de survol en mode sombre : les couleurs claires rendraient le texte clair illisible. */
const DARK_HIGHLIGHT = '#374151';

@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly themeService = inject(ThemeService);

  appHighlight = input('');

  private originalColor = '';

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.originalColor = this.el.nativeElement.style.backgroundColor;
    const color = this.themeService.isDark() ? DARK_HIGHLIGHT : this.appHighlight() || '#fef9c3';
    this.renderer.setStyle(this.el.nativeElement, 'background-color', color);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.originalColor) {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', this.originalColor);
    } else {
      this.renderer.removeStyle(this.el.nativeElement, 'background-color');
    }
  }
}
