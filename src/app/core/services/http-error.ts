import { HttpErrorResponse } from '@angular/common/http';

/** Message lisible pour les erreurs HTTP affichées dans l'interface. */
export function httpErrorMessage(error: unknown, action: string): string {
  // Élision : « d'ajouter », « de modifier ».
  const prefix = /^[aeiouéèêh]/i.test(action) ? `Impossible d'${action}` : `Impossible de ${action}`;
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return `${prefix} : le serveur est injoignable (lancez « npm run api »).`;
  }
  if (error instanceof HttpErrorResponse) {
    return `${prefix} (erreur ${error.status}).`;
  }
  return `${prefix}.`;
}
