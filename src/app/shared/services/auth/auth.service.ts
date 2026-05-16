import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { StorageService } from '../storage/storage.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { environment } from '../../../../environments/environment';
import {
  ChangeInitialPasswordRequest,
  ChangeInitialPasswordResponse,
  LoginRequest,
  LoginResponse,
  OtpAuthResponse,
  RequestOtpResponse,
} from '../../models/auth/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly AUTH_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';
  private readonly USER_KEY = 'auth_user';
  private readonly ROLE_KEY = 'auth_role';
  private readonly PERMISSIONS_KEY = 'auth_permissions';
  private readonly REQUIRES_PASSWORD_CHANGE_KEY = 'requires_password_change';

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private storageService: StorageService,
    private http: HttpClient,
    private router: Router
  ) {
    this.isAuthenticatedSubject.next(this.checkAuth());
  }

  private checkAuth(): boolean {
    if (typeof window !== 'undefined' && window.localStorage) {
      return !!this.storageService.getItem(this.AUTH_KEY);
    }
    return false;
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/Auth/Login`, data);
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

  verifyOtp(email: string, code: string): Observable<OtpAuthResponse> {
    return this.http
      .post<OtpAuthResponse>(`${environment.apiUrl}/auth/verify-otp`, {
        email: email.trim().toLowerCase(),
        code: code.trim(),
      })
      .pipe(map((response) => this.storeAuthResponse(response)));
  }

  refreshToken(): Observable<OtpAuthResponse> {
    const refreshToken = this.storageService.getItem(this.REFRESH_TOKEN_KEY);
    return this.http
      .post<OtpAuthResponse>(`${environment.apiUrl}/auth/refresh-token`, {
        refreshToken,
      })
      .pipe(map((response) => this.storeAuthResponse(response)));
  }

  getCurrentUser(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/auth/me`);
  }

  changePassword(data: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/Auth/change-password`, data);
  }

  changeInitialPassword(
    data: ChangeInitialPasswordRequest
  ): Observable<ChangeInitialPasswordResponse> {
    return this.http
      .post<ChangeInitialPasswordResponse>(
        `${environment.apiUrl}/Auth/change-initial-password`,
        data
      )
      .pipe(
        map((response) => {
          this.storageService.removeItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
          return response;
        })
      );
  }

  logout(): void {
    const refreshToken = this.storageService.getItem(this.REFRESH_TOKEN_KEY);
    if (refreshToken) {
      this.http
        .post(`${environment.apiUrl}/auth/logout`, { refreshToken })
        .subscribe({
          complete: () => this.performLogoutCleanup(),
          error: () => this.performLogoutCleanup(),
        });
    } else {
      this.performLogoutCleanup();
    }
  }

  private storeAuthResponse(response: OtpAuthResponse): OtpAuthResponse {
    this.storageService.setItem(this.AUTH_KEY, response.accessToken);
    this.storageService.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);
    this.storageService.setItem(this.USER_KEY, JSON.stringify(response.user));
    this.storageService.setItem(this.ROLE_KEY, response.user.roleName);
    this.storageService.setItem(
      this.PERMISSIONS_KEY,
      JSON.stringify(response.user.permissions)
    );
    this.storageService.removeItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    this.isAuthenticatedSubject.next(true);
    return response;
  }

  private performLogoutCleanup(): void {
    this.storageService.removeItem(this.AUTH_KEY);
    this.storageService.removeItem(this.REFRESH_TOKEN_KEY);
    this.storageService.removeItem(this.USER_KEY);
    this.storageService.removeItem(this.ROLE_KEY);
    this.storageService.removeItem(this.PERMISSIONS_KEY);
    this.storageService.removeItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/admin/login']);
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
    const permissions = this.storageService.getItem<string>(
      this.PERMISSIONS_KEY
    );
    if (!permissions) return [];
    try {
      return JSON.parse(permissions);
    } catch {
      return [];
    }
  }

  requiresPasswordChange(): boolean {
    const flag = this.storageService.getItem(this.REQUIRES_PASSWORD_CHANGE_KEY);
    return flag === 'true';
  }
}
