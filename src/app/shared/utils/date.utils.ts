const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Nombre de jours entre aujourd'hui et une date 'YYYY-MM-DD'
 * (positif = futur, 0 = aujourd'hui, négatif = passé).
 */
export function daysUntil(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  const target = Date.UTC(year, month - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / MS_PER_DAY);
}
