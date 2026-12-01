import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'taskflow-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<Theme>(this.initialTheme());
  readonly isDark = computed(() => this.theme() === 'dark');

  constructor() {
    // Applique le thème sur <html> (classe « dark » utilisée par Tailwind) et le mémorise.
    effect(() => {
      const theme = this.theme();
      const root = this.document.documentElement;
      root.classList.toggle('dark', theme === 'dark');
      root.style.colorScheme = theme; // calendrier, listes déroulantes et barres de défilement natifs
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        // stockage indisponible (navigation privée…) : le thème reste valable pour la session
      }
    });
  }

  toggle(): void {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }

  /** Thème mémorisé, sinon celui du système. */
  private initialTheme(): Theme {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // stockage indisponible : on se rabat sur le réglage du système
    }
    const prefersDark = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    return prefersDark?.matches ? 'dark' : 'light';
  }
}
