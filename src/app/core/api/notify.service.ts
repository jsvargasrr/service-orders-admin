import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { mapHttpError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  constructor(private messages: MessageService) {}

  success(summary: string, detail?: string): void {
    this.messages.add({ severity: 'success', summary, detail, life: 2500 });
  }

  error(summary: string, detail?: string): void {
    this.messages.add({ severity: 'error', summary, detail, life: 4500 });
  }

  fromHttp(err: unknown): void {
    const ui = mapHttpError(err);
    this.error(ui.title, ui.message);
  }
}
