import { DeadlinePipe } from './deadline.pipe';
import { InitialsPipe } from './initials.pipe';
import { PluralPipe } from './plural.pipe';
import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('coupe un texte long, retire les espaces de fin et ajoute le suffixe', () => {
    expect(pipe.transform('Développer le formulaire de contact avec validation', 40)).toBe(
      'Développer le formulaire de contact avec…',
    );
    expect(pipe.transform('abc def', 4, '...')).toBe('abc...');
  });

  it('laisse un texte court inchangé', () => {
    expect(pipe.transform("Tester l'affichage sur mobile et tablette.", 50)).toBe(
      "Tester l'affichage sur mobile et tablette.",
    );
  });

  it('retourne une chaîne vide pour une valeur absente', () => {
    expect(pipe.transform(undefined)).toBe('');
  });
});

describe('InitialsPipe', () => {
  const pipe = new InitialsPipe();

  it('retourne les initiales des deux premiers mots', () => {
    expect(pipe.transform('Amira Ben Salah')).toBe('AB');
    expect(pipe.transform('karim')).toBe('K');
    expect(pipe.transform(undefined)).toBe('?');
  });
});

describe('DeadlinePipe', () => {
  const pipe = new DeadlinePipe();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 9, 7, 15, 30));
  });

  afterEach(() => vi.useRealTimers());

  it('retourne un texte relatif à aujourd’hui', () => {
    expect(pipe.transform(undefined)).toBe("Pas d'échéance");
    expect(pipe.transform('2026-10-07')).toBe("Aujourd'hui");
    expect(pipe.transform('2026-10-08')).toBe('Demain');
    expect(pipe.transform('2026-10-12')).toBe('Dans 5 jours');
    expect(pipe.transform('2026-10-06')).toBe('En retard de 1 jour');
    expect(pipe.transform('2026-10-02')).toBe('En retard de 5 jours');
  });
});

describe('PluralPipe', () => {
  const pipe = new PluralPipe();

  it('met au singulier pour 1 et au pluriel au-delà', () => {
    expect(pipe.transform(1, 'autre tâche')).toBe('1 autre tâche');
    expect(pipe.transform(2, 'autre tâche')).toBe('2 autres tâches');
    expect(pipe.transform(3, 'travail', 'travaux')).toBe('3 travaux');
  });
});
