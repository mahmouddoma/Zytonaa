import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('auth_token')
      : null;

  const isApiRequest = request.url.startsWith(environment.apiUrl);
  if (!token || !isApiRequest || request.headers.has('Authorization')) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
  );
};
