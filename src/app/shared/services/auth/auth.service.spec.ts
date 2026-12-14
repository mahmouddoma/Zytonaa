import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

describe('AuthService session refresh', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideRouter([])] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { http.verify(); localStorage.clear(); });

  it('shares simultaneous refreshes and keeps the refresh token out of storage', () => {
    let responses = 0;
    service.refreshToken().subscribe(() => responses++);
    service.refreshToken().subscribe(() => responses++);
    const request = http.expectOne(`${environment.apiUrl}/auth/refresh-token`);
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.headers.get('X-Zytonaa-Request')).toBe('1');
    request.flush({ accessToken: 'access', expiresInSeconds: 900, user: { id: '1', email: 'test@example.com', displayName: 'Test', roleName: 'Admin', permissions: [] } });
    expect(responses).toBe(2);
    expect(localStorage.getItem('auth_refresh_token')).toBeNull();
  });

  it('replaces the access token after changing the password using the cookie session', () => {
    service.changePassword('current-test-password', 'replacement-test-password').subscribe();
    const request = http.expectOne(`${environment.apiUrl}/auth/change-password`);
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.body).toEqual({ currentPassword: 'current-test-password', newPassword: 'replacement-test-password' });
    request.flush({ accessToken: 'replacement-access', expiresInSeconds: 900, user: { id: '1', email: 'test@example.com', displayName: 'Test', roleName: 'Admin', permissions: [] } });
    expect(service.getToken()).toBe('replacement-access');
    expect(localStorage.getItem('auth_refresh_token')).toBeNull();
  });

  it('does not restore authentication when refresh finishes after logout', () => {
    let failed = false;
    service.refreshToken().subscribe({ error: () => { failed = true; } });
    const refresh = http.expectOne(`${environment.apiUrl}/auth/refresh-token`);
    service.logout();
    http.expectOne(`${environment.apiUrl}/auth/logout`).flush(null);
    refresh.flush({ accessToken: 'stale', expiresInSeconds: 900, user: { id: '1', email: 'test@example.invalid', displayName: 'Test', roleName: 'Admin', permissions: [] } });
    expect(failed).toBe(true);
    expect(service.getToken()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('observes logout from another tab', () => {
    let authenticated = true;
    service.isAuthenticated$.subscribe(value => { authenticated = value; });
    localStorage.removeItem('auth_token');
    window.dispatchEvent(new StorageEvent('storage', { key: 'auth_token', newValue: null }));
    expect(authenticated).toBe(false);
  });

  it('publishes the rotated token before releasing the cross-tab refresh lock', async () => {
    localStorage.setItem('auth_token', JSON.stringify('old-session'));
    const descriptor = Object.getOwnPropertyDescriptor(navigator, 'locks');
    let tokenAtRelease: string | null = null;
    Object.defineProperty(navigator, 'locks', { configurable: true, value: {
      request: async (_name: string, callback: () => Promise<unknown>) => {
        const result = await callback();
        tokenAtRelease = service.getToken();
        return result;
      },
    } });
    try {
      const completed = firstValueFrom(service.refreshToken());
      http.expectOne(`${environment.apiUrl}/auth/refresh-token`).flush({ accessToken: 'rotated-session', expiresInSeconds: 900, user: { id: '1', email: 'test@example.invalid', displayName: 'Test', roleName: 'Admin', permissions: [] } });
      await completed;
      expect(tokenAtRelease).toBe('rotated-session');
    } finally {
      if (descriptor) Object.defineProperty(navigator, 'locks', descriptor);
      else delete (navigator as unknown as Record<string, unknown>)['locks'];
    }
  });
});
