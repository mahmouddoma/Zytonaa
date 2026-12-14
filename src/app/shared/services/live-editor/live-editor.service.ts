import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, retry } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { toBackendAssetUrl } from '../../utils/api-url';
import { LanguageService } from '../language/language.service';
import { logError } from '../../utils/logger';
import { isLiveEditImageSource, isLiveEditTextTarget } from '../../utils/live-edit-security';

export type LiveEditType = 'text' | 'image';

export interface LiveEditRecord {
  id: string;
  route: string;
  selector: string;
  type: LiveEditType;
  value: string;
  label: string;
  language?: string;
  isActive?: boolean;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class LiveEditorService {
  constructor(private http: HttpClient, private languageService: LanguageService) {}

  getAll(): Observable<LiveEditRecord[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/admin/live-edits`)
      .pipe(map((items) => items.map((item) => this.normalize(item))));
  }

  getByRoute(route: string): Observable<LiveEditRecord[]> {
    const normalizedRoute = this.normalizeRoute(route);
    const params = new HttpParams().set('route', normalizedRoute);
    return this.http
      .get<any[]>(`${environment.apiUrl}/admin/live-edits`, { params })
      .pipe(map((items) => items.map((item) => this.normalize(item))));
  }

  getPublicByRoute(route: string): Observable<LiveEditRecord[]> {
    const normalizedRoute = this.normalizeRoute(route);
    const params = new HttpParams()
      .set('route', normalizedRoute)
      .set('lang', this.languageService.language);
    return this.http
      .get<any[]>(`${environment.apiUrl}/live-edits`, { params })
      .pipe(map((items) => items.map((item) => this.normalize(item))));
  }

  save(
    record: Omit<LiveEditRecord, 'id' | 'updatedAt'> & { id?: string }
  ): Observable<LiveEditRecord> {
    const payload = {
      route: this.normalizeRoute(record.route),
      selector: record.selector,
      type: record.type,
      value: record.value,
      label: record.label || record.selector,
      language: record.language || 'ar',
      isActive: record.isActive ?? true,
    };

    const request = record.id
      ? this.http.put<any>(`${environment.apiUrl}/admin/live-edits/${record.id}`, payload)
      : this.http.post<any>(`${environment.apiUrl}/admin/live-edits`, payload);

    return request.pipe(map((item) => this.normalize(item)));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/live-edits/${id}`);
  }

  clearRoute(route: string): Observable<void> {
    const params = new HttpParams().set('route', this.normalizeRoute(route));
    return this.http.delete<void>(`${environment.apiUrl}/admin/live-edits/by-route`, {
      params,
    });
  }

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('File', file);
    formData.append('Kind', 'LiveEditorImage');

    return this.http
      .post<{ url: string }>(`${environment.apiUrl}/admin/media`, formData)
      .pipe(map((response) => toBackendAssetUrl(response.url)));
  }

  applyToDocument(doc: Document = document, route = window.location.pathname): void {
    if (!doc || this.normalizeRoute(route).startsWith('/admin')) return;

    this.getPublicByRoute(route).pipe(retry({ count: 2, delay: 250 })).subscribe({
      next: (edits) => {
        this.applyRecords(edits, doc, route);
      },
      error: (err) => logError('Could not apply live edits', err),
    });
  }

  // Reuse a single response while asynchronously rendered targets become available.
  // Callers fetch a fresh snapshot on each navigation/language change; nothing is cached.
  applyRecords(edits: LiveEditRecord[], doc: Document, route: string): void {
    if (!doc || this.normalizeRoute(route).startsWith('/admin')) return;
    for (const edit of edits) {
      const element = this.querySelectorSafely(doc, edit.selector);
      if (!element) continue;
      const section = this.normalizeRoute(route).slice(1);
      if (section && !doc.getElementById(section)?.contains(element)) continue;

      if (edit.type === 'image' && element.tagName === 'IMG' && isLiveEditImageSource(edit.value)) {
        if (element.getAttribute('src') !== edit.value) (element as HTMLImageElement).src = edit.value;
      } else if (edit.type === 'text' && isLiveEditTextTarget(element)) {
        if (element.textContent !== edit.value) element.textContent = edit.value;
      }
    }
  }

  normalizeRoute(route: string): string {
    const cleanRoute = (route || '/').split('?')[0].split('#')[0] || '/';
    return cleanRoute === '' ? '/' : cleanRoute;
  }

  private normalize(item: any): LiveEditRecord {
    const type = (item.type ?? 'text') as LiveEditType;
    const rawValue = item.value ?? '';
    return {
      id: item.id,
      route: this.normalizeRoute(item.route),
      selector: item.selector,
      type,
      value: type === 'image' ? toBackendAssetUrl(rawValue) : rawValue,
      label: item.label || item.selector,
      language: item.language,
      isActive: item.isActive,
      updatedAt: item.updatedAt ?? item.updatedAtUtc ?? item.createdAtUtc ?? new Date().toISOString(),
    };
  }

  private querySelectorSafely(doc: Document, selector: string): HTMLElement | null {
    try {
      return doc.querySelector(selector) as HTMLElement | null;
    } catch {
      return null;
    }
  }
}
