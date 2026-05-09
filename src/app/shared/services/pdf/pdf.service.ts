import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PdfFile } from '../../models/admin/admin.models';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  private readonly STORAGE_KEY = 'zytonaa_pdfs';
  private http = inject(HttpClient);

  getPdfs(): Observable<PdfFile[]> {
    return of(this.readPdfs());
  }

  createPdf(formData: FormData): Observable<any> {
    return from(
      this.pdfFromFormData(formData).then((pdf) => {
        const pdfs = this.readPdfs();
        pdf.id = this.nextId();
        pdf.uploadDate = new Date();
        pdfs.push(pdf);
        this.savePdfs(pdfs);
        return pdf;
      })
    );
  }

  getPdfById(id: any): Observable<any> {
    return of(this.readPdfs().find((pdf) => pdf.id == id));
  }

  updatePdf(id: any, formData: FormData): Observable<any> {
    return from(
      this.pdfFromFormData(formData, this.readPdfs().find((pdf) => pdf.id == id)).then(
        (pdf) => {
          const pdfs = this.readPdfs();
          const index = pdfs.findIndex((item) => item.id == id);
          if (index !== -1) {
            pdfs[index] = { ...pdf, id };
            this.savePdfs(pdfs);
            return pdfs[index];
          }
          throw new Error('PDF not found');
        }
      )
    );
  }

  deletePdf(id: any): Observable<any> {
    const pdfs = this.readPdfs().filter((pdf) => pdf.id != id);
    this.savePdfs(pdfs);
    return of({ success: true });
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  private readPdfs(): PdfFile[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.defaultPdfs();
    }

    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored).map((item: any) => this.normalizePdf(item));
      } catch {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    }

    const defaults = this.defaultPdfs();
    this.savePdfs(defaults);
    return defaults;
  }

  private savePdfs(pdfs: PdfFile[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(pdfs));
    }
  }

  private normalizePdf(item: any): PdfFile {
    return {
      id: item.id ?? item.pdfId ?? this.nextId(),
      name: item.name ?? item.Name ?? '',
      path: item.path ?? item.url ?? item.fileUrl ?? item.FileUrl ?? '',
      uploadDate: item.uploadDate ?? new Date(),
    };
  }

  private async pdfFromFormData(
    formData: FormData,
    current?: PdfFile
  ): Promise<PdfFile> {
    const file = formData.get('File');
    return {
      id: current?.id,
      name: String(formData.get('Name') ?? current?.name ?? ''),
      path:
        file instanceof File && file.size > 0
          ? await this.fileToDataUrl(file)
          : current?.path ?? '',
      uploadDate: current?.uploadDate ?? new Date(),
    };
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private nextId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  private defaultPdfs(): PdfFile[] {
    return [
      { id: 'pdf-1', name: 'Omega K', path: 'assets/PDF/أوميجا ك 1 لتر.pdf' },
      { id: 'pdf-2', name: 'True P-K', path: 'assets/PDF/ترو بي كي.pdf' },
      { id: 'pdf-3', name: 'Zayto Cal', path: 'assets/PDF/زيتو كال 1 لتر.pdf' },
      { id: 'pdf-4', name: 'Vita Max', path: 'assets/PDF/فيتا ماكس.pdf' },
    ];
  }
}
