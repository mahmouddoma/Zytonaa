import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, takeUntil } from 'rxjs';
import { PdfFile } from '../../shared/models/admin/admin.models';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { isAllowedPdfResourceUrl } from '../../shared/utils/api-url';

@Component({
  selector: 'app-about-component',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './about-component.component.html',
  styleUrl: './about-component.component.css',
})
export class AboutComponentComponent implements OnInit, OnDestroy {
  currentPdfUrl: SafeResourceUrl | null = null;
  currentPdfPath: string = '';
  pdfFiles: PdfFile[] = [];

  // Images for thumbnails
  productImages = [
    'assets/images/OmegaK.png',
    'assets/images/truep-k.png',
    'assets/images/zyto-botas.png',
    'assets/images/zayto-ferro.png',
    'assets/images/zayto-zinc.png',
    'assets/images/zayto-fos.png',
    'assets/images/zayto-cal.png',
    'assets/images/vita-max.png',
    'assets/images/white-roots.png',
  ];

  products: any[] = [];
  private readonly destroy$ = new Subject<void>();

  constructor(
    private sanitizer: DomSanitizer,
    private pdfService: PdfService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadPdfs());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPdfs(): void {
    this.pdfService
      .getPdfs()
      .pipe(takeUntil(this.destroy$))
      .subscribe((pdfs) => {
        this.pdfFiles = pdfs;
        this.products = pdfs.map((pdf, i) => ({
          id: i + 1,
          name: pdf.name,
          pdfPath: pdf.path,
          image: this.productImages[i % this.productImages.length],
        }));
      });
  }

  openPdf(path: string) {
    if (!isAllowedPdfResourceUrl(path)) {
      this.currentPdfPath = '';
      this.currentPdfUrl = null;
      return;
    }

    this.currentPdfPath = path;
    this.currentPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(path);
  }
}
