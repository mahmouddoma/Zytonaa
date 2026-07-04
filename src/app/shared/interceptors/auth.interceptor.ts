import { inject } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const token = readToken();

  const isApiRequest = request.url.startsWith(environment.apiUrl);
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
      handleUnauthorized(error, request.url, authService, () =>
        authService.refreshToken().pipe(
          switchMap((response) =>
            next(
              request.clone({
                setHeaders: {
                  Authorization: `Bearer ${response.accessToken}`,
                },
              })
            )
          )
        )
      )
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
    url.startsWith(environment.apiUrl) &&
    !url.includes('/auth/request-otp') &&
    !url.includes('/auth/verify-otp') &&
    !url.includes('/auth/refresh-token') &&
    !url.includes('/auth/logout')
  );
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
