import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from './auth.service';

describe('AuthService session refresh', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { http.verify(); localStorage.clear(); });

  it('shares simultaneous refreshes and keeps the refresh token out of storage', () => {
    let responses = 0;
    service.refreshToken().subscribe(() => responses++);
    service.refreshToken().subscribe(() => responses++);
    const request = http.expectOne(`${environment.apiUrl}/auth/refresh-token`);
    expect(request.request.withCredentials).toBeTrue();
    expect(request.request.headers.get('X-Zytonaa-Request')).toBe('1');
    request.flush({ accessToken: 'access', expiresInSeconds: 900, user: { id: '1', email: 'test@example.com', displayName: 'Test', roleName: 'Admin', permissions: [] } });
    expect(responses).toBe(2);
    expect(localStorage.getItem('auth_refresh_token')).toBeNull();
  });
});
