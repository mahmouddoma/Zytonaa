import { inject } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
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

  return next(authorizedRequest).pipe(
    catchError((error) =>
      handleUnauthorized(error, request.url, authService, () => {
        // A late 401 can belong to the token replaced by a completed refresh.
        const rotatedToken = readToken();
        if (rotatedToken && rotatedToken !== token) {
          return next(request.clone({ setHeaders: { Authorization: `Bearer ${rotatedToken}` } }));
        }
        return authService.refreshToken(token).pipe(
          switchMap((response) =>
            next(
              request.clone({
                setHeaders: {
                  Authorization: `Bearer ${response.accessToken}`,
                },
              })
            )
          )
        );
      })
    )
  );
};

function handleUnauthorized(
  error: unknown,
  url: string,
  authService: AuthService,
  retry: () => Observable<HttpEvent<unknown>>
) {
  if (
    error instanceof HttpErrorResponse &&
    error.status === 401 &&
    shouldRefresh(url)
  ) {
    return retry().pipe(
      catchError((refreshError) => {
        authService.clearAuthState(true);
        return throwError(() => refreshError);
      })
    );
  }

  return throwError(() => error);
}

function shouldRefresh(url: string): boolean {
  return (
    isBackendApiRequest(url) &&
    !url.includes('/auth/login') &&
    !url.includes('/auth/change-initial-password') &&
    !url.includes('/auth/change-password') &&
    !url.includes('/auth/request-otp') &&
    !url.includes('/auth/verify-otp') &&
    !url.includes('/auth/refresh-token') &&
    !url.includes('/auth/logout')
  );
}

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
