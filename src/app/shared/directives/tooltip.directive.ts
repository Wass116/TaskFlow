import { Directive, ElementRef, HostListener, inject, input, OnDestroy, Renderer2 } from '@angular/core';

@Directive({ selector: '[appTooltip]' })
export class TooltipDirective implements OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  appTooltip = input('');

  private bubble: HTMLElement | null = null;

  @HostListener('mouseenter')
  show(): void {
    if (this.bubble || !this.appTooltip()) {
      return;
    }
    const host = this.el.nativeElement;
    this.renderer.setStyle(host, 'position', 'relative');

    const bubble: HTMLElement = this.renderer.createElement('span');
    this.renderer.appendChild(bubble, this.renderer.createText(this.appTooltip()));
    for (const cls of [
      'absolute', 'left-0', 'top-full', 'z-10', 'mt-1', 'w-64',
      'rounded-md', 'bg-gray-900', 'px-3', 'py-2', 'text-xs', 'text-white', 'shadow-lg',
    ]) {
      this.renderer.addClass(bubble, cls);
    }
    this.renderer.appendChild(host, bubble);
    this.bubble = bubble;
  }

  @HostListener('mouseleave')
  hide(): void {
    if (this.bubble) {
      this.renderer.removeChild(this.el.nativeElement, this.bubble);
      this.bubble = null;
    }
  }

  ngOnDestroy(): void {
    this.hide();
  }
}
