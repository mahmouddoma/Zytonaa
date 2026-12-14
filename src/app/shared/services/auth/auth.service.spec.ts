import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

describe('AuthService coordination', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let descriptor: PropertyDescriptor | undefined;
  let lockNames: string[];
  beforeEach(() => {
    localStorage.clear(); lockNames = [];
    descriptor = Object.getOwnPropertyDescriptor(navigator, 'locks');
    Object.defineProperty(navigator, 'locks', { configurable: true, value: {
      request: (name: string, callback: () => Promise<unknown>) => { lockNames.push(name); return callback(); },
    } });
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    service = TestBed.inject(AuthService); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify(); localStorage.clear();
    if (descriptor) Object.defineProperty(navigator, 'locks', descriptor);
    else delete (navigator as unknown as Record<string, unknown>)['locks'];
  });
  const response = { accessToken: 'session', expiresInSeconds: 900,
    user: { id: '1', email: 'test@example.invalid', displayName: 'Test', roleName: 'Admin', permissions: [] } };

  it('coordinates login and publishes the response before releasing the lock', async () => {
    let atRelease: string | null = null;
    Object.defineProperty(navigator, 'locks', { configurable: true, value: {
      request: async (name: string, callback: () => Promise<unknown>) => {
        lockNames.push(name); const result = await callback(); atRelease = service.getToken(); return result;
      },
    } });
    const done = firstValueFrom(service.login('admin', 'password'));
    http.expectOne(`${environment.apiUrl}/auth/login`).flush({ ...response, requiresPasswordChange: false });
    await done;
    expect(atRelease).toBe('session'); expect(lockNames).toEqual(['zytonaa-auth-operations']);
  });
  it('uses the same lock for both password changes and logout', async () => {
    const initial = firstValueFrom(service.changeInitialPassword('setup', 'old', 'new'));
    http.expectOne(`${environment.apiUrl}/auth/change-initial-password`).flush(response); await initial;
    const change = firstValueFrom(service.changePassword('old', 'new'));
    http.expectOne(`${environment.apiUrl}/auth/change-password`).flush(response); await change;
    service.logout(); http.expectOne(`${environment.apiUrl}/auth/logout`).flush(null);
    expect(lockNames).toEqual(['zytonaa-auth-operations', 'zytonaa-auth-operations', 'zytonaa-auth-operations']);
  });
  it('keeps a queued logout behind an in-flight login in a cooperative lock', async () => {
    let tail: Promise<unknown> = Promise.resolve();
    Object.defineProperty(navigator, 'locks', { configurable: true, value: {
      request: (_name: string, callback: () => Promise<unknown>) => {
        const next = tail.catch(() => undefined).then(callback);
        tail = next; return next;
      },
    } });
    const login = firstValueFrom(service.login('admin', 'password'));
    service.logout();
    await Promise.resolve(); await Promise.resolve();
    const loginRequest = http.expectOne(`${environment.apiUrl}/auth/login`);
    http.expectNone(`${environment.apiUrl}/auth/logout`);
    loginRequest.flush({ ...response, requiresPasswordChange: false });
    await login;
    await Promise.resolve(); await Promise.resolve();
    http.expectOne(`${environment.apiUrl}/auth/logout`).flush(null);
    expect(service.getToken()).toBeNull();
  });
  it('rejects refresh even when a cookie might belong to another session', () => {
    let failures = 0;
    service.refreshToken('old').subscribe({ error: () => failures++ });
    service.refreshToken('old').subscribe({ error: () => failures++ });
    http.expectNone(`${environment.apiUrl}/auth/refresh-token`);
    expect(failures).toBe(2);
  });
  for (const failure of [false, true]) {
    it(`does not clear a newer local login when a delayed logout ${failure ? 'fails ambiguously' : 'completes'}`, async () => {
      localStorage.setItem('auth_token', JSON.stringify('old'));
      service.logout();
      const logout = http.expectOne(`${environment.apiUrl}/auth/logout`);
      expect(service.getToken()).toBeNull();
      localStorage.setItem('auth_token', JSON.stringify('new-login'));
      if (failure) logout.error(new ProgressEvent('error')); else logout.flush(null);
      await Promise.resolve(); await Promise.resolve();
      expect(service.getToken()).toBe('new-login');
    });
  }
  it('fails closed without Web Locks and sends no auth request', async () => {
    Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined });
    let failed = false;
    await firstValueFrom(service.login('admin', 'password')).catch(() => failed = true);
    service.logout();
    http.expectNone(`${environment.apiUrl}/auth/login`); http.expectNone(`${environment.apiUrl}/auth/logout`);
    expect(failed).toBe(true);
  });
});
