import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuditLogDto, PagedResult } from '../../models/admin/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminAuditLogsService {
  private readonly apiUrl = `${environment.apiUrl}/admin/audit-logs`;

  constructor(private http: HttpClient) {}

  getLogs(
    page = 1,
    pageSize = 50,
    filters: { action?: string; entityName?: string; adminUserId?: string } = {}
  ): Observable<PagedResult<AuditLogDto>> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    if (filters.action) params = params.set('action', filters.action);
    if (filters.entityName) params = params.set('entityName', filters.entityName);
    if (filters.adminUserId) params = params.set('adminUserId', filters.adminUserId);

    return this.http.get<PagedResult<AuditLogDto>>(this.apiUrl, { params });
  }
}
