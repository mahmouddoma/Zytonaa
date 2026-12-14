import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';

describe('Auth interceptor credential failures', () => {
  let http: HttpTestingController;
  let client: HttpClient;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('auth_token', JSON.stringify('existing-session'));
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([]),
    ] });
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
  });
  afterEach(() => { http.verify(); localStorage.clear(); });

  it('never sends bearer credentials to a URL sharing only the API prefix', () => {
    const url = `${environment.apiUrl}-untrusted/collect`;
    client.get(url).subscribe();
    const request = http.expectOne(url);
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });

  for (const route of ['login', 'change-password', 'change-initial-password']) {
    it(`preserves a 401 from ${route} instead of substituting an old session`, () => {
      let status: number | undefined;
      client.post(`${environment.apiUrl}/auth/${route}`, {}).subscribe({
        error: (error: HttpErrorResponse) => { status = error.status; },
      });
      http.expectOne(`${environment.apiUrl}/auth/${route}`).flush({}, { status: 401, statusText: 'Unauthorized' });
      http.expectNone(`${environment.apiUrl}/auth/refresh-token`);
      expect(status).toBe(401);
      expect(localStorage.getItem('auth_token')).toBe(JSON.stringify('existing-session'));
    });
  }

  it('retries a late 401 with a token already rotated by another request without refreshing again', () => {
    const url = `${environment.apiUrl}/auth/me`;
    let completed = false;
    client.get(url).subscribe(() => completed = true);
    const original = http.expectOne(url);
    expect(original.request.headers.get('Authorization')).toBe('Bearer existing-session');
    localStorage.setItem('auth_token', JSON.stringify('already-rotated-session'));
    original.flush({}, { status: 401, statusText: 'Unauthorized' });
    const retry = http.expectOne(url);
    expect(retry.request.headers.get('Authorization')).toBe('Bearer already-rotated-session');
    http.expectNone(`${environment.apiUrl}/auth/refresh-token`);
    retry.flush({});
    expect(completed).toBe(true);
  });
});
