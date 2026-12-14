import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AdminUserManagementDto,
  AdminUserUpsertRequest,
} from '../../models/admin/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly apiUrl = `${environment.apiUrl}/admin/users`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<AdminUserManagementDto[]> {
    return this.http.get<AdminUserManagementDto[]>(this.apiUrl);
  }

  createUser(payload: AdminUserUpsertRequest): Observable<AdminUserManagementDto> {
    return this.http.post<AdminUserManagementDto>(this.apiUrl, payload);
  }

  updateUser(
    id: string,
    payload: AdminUserUpsertRequest,
    version: string
  ): Observable<AdminUserManagementDto> {
    return this.http.put<AdminUserManagementDto>(`${this.apiUrl}/${id}`, payload, { headers: { "X-Account-Version": version } });
  }

  deleteUser(id: string, version: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: { "X-Account-Version": version } });
  }
}
