import { HttpInterceptorFn } from '@angular/common/http';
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
  return next(authorizedRequest);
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
