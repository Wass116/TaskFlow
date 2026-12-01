import { Directive, ElementRef, HostListener, inject, input, Renderer2 } from '@angular/core';

@Directive({ selector: '[appLinkHover]' })
export class LinkHoverDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  appLinkHover = input('');

  @HostListener('mouseenter')
  onMouseEnter(): void {
    const host = this.el.nativeElement;
    this.renderer.setStyle(host, 'cursor', 'pointer');
    this.renderer.setStyle(host, 'text-decoration', 'underline');
    this.renderer.setStyle(host, 'color', this.appLinkHover() || '#2563eb');
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    const host = this.el.nativeElement;
    this.renderer.removeStyle(host, 'cursor');
    this.renderer.removeStyle(host, 'text-decoration');
    this.renderer.removeStyle(host, 'color');
  }
}
