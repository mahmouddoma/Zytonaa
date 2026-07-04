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
  private readonly localPdfAssetMap: Record<string, string> = {
    omegak: 'assets/PDF/أوميجا ك 1 لتر.pdf',
    omegakpdf: 'assets/PDF/أوميجا ك 1 لتر.pdf',
    'omega k': 'assets/PDF/أوميجا ك 1 لتر.pdf',
    truepk: 'assets/PDF/ترو بي كي.pdf',
    truepkpdf: 'assets/PDF/ترو بي كي.pdf',
    'true p k': 'assets/PDF/ترو بي كي.pdf',
    'true p-k': 'assets/PDF/ترو بي كي.pdf',
    zaytocal: 'assets/PDF/زيتو كال 1 لتر.pdf',
    zaytocalpdf: 'assets/PDF/زيتو كال 1 لتر.pdf',
    'zayto cal': 'assets/PDF/زيتو كال 1 لتر.pdf',
    vitamax: 'assets/PDF/فيتا ماكس.pdf',
    vitamaxpdf: 'assets/PDF/فيتا ماكس.pdf',
    'vita max': 'assets/PDF/فيتا ماكس.pdf',
    zaytozinc: 'assets/PDF/زيتو زنك.pdf',
    'zayto zinc': 'assets/PDF/زيتو زنك.pdf',
    zaytofos: 'assets/PDF/زيتو فوس 1 لتر.pdf',
    'zayto fos': 'assets/PDF/زيتو فوس 1 لتر.pdf',
    zaytoferro: 'assets/PDF/زيتو حديد.pdf',
    'zayto ferro': 'assets/PDF/زيتو حديد.pdf',
    zaytopotas: 'assets/PDF/زيتو بوتاس 1 لتر.pdf',
    'zayto potas': 'assets/PDF/زيتو بوتاس 1 لتر.pdf',
    whiteroots: 'assets/PDF/وايت روتس 1 لتر.pdf',
    'white roots': 'assets/PDF/وايت روتس 1 لتر.pdf',
  };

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

  getPdfDetails(id: string): Observable<PdfFile> {
    return this.http
      .get<any>(`${environment.apiUrl}/pdfs/${id}`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((item) => this.normalizePdf(item)));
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
    const name = item.name ?? item.Name ?? item.nameAr ?? item.NameAr ?? '';
    const rawPath = item.path ?? item.url ?? item.fileUrl ?? item.FileUrl ?? '';
    const normalizedPath = this.resolvePdfPath(name, rawPath);

    return {
      id: item.id ?? item.pdfId,
      name,
      path: normalizedPath,
      uploadDate: item.uploadDate ?? item.uploadedAtUtc ?? new Date(),
      nameAr: item.nameAr ?? item.NameAr,
      nameEn: item.nameEn ?? item.NameEn,
      fileUrl: normalizedPath,
      originalFileName: item.originalFileName ?? item.OriginalFileName,
      mimeType: item.mimeType ?? item.MimeType,
      sizeBytes: item.sizeBytes ?? item.SizeBytes,
      displayOrder: item.displayOrder ?? item.DisplayOrder,
      isActive: item.isActive ?? item.IsActive ?? true,
      uploadedAtUtc: item.uploadedAtUtc ?? item.UploadedAtUtc,
    };
  }

  private resolvePdfPath(name: string, path: string): string {
    const trimmedPath = path?.trim() ?? '';
    const isLegacyAssetPath = /^\/?assets\/pdf\//i.test(trimmedPath);
    const assetPath =
      this.resolveLocalPdfAsset(trimmedPath) ||
      (!trimmedPath || isLegacyAssetPath ? this.resolveLocalPdfAsset(name) : '');

    return toBackendAssetUrl(assetPath || trimmedPath);
  }

  private resolveLocalPdfAsset(value?: string | null): string {
    const key = this.normalizeLookupKey(value);
    return key ? this.localPdfAssetMap[key] ?? '' : '';
  }

  private normalizeLookupKey(value?: string | null): string {
    if (!value) return '';

    const fileName = value
      .trim()
      .split(/[\\/]/)
      .pop()
      ?.replace(/\.pdf$/i, '') ?? '';

    return fileName
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }
}
