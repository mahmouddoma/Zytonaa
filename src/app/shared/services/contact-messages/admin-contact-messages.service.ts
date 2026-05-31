import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ContactMessageDto,
  ContactMessageStatus,
  PagedResult,
} from '../../models/admin/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminContactMessagesService {
  private readonly apiUrl = `${environment.apiUrl}/admin/contact-messages`;

  constructor(private http: HttpClient) {}

  getMessages(
    page = 1,
    pageSize = 50,
    status?: ContactMessageStatus | ''
  ): Observable<PagedResult<ContactMessageDto>> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<PagedResult<ContactMessageDto>>(this.apiUrl, {
      params,
    });
  }

  setStatus(
    id: string,
    status: ContactMessageStatus
  ): Observable<ContactMessageDto> {
    return this.http.put<ContactMessageDto>(`${this.apiUrl}/${id}/status`, {
      status,
    });
  }

  deleteMessage(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
