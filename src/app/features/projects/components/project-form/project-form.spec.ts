import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PROJECTS } from '../../data/projects.data';
import { ProjectFormValue } from '../../models/project.model';
import { ProjectForm } from './project-form';

describe('ProjectForm (template-driven)', () => {
  let fixture: ComponentFixture<ProjectForm>;
  let el: HTMLElement;

  const field = <T extends HTMLElement>(id: string) => el.querySelector(`#${id}`) as T;
  const submitButton = () => el.querySelector('button[type="submit"]') as HTMLButtonElement;

  async function type(id: string, value: string, event = 'input'): Promise<void> {
    const input = field<HTMLInputElement>(id);
    input.value = value;
    input.dispatchEvent(new Event(event));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProjectForm);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('mode création : formulaire vide, bouton « Ajouter le projet » désactivé', () => {
    expect(field<HTMLInputElement>('project-name').value).toBe('');
    expect(submitButton().textContent).toContain('Ajouter le projet');
    expect(submitButton().disabled).toBe(true);
  });

  it('affiche des messages adaptés à chaque erreur', async () => {
    await type('project-name', 'ab');
    expect(el.textContent).toContain('au moins 3 caractères');
    await type('project-name', '');
    expect(el.textContent).toContain('Le nom du projet est obligatoire');
    await type('project-description', 'court');
    expect(el.textContent).toContain('au moins 10 caractères');
    await type('project-budget', '0');
    expect(el.textContent).toContain('Le budget doit être supérieur à 0');
  });

  it('émet les données valides ; reset() (appelé par le parent après succès) vide le formulaire', async () => {
    const emitted: ProjectFormValue[] = [];
    fixture.componentInstance.projectSubmit.subscribe((v) => emitted.push(v));

    await type('project-name', 'Nouveau site');
    await type('project-description', 'Une description assez longue');
    await type('project-start', '2026-12-01');
    await type('project-budget', '12000');
    expect(submitButton().disabled).toBe(false);

    submitButton().click();
    await fixture.whenStable();

    expect(emitted).toEqual([
      {
        name: 'Nouveau site',
        description: 'Une description assez longue',
        status: 'En attente',
        startDate: '2026-12-01',
        budget: 12000,
      },
    ]);
    // La saisie est conservée tant que le parent n'a pas confirmé l'enregistrement.
    expect(field<HTMLInputElement>('project-name').value).toBe('Nouveau site');
    expect(field('project-name').className).toContain('border-green-500');

    fixture.componentInstance.reset();
    await fixture.whenStable();
    expect(field<HTMLInputElement>('project-name').value).toBe('');
    expect(el.querySelector('.text-red-600')).toBeNull();
  });

  it('pendant l’enregistrement : bouton désactivé et indicateur de chargement', async () => {
    fixture.componentRef.setInput('project', PROJECTS[0]);
    fixture.componentRef.setInput('saving', true);
    await fixture.whenStable();
    expect(submitButton().disabled).toBe(true);
    expect(submitButton().textContent).toContain('Enregistrement…');
  });

  it('mode modification : préremplit les champs et adapte le bouton', async () => {
    fixture.componentRef.setInput('project', PROJECTS[0]);
    await fixture.whenStable();
    expect(field<HTMLInputElement>('project-name').value).toBe('Refonte du site web');
    expect(field<HTMLInputElement>('project-budget').value).toBe('15000');
    expect(submitButton().textContent).toContain('Modifier le projet');
    expect(submitButton().disabled).toBe(false);
  });
});
