import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, defer, firstValueFrom, from, map, throwError } from 'rxjs';
import { StorageService } from '../storage/storage.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { environment } from '../../../../environments/environment';
import {
  AuthUser,
  OtpAuthResponse,
  RequestOtpResponse,
} from '../../models/auth/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService implements OnDestroy {
  private readonly AUTH_KEY = 'auth_token';
  private readonly LOGOUT_EVENT_KEY = 'auth_logout_event';
  private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';
  private readonly USER_KEY = 'auth_user';
  private readonly ROLE_KEY = 'auth_role';
  private readonly PERMISSIONS_KEY = 'auth_permissions';
  private readonly REQUIRES_PASSWORD_CHANGE_KEY = 'requires_password_change';
  private sessionEpoch = 0;
  sessionExpired = false;
  private expiryTimer?: ReturnType<typeof setTimeout>;
  private readonly onStorage = (event: StorageEvent) => {
    if (event.key === this.LOGOUT_EVENT_KEY && !this.checkAuth()) {
      this.sessionExpired = false;
      this.router.navigate(['/admin/login']);
      return;
    }
    if (event.key === this.AUTH_KEY || event.key === null) {
      if (!this.checkAuth()) this.sessionEpoch++;
      this.isAuthenticatedSubject.next(this.checkAuth());
      this.sessionExpired = !this.checkAuth();
      this.scheduleExpiry();
    }
  };

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private storageService: StorageService,
    private http: HttpClient,
    private router: Router
  ) {
    this.isAuthenticatedSubject.next(this.checkAuth());
    this.scheduleExpiry();
    if (typeof window !== 'undefined') window.addEventListener('storage', this.onStorage);
  }

  ngOnDestroy(): void {
    if (this.expiryTimer) clearTimeout(this.expiryTimer);
    if (typeof window !== 'undefined') window.removeEventListener('storage', this.onStorage);
  }

  private scheduleExpiry(): void {
    if (this.expiryTimer) clearTimeout(this.expiryTimer);
    const token = this.getToken();
    if (!token || typeof window === 'undefined') return;
    try {
      const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const expiry = JSON.parse(atob(part)).exp;
      if (typeof expiry !== 'number' || !Number.isFinite(expiry)) return;
      const remaining = expiry * 1000 - Date.now();
      if (remaining <= 0) { this.expireSession(token); return; }
      this.expiryTimer = setTimeout(() => this.scheduleExpiry(), Math.min(remaining, 2147483647));
    } catch { /* The server remains authoritative for malformed or opaque tokens. */ }
  }

  private checkAuth(): boolean {
    if (typeof window !== 'undefined' && window.localStorage) {
      return !!this.storageService.getItem(this.AUTH_KEY);
    }
    return false;
  }

  requestOtp(email: string): Observable<RequestOtpResponse> {
    return this.http
      .post<RequestOtpResponse>(`${environment.apiUrl}/auth/request-otp`, {
        email: email.trim().toLowerCase(),
      })
      .pipe(
        map((response) => ({
          ...response,
          expiresAt: Date.now() + response.expiresInSeconds * 1000,
        }))
      );
  }

  login(username: string, password: string): Observable<{ requiresPasswordChange: boolean; accessToken: string; user?: AuthUser; expiresInSeconds?: number }> {
    return this.withAuthLock(() => this.http.post<{ requiresPasswordChange: boolean; accessToken: string; user?: AuthUser; expiresInSeconds?: number }>(
      `${environment.apiUrl}/auth/login`, { username: username.trim(), password }, { withCredentials: true }
    ).pipe(map(response => {
      if (!response.requiresPasswordChange && response.user) this.storeAuthResponse(response as OtpAuthResponse);
      return response;
    })));
  }

  changeInitialPassword(token: string, currentPassword: string, newPassword: string): Observable<OtpAuthResponse> {
    return this.withAuthLock(() => this.http.post<OtpAuthResponse>(`${environment.apiUrl}/auth/change-initial-password`, { currentPassword, newPassword }, {
      withCredentials: true, headers: { Authorization: `Bearer ${token}` }
    }).pipe(map(response => this.storeAuthResponse(response))));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<OtpAuthResponse> {
    return this.withAuthLock(() => this.http.post<OtpAuthResponse>(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword }, {
      withCredentials: true,
    }).pipe(map(response => this.storeAuthResponse(response))));
  }

  requestPasswordRecovery(email: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/request-password-recovery`, { email: email.trim().toLowerCase() });
  }

  recoverPassword(email: string, code: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/recover-password`, { email: email.trim().toLowerCase(), code: code.trim(), newPassword });
  }

  verifyOtp(email: string, code: string): Observable<OtpAuthResponse> {
    return this.http
      .post<OtpAuthResponse>(`${environment.apiUrl}/auth/verify-otp`, {
        email: email.trim().toLowerCase(),
        code: code.trim(),
      }, { withCredentials: true })
      .pipe(map((response) => this.storeAuthResponse(response)));
  }

  refreshToken(_failedAccessToken?: string): Observable<OtpAuthResponse> {
    // A refresh cookie cannot be bound to the originating session by this API.
    return throwError(() => new Error('Automatic refresh is unavailable; sign in again.'));
  }

  private withAuthLock<T>(operation: () => Observable<T>): Observable<T> {
    return defer(() => {
      if (typeof navigator === 'undefined' || !navigator.locks) {
        return throwError(() => new Error('Authentication requires browser Web Locks.'));
      }
      return from(navigator.locks.request('zytonaa-auth-operations', () => firstValueFrom(operation())));
    });
  }

  getCurrentUser(): Observable<AuthUser> {
    return this.http.get<AuthUser>(`${environment.apiUrl}/auth/me`).pipe(
      map((user) => {
        this.storeUser(user);
        return user;
      })
    );
  }

  logout(): void {
    this.withAuthLock(() => {
      this.clearAuthState(true);
      if (typeof window !== 'undefined') localStorage.setItem(this.LOGOUT_EVENT_KEY, crypto.randomUUID());
      return this.http.post(`${environment.apiUrl}/auth/logout`, {}, {
        withCredentials: true, headers: { 'X-Zytonaa-Request': '1' },
      });
    }).subscribe({ error: () => { /* Server outcome is unknown; do not claim logout succeeded. */ } });
  }

  private storeAuthResponse(response: OtpAuthResponse): OtpAuthResponse {
    this.storageService.setItem(this.AUTH_KEY, response.accessToken);
    this.storageService.removeItem(this.REFRESH_TOKEN_KEY);
    this.storeUser(response.user);
    this.storageService.removeItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    this.sessionExpired = false;
    this.isAuthenticatedSubject.next(true);
    this.scheduleExpiry();
    return response;
  }

  private storeUser(user: AuthUser): void {
    this.storageService.setItem(this.USER_KEY, user);
    this.storageService.setItem(this.ROLE_KEY, user.roleName);
    this.storageService.setItem(this.PERMISSIONS_KEY, user.permissions);
  }

  expireSession(token: string): void {
    if (this.getToken() !== token) return;
    this.clearAuthState();
    this.sessionExpired = true;
  }

  clearAuthState(navigate = false): void {
    if (this.expiryTimer) clearTimeout(this.expiryTimer);
    this.sessionEpoch++;
    this.storageService.removeItem(this.AUTH_KEY);
    this.storageService.removeItem(this.REFRESH_TOKEN_KEY);
    this.storageService.removeItem(this.USER_KEY);
    this.storageService.removeItem(this.ROLE_KEY);
    this.storageService.removeItem(this.PERMISSIONS_KEY);
    this.storageService.removeItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    this.isAuthenticatedSubject.next(false);
    if (navigate) {
      this.router.navigate(['/admin/login']);
    }
  }

  isLoggedIn(): boolean {
    return this.checkAuth();
  }

  getToken(): string | null {
    return this.storageService.getItem(this.AUTH_KEY);
  }

  getRole(): string | null {
    return this.storageService.getItem(this.ROLE_KEY);
  }

  getPermissions(): string[] {
    const permissions = this.storageService.getItem<string[] | string>(
      this.PERMISSIONS_KEY
    );
    if (!permissions) return [];
    if (Array.isArray(permissions)) return permissions;
    try {
      return JSON.parse(permissions);
    } catch {
      return [];
    }
  }

  getStoredUser(): AuthUser | null {
    return this.storageService.getItem<AuthUser>(this.USER_KEY);
  }

  hasPermission(permission: string): boolean {
    return this.getPermissions().includes(permission);
  }

  requiresPasswordChange(): boolean {
    const flag = this.storageService.getItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    return flag === 'true';
  }
}
