import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  PagedResult,
  TranslationDto,
  TranslationRequest,
} from '../../models/admin/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminTranslationsService {
  private readonly apiUrl = `${environment.apiUrl}/admin/translations`;

  constructor(private http: HttpClient) {}

  getTranslations(
    page = 1,
    pageSize = 100,
    section = ''
  ): Observable<PagedResult<TranslationDto>> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    if (section.trim()) {
      params = params.set('section', section.trim());
    }

    return this.http.get<PagedResult<TranslationDto>>(this.apiUrl, {
      params,
    });
  }

  createTranslation(payload: TranslationRequest): Observable<TranslationDto> {
    return this.http.post<TranslationDto>(this.apiUrl, payload);
  }

  updateTranslation(
    id: string,
    payload: TranslationRequest
  ): Observable<TranslationDto> {
    return this.http.put<TranslationDto>(`${this.apiUrl}/${id}`, payload);
  }

  deleteTranslation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
