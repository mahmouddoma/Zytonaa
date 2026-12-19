import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; message: string; kind: 'success' | 'error'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly items = signal<Toast[]>([]);
  private nextId = 0;

  show(message: string, kind: Toast['kind']): void {
    const id = ++this.nextId;
    this.items.update(items => [...items, { id, message, kind }]);
    setTimeout(() => this.dismiss(id), kind === 'error' ? 8000 : 4000);
  }

  dismiss(id: number): void {
    this.items.update(items => items.filter(item => item.id !== id));
  }
}
