import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  PagedResult,
  PdfAdminDto,
  PdfFile,
} from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';
import { LanguageService } from '../language/language.service';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  private http = inject(HttpClient);
  private languageService = inject(LanguageService);

  getPdfs(): Observable<PdfFile[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/pdfs`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((items) => items.map((item) => this.normalizePdf(item))));
  }

  getPdfsPage(page = 1, pageSize = 12): Observable<PagedResult<PdfFile>> {
    return this.http
      .get<PagedResult<any>>(`${environment.apiUrl}/pdfs`, {
        params: {
          lang: this.languageService.language,
          paged: true,
          page,
          pageSize,
        },
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizePdf(item)),
        })),
      );
  }

  getAdminPdfs(
    page = 1,
    pageSize = 200,
    search = '',
  ): Observable<PagedResult<PdfFile>> {
    const params: Record<string, string | number> = { page, pageSize };
    if (search.trim()) params['search'] = search.trim();

    return this.http
      .get<PagedResult<PdfAdminDto>>(`${environment.apiUrl}/admin/pdfs`, {
        params,
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizePdf(item)),
        })),
      );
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
      path: toBackendAssetUrl(
        item.path ?? item.url ?? item.fileUrl ?? item.FileUrl ?? '',
      ),
      uploadDate: item.uploadDate ?? item.uploadedAtUtc ?? new Date(),
      nameAr: item.nameAr ?? item.NameAr,
      nameEn: item.nameEn ?? item.NameEn,
      fileUrl: toBackendAssetUrl(
        item.fileUrl ?? item.FileUrl ?? item.path ?? '',
      ),
      originalFileName: item.originalFileName ?? item.OriginalFileName,
      mimeType: item.mimeType ?? item.MimeType,
      sizeBytes: item.sizeBytes ?? item.SizeBytes,
      displayOrder: item.displayOrder ?? item.DisplayOrder,
      isActive: item.isActive ?? item.IsActive ?? true,
      uploadedAtUtc: item.uploadedAtUtc ?? item.UploadedAtUtc,
    };
  }
}
