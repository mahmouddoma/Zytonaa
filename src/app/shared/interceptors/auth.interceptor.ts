import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = readToken();

  const isApiRequest = isBackendApiRequest(request.url);
  if (!token || !isApiRequest || request.headers.has('Authorization')) {
    return next(request);
  }

  const authorizedRequest = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

  // The server exposes no refresh successor relationship. Never retry an old
  // request under credentials whose session continuity cannot be established.
  const auth = inject(AuthService);
  return next(authorizedRequest).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status === 401 && !/\/auth\/(login|change-password|change-initial-password|recover-password|request-password-recovery)(?:[?#]|$)/.test(request.url)) auth.expireSession(token);
    return throwError(() => error);
  }));
};

function isBackendApiRequest(value: string): boolean {
  try {
    const base = new URL(environment.apiUrl, window.location.origin);
    const target = new URL(value, window.location.origin);
    return target.origin === base.origin && (target.pathname === base.pathname || target.pathname.startsWith(base.pathname.replace(/\/$/, '') + '/'));
  } catch { return false; }
}

function readToken(): string | null {
  if (typeof window === 'undefined') return null;

  const value = window.localStorage.getItem('auth_token');
  if (!value) return null;

  try {
    const parsed = JSON.parse(value);
    return typeof parsed === 'string' ? parsed : null;
  } catch {
    return value;
  }
}
