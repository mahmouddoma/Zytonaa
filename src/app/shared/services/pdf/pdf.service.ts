import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PdfFile } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  private http = inject(HttpClient);

  getPdfs(): Observable<PdfFile[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/pdfs`, { params: { lang: 'ar' } })
      .pipe(map((items) => items.map((item) => this.normalizePdf(item))));
  }

  createPdf(formData: FormData): Observable<PdfFile> {
    return this.http
      .post<any>(`${environment.apiUrl}/admin/pdfs`, formData)
      .pipe(map((item) => this.normalizePdf(item)));
  }

  getPdfById(id: any): Observable<PdfFile> {
    return this.http
      .get<any>(`${environment.apiUrl}/admin/pdfs/${id}`)
      .pipe(map((item) => this.normalizePdf(item)));
  }

  updatePdf(id: any, formData: FormData): Observable<PdfFile> {
    return this.http
      .put<any>(`${environment.apiUrl}/admin/pdfs/${id}`, formData)
      .pipe(map((item) => this.normalizePdf(item)));
  }

  deletePdf(id: any): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/pdfs/${id}`);
  }

  private normalizePdf(item: any): PdfFile {
    return {
      id: item.id ?? item.pdfId,
      name: item.name ?? item.Name ?? item.nameAr ?? item.NameAr ?? '',
      path: toBackendAssetUrl(item.path ?? item.url ?? item.fileUrl ?? item.FileUrl ?? ''),
      uploadDate: item.uploadDate ?? item.uploadedAtUtc ?? new Date(),
    };
  }
}
