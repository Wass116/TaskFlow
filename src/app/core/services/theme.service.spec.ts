import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('bascule entre clair et sombre, applique la classe « dark » et mémorise le choix', () => {
    const theme = TestBed.inject(ThemeService);
    TestBed.tick();
    expect(theme.theme()).toBe('light'); // jsdom : pas de préférence système
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    theme.toggle();
    TestBed.tick();
    expect(theme.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('taskflow-theme')).toBe('dark');

    theme.toggle();
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('taskflow-theme')).toBe('light');
  });

  it('reprend le thème mémorisé au démarrage', () => {
    localStorage.setItem('taskflow-theme', 'dark');
    const theme = TestBed.inject(ThemeService);
    TestBed.tick();
    expect(theme.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
