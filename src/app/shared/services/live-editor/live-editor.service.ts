import { Injectable } from '@angular/core';

export type LiveEditType = 'text' | 'image';

export interface LiveEditRecord {
  id: string;
  route: string;
  selector: string;
  type: LiveEditType;
  value: string;
  label: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class LiveEditorService {
  private readonly STORAGE_KEY = 'zytonaa_live_editor_edits';

  getAll(): LiveEditRecord[] {
    if (typeof window === 'undefined' || !window.localStorage) return [];

    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (!stored) return [];

    try {
      return JSON.parse(stored) as LiveEditRecord[];
    } catch {
      localStorage.removeItem(this.STORAGE_KEY);
      return [];
    }
  }

  getByRoute(route: string): LiveEditRecord[] {
    const normalizedRoute = this.normalizeRoute(route);
    return this.getAll().filter((edit) => edit.route === normalizedRoute);
  }

  save(record: Omit<LiveEditRecord, 'id' | 'updatedAt'> & { id?: string }): LiveEditRecord {
    const edits = this.getAll();
    const existingIndex = record.id
      ? edits.findIndex((edit) => edit.id === record.id)
      : edits.findIndex(
          (edit) =>
            edit.route === this.normalizeRoute(record.route) &&
            edit.selector === record.selector
        );

    const nextRecord: LiveEditRecord = {
      id: record.id || edits[existingIndex]?.id || this.createId(),
      route: this.normalizeRoute(record.route),
      selector: record.selector,
      type: record.type,
      value: record.value,
      label: record.label || record.selector,
      updatedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      edits[existingIndex] = nextRecord;
    } else {
      edits.push(nextRecord);
    }

    this.persist(edits);
    return nextRecord;
  }

  delete(id: string): void {
    this.persist(this.getAll().filter((edit) => edit.id !== id));
  }

  clearRoute(route: string): void {
    const normalizedRoute = this.normalizeRoute(route);
    this.persist(this.getAll().filter((edit) => edit.route !== normalizedRoute));
  }

  applyToDocument(doc: Document = document, route = window.location.pathname): void {
    if (!doc || this.normalizeRoute(route).startsWith('/admin')) return;

    for (const edit of this.getByRoute(route)) {
      const element = doc.querySelector(edit.selector) as HTMLElement | null;
      if (!element) continue;

      if (edit.type === 'image' && element instanceof HTMLImageElement) {
        element.src = edit.value;
      } else {
        element.textContent = edit.value;
      }
    }
  }

  normalizeRoute(route: string): string {
    const cleanRoute = (route || '/').split('?')[0].split('#')[0] || '/';
    return cleanRoute === '' ? '/' : cleanRoute;
  }

  private persist(edits: LiveEditRecord[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(edits));
    }
  }

  private createId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
}
