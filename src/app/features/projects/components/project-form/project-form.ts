import { Component, computed, effect, input, output, viewChild } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { Project, ProjectFormValue, ProjectStatus } from '../../models/project.model';

/** Objet lié aux champs via [(ngModel)] (budget vide = null tant que rien n'est saisi). */
interface ProjectFormModel {
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  budget: number | null;
}

const emptyModel = (): ProjectFormModel => ({
  name: '',
  description: '',
  status: 'En attente',
  startDate: '',
  budget: null,
});

@Component({
  selector: 'app-project-form',
  imports: [FormsModule],
  templateUrl: './project-form.html',
})
export class ProjectForm {
  /** Projet à modifier ; null = mode création. */
  project = input<Project | null>(null);
  /** Vrai pendant l'enregistrement HTTP (géré par le parent). */
  saving = input(false);

  projectSubmit = output<ProjectFormValue>();
  cancel = output<void>();

  private readonly form = viewChild.required(NgForm);

  readonly statuses: ProjectStatus[] = ['En attente', 'En cours', 'Terminé'];

  isEditMode = computed(() => this.project() !== null);

  model: ProjectFormModel = emptyModel();

  constructor() {
    // Préremplit le formulaire à chaque fois que le parent transmet un autre projet.
    effect(() => {
      const project = this.project();
      this.model = project
        ? {
            name: project.name,
            description: project.description,
            status: project.status,
            startDate: project.startDate,
            budget: project.budget,
          }
        : emptyModel();
    });
  }

  /** Bordure rouge si invalide, verte si valide après interaction, neutre sinon. */
  fieldClass(field: NgModel): string {
    const touched = field.touched || field.dirty;
    if (field.invalid && touched) {
      return 'border-red-500 bg-red-50 dark:bg-red-950/30 focus:ring-red-200 dark:focus:ring-red-900';
    }
    if (field.valid && touched) {
      return 'border-green-500 focus:ring-green-200 dark:focus:ring-green-900';
    }
    return 'border-gray-300 dark:border-gray-600 focus:ring-indigo-200 dark:focus:ring-indigo-900';
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.saving()) {
      form.control.markAllAsTouched();
      return;
    }

    const value: ProjectFormValue = {
      name: this.model.name.trim(),
      description: this.model.description.trim(),
      status: this.model.status,
      startDate: this.model.startDate,
      budget: Number(this.model.budget),
    };
    console.log('Projet soumis :', value);
    this.projectSubmit.emit(value);
  }

  /** Appelé par le parent après un enregistrement réussi : champs vides, état pristine / untouched. */
  reset(): void {
    this.model = emptyModel();
    this.form().resetForm({
      general: {
        name: this.model.name,
        description: this.model.description,
        status: this.model.status,
        startDate: this.model.startDate,
      },
      finance: { budget: this.model.budget },
    });
  }
}
