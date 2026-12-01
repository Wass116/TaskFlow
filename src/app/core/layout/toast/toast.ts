import { Component, inject } from '@angular/core';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
      @for (notification of notifications.notifications(); track notification.id) {
        <div
          class="flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg"
          [class]="
            notification.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
              : 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200'
          "
          [attr.role]="notification.type === 'error' ? 'alert' : 'status'"
        >
          <span aria-hidden="true">{{ notification.type === 'success' ? '✓' : '⚠' }}</span>
          <p class="flex-1">{{ notification.message }}</p>
          <button
            type="button"
            class="opacity-60 hover:opacity-100"
            aria-label="Fermer"
            (click)="notifications.dismiss(notification.id)"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class Toast {
  protected readonly notifications = inject(NotificationService);
}
