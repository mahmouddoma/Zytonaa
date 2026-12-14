import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, defer, firstValueFrom, from, finalize, map, shareReplay } from 'rxjs';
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
  private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';
  private readonly USER_KEY = 'auth_user';
  private readonly ROLE_KEY = 'auth_role';
  private readonly PERMISSIONS_KEY = 'auth_permissions';
  private readonly REQUIRES_PASSWORD_CHANGE_KEY = 'requires_password_change';
  private refreshInFlight?: Observable<OtpAuthResponse>;
  private sessionEpoch = 0;
  private readonly onStorage = (event: StorageEvent) => {
    if (event.key === this.AUTH_KEY || event.key === null) {
      if (!this.checkAuth()) this.sessionEpoch++;
      this.isAuthenticatedSubject.next(this.checkAuth());
      if (!this.checkAuth()) this.router.navigate(['/admin/login']);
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
    if (typeof window !== 'undefined') window.addEventListener('storage', this.onStorage);
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') window.removeEventListener('storage', this.onStorage);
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
    return this.http.post<{ requiresPasswordChange: boolean; accessToken: string; user?: AuthUser; expiresInSeconds?: number }>(
      `${environment.apiUrl}/auth/login`, { username: username.trim(), password }, { withCredentials: true }
    ).pipe(map(response => {
      if (!response.requiresPasswordChange && response.user) this.storeAuthResponse(response as OtpAuthResponse);
      return response;
    }));
  }

  changeInitialPassword(token: string, currentPassword: string, newPassword: string): Observable<OtpAuthResponse> {
    return this.http.post<OtpAuthResponse>(`${environment.apiUrl}/auth/change-initial-password`, { currentPassword, newPassword }, {
      withCredentials: true, headers: { Authorization: `Bearer ${token}` }
    }).pipe(map(response => this.storeAuthResponse(response)));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<OtpAuthResponse> {
    return this.http.post<OtpAuthResponse>(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword }, {
      withCredentials: true,
    }).pipe(map(response => this.storeAuthResponse(response)));
  }

  verifyOtp(email: string, code: string): Observable<OtpAuthResponse> {
    return this.http
      .post<OtpAuthResponse>(`${environment.apiUrl}/auth/verify-otp`, {
        email: email.trim().toLowerCase(),
        code: code.trim(),
      }, { withCredentials: true })
      .pipe(map((response) => this.storeAuthResponse(response)));
  }

  refreshToken(failedAccessToken?: string): Observable<OtpAuthResponse> {
    if (this.refreshInFlight) return this.refreshInFlight;
    const epoch = this.sessionEpoch;
    const originalToken = failedAccessToken ?? this.getToken();
    const publish = (response: OtpAuthResponse): OtpAuthResponse => {
      if (epoch !== this.sessionEpoch || (originalToken && !this.getToken())) throw new Error('Session ended.');
      return this.storeAuthResponse(response);
    };
    const request = () => this.http
      .post<OtpAuthResponse>(`${environment.apiUrl}/auth/refresh-token`, {}, {
        withCredentials: true,
        headers: { 'X-Zytonaa-Request': '1' },
      });
    this.refreshInFlight = defer(() => {
      if (typeof navigator === 'undefined' || !navigator.locks) return request().pipe(map(publish));
      return from(navigator.locks.request('zytonaa-auth-refresh', async () => {
        const token = this.getToken();
        const user = this.getStoredUser();
        if (!token && originalToken) throw new Error('Session ended.');
        if (token && token !== originalToken && user) return publish({ accessToken: token, user, expiresInSeconds: 0 });
        // Waiting tabs must observe the published result before ownership is released.
        return publish(await firstValueFrom(request()));
      }));
    })
      .pipe(
        finalize(() => { this.refreshInFlight = undefined; }),
        shareReplay({ bufferSize: 1, refCount: false })
      );
    return this.refreshInFlight;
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
    this.clearAuthState(true);
    this.http
      .post(`${environment.apiUrl}/auth/logout`, {}, { withCredentials: true, headers: { 'X-Zytonaa-Request': '1' } })
      .subscribe({
        complete: () => this.performLogoutCleanup(),
        error: () => this.performLogoutCleanup(),
      });
  }

  private storeAuthResponse(response: OtpAuthResponse): OtpAuthResponse {
    this.storageService.setItem(this.AUTH_KEY, response.accessToken);
    this.storageService.removeItem(this.REFRESH_TOKEN_KEY);
    this.storeUser(response.user);
    this.storageService.removeItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    this.isAuthenticatedSubject.next(true);
    return response;
  }

  private storeUser(user: AuthUser): void {
    this.storageService.setItem(this.USER_KEY, user);
    this.storageService.setItem(this.ROLE_KEY, user.roleName);
    this.storageService.setItem(this.PERMISSIONS_KEY, user.permissions);
  }

  clearAuthState(navigate = false): void {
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

  private performLogoutCleanup(): void {
    this.clearAuthState(true);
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
