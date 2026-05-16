import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface AdminDashboardUser {
  id: string;
  email: string;
  displayName: string;
  roleName: string;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
  lastLoginAtUtc?: string | null;
}

export interface AdminUserPayload {
  email: string;
  displayName: string;
  isActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly apiUrl = `${environment.apiUrl}/admin/users`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<AdminDashboardUser[]> {
    return this.http.get<AdminDashboardUser[]>(this.apiUrl);
  }

  createUser(payload: AdminUserPayload): Observable<AdminDashboardUser> {
    return this.http.post<AdminDashboardUser>(this.apiUrl, payload);
  }

  updateUser(id: string, payload: AdminUserPayload): Observable<AdminDashboardUser> {
    return this.http.put<AdminDashboardUser>(`${this.apiUrl}/${id}`, payload);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
