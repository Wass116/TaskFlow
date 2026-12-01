import { Pipe, PipeTransform } from '@angular/core';

/**
 * Accorde un texte avec un nombre : singulier pour 0 ou 1, pluriel au-delà.
 * Sans forme plurielle fournie, un « s » est ajouté à chaque mot.
 * Ex. : 1 | plural: 'autre tâche' → « 1 autre tâche », 2 → « 2 autres tâches ».
 */
@Pipe({ name: 'plural' })
export class PluralPipe implements PipeTransform {
  transform(count: number | null | undefined, singular: string, plural?: string): string {
    const n = count ?? 0;
    if (n <= 1) {
      return `${n} ${singular}`;
    }
    const pluralText = plural ?? singular.split(' ').map((word) => word + 's').join(' ');
    return `${n} ${pluralText}`;
  }
}
