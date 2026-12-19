import { HttpErrorResponse, HttpEventType, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LanguageService } from '../services/language/language.service';
import { ToastService } from '../services/toast/toast.service';

export const adminToastInterceptor: HttpInterceptorFn = (request, next) => {
  const base = `${environment.apiUrl.replace(/\/$/, '')}/admin/`;
  if (!request.url.startsWith(base)) return next(request);

  const toast = inject(ToastService);
  const language = inject(LanguageService);
  const mutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
  return next(request).pipe(tap({
    next: event => {
      if (event.type !== HttpEventType.Response || !mutation) return;
      // Image uploads are intermediate steps, not a completed edit.
      if (/\/upload(?:[/?]|$)/i.test(request.url)) return;
      toast.show(messageFrom(event.body) || language.t(request.method === 'DELETE' ? 'adminDeleted' : 'adminSaved'), 'success');
    },
    error: (error: HttpErrorResponse) => {
      // A missing company record is a supported empty state; expired sessions have their own recovery UI.
      if ((error.status === 404 && request.method === 'GET' && /\/admin\/main-info(?:[?]|$)/.test(request.url)) || error.status === 401) return;
      const fallback = language.language === 'ar' ? 'تعذر تنفيذ الطلب. حاول مرة أخرى.' : 'The request could not be completed. Please try again.';
      toast.show(messageFrom(error.error) || fallback, 'error');
    },
  }));
};

function messageFrom(body: unknown): string {
  if (typeof body === 'string') return body.trim().slice(0, 500);
  if (!body || typeof body !== 'object') return '';
  const value = (body as { message?: unknown }).message;
  return typeof value === 'string' ? value.trim().slice(0, 500) : '';
}
