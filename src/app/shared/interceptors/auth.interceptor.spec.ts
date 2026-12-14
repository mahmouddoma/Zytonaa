import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';

describe('Auth interceptor session isolation', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('auth_token', JSON.stringify('account-a-session'));
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController); client = TestBed.inject(HttpClient);
  });
  afterEach(() => { http.verify(); localStorage.clear(); });

  for (const replacement of ['account-b-session', 'same-account-new-login', 'rotated-token']) {
    it(`rejects a late 401 after replacement by ${replacement}`, () => {
      let status = 0;
      const url = `${environment.apiUrl}/products`;
      client.get(url).subscribe({ error: (error: HttpErrorResponse) => status = error.status });
      const old = http.expectOne(url);
      expect(old.request.headers.get('Authorization')).toBe('Bearer account-a-session');
      localStorage.setItem('auth_token', JSON.stringify(replacement));
      old.flush({}, { status: 401, statusText: 'Unauthorized' });
      http.expectNone(url); http.expectNone(`${environment.apiUrl}/auth/refresh-token`);
      expect(status).toBe(401);
      expect(JSON.parse(localStorage.getItem('auth_token')!)).toBe(replacement);
    });
  }
  it('does not retry concurrent unauthorized requests or start a refresh', () => {
    let errors = 0;
    const url = `${environment.apiUrl}/products`;
    client.get(url).subscribe({ error: () => errors++ });
    client.get(url).subscribe({ error: () => errors++ });
    const requests = http.match(url);
    expect(requests.length).toBe(2);
    requests.forEach(request => request.flush({}, { status: 401, statusText: 'Unauthorized' }));
    http.expectNone(url); http.expectNone(`${environment.apiUrl}/auth/refresh-token`);
    expect(errors).toBe(2);
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
  for (const status of [400, 403, 404, 409, 500]) {
    it(`propagates application error ${status} without clearing auth`, () => {
      let actual = 0;
      client.get(`${environment.apiUrl}/products`).subscribe({ error: (error: HttpErrorResponse) => actual = error.status });
      http.expectOne(`${environment.apiUrl}/products`).flush({}, { status, statusText: 'Error' });
      expect(actual).toBe(status);
      expect(JSON.parse(localStorage.getItem('auth_token')!)).toBe('account-a-session');
    });
  }
  it('propagates a network error without clearing auth', () => {
    let status = -1;
    client.get(`${environment.apiUrl}/products`).subscribe({ error: (error: HttpErrorResponse) => status = error.status });
    http.expectOne(`${environment.apiUrl}/products`).error(new ProgressEvent('error'));
    expect(status).toBe(0); expect(localStorage.getItem('auth_token')).not.toBeNull();
  });
  it('does not send credentials to a URL sharing only the API prefix', () => {
    const url = `${environment.apiUrl}-untrusted/collect`;
    client.get(url).subscribe();
    const request = http.expectOne(url);
    expect(request.request.headers.has('Authorization')).toBe(false); request.flush({});
  });
  for (const route of ['login', 'change-password', 'change-initial-password']) {
    it(`propagates a 401 from ${route}`, () => {
      let status = 0;
      client.post(`${environment.apiUrl}/auth/${route}`, {}).subscribe({ error: (error: HttpErrorResponse) => status = error.status });
      http.expectOne(`${environment.apiUrl}/auth/${route}`).flush({}, { status: 401, statusText: 'Unauthorized' });
      expect(status).toBe(401); expect(localStorage.getItem('auth_token')).not.toBeNull();
    });
  }
});
