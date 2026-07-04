import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, takeUntil } from 'rxjs';
import { MainInfoPublicDto, PdfFile } from '../../shared/models/admin/admin.models';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { isAllowedPdfResourceUrl } from '../../shared/utils/api-url';
import { logError } from '../../shared/utils/logger';

interface BrochureItem {
  id?: string;
  name: string;
  pdfPath: string;
  image: string;
  sizeBytes?: number;
  uploadDate?: Date | string;
}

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
  currentPdfName: string = '';
  currentPdfError = false;
  currentPdfLoading = false;
  pdfFiles: PdfFile[] = [];
  info: MainInfoPublicDto | null = null;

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

  products: BrochureItem[] = [];
  private readonly destroy$ = new Subject<void>();

  constructor(
    private sanitizer: DomSanitizer,
    private pdfService: PdfService,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadPdfs();
        this.loadMainInfo();
      });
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
          id: pdf.id,
          name: pdf.name,
          pdfPath: pdf.path,
          image: this.productImages[i % this.productImages.length],
          sizeBytes: pdf.sizeBytes,
          uploadDate: pdf.uploadDate,
        }));
      });
  }

  private loadMainInfo(): void {
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (info) => (this.info = info),
        error: (err) => logError('Error fetching company info:', err),
      });
  }

  get companyName(): string {
    return this.info?.companyName || this.languageService.t('brandFull') || 'Zytonaa';
  }

  get companyPurpose(): string {
    return this.info?.purpose || this.languageService.t('aboutSubtitle');
  }

  get companyWhoWeAre(): string {
    return this.info?.whoWeAre || this.languageService.t('aboutWhoText');
  }

  get companyLogoUrl(): string {
    return this.info?.logoUrl || 'assets/images/profilePic.png';
  }

  get address(): string {
    const primary = [...(this.info?.addresses ?? [])].sort(
      (a, b) =>
        Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) ||
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    )[0];

    return [primary?.line1, primary?.line2, primary?.city, primary?.state]
      .filter(Boolean)
      .join(' - ');
  }

  get phoneNumbers(): string[] {
    return [...(this.info?.phones ?? [])]
      .sort(
        (a, b) =>
          Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) ||
          (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
      )
      .map((phone) => phone.number?.trim())
      .filter((phone): phone is string => !!phone);
  }

  get primaryPhone(): string {
    return this.phoneNumbers[0] || this.info?.whatsAppPhone || '+201066670226';
  }

  get secondaryPhones(): string {
    return this.phoneNumbers.slice(1).join(' - ');
  }

  get email(): string {
    return this.info?.email || 'zaytona@zaytona.info';
  }

  useFallbackLogo(event: Event): void {
    const image = event.target as HTMLImageElement | null;
    if (!image || image.src.includes('profilePic.png')) return;
    image.src = 'assets/images/profilePic.png';
  }

  openPdf(product: BrochureItem): void {
    this.currentPdfLoading = true;
    this.currentPdfPath = '';
    this.currentPdfUrl = null;
    this.currentPdfName = product.name;
    this.currentPdfError = false;

    if (!product.id) {
      this.setCurrentPdf(product.pdfPath);
      return;
    }

    this.pdfService
      .getPdfDetails(product.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (pdf) => this.setCurrentPdf(pdf.path),
        error: (err) => {
          logError('Error fetching PDF details:', err);
          this.setCurrentPdf(product.pdfPath);
        },
      });
  }

  private setCurrentPdf(path: string): void {
    if (!isAllowedPdfResourceUrl(path)) {
      this.currentPdfPath = '';
      this.currentPdfUrl = null;
      this.currentPdfLoading = false;
      this.currentPdfError = true;
      return;
    }

    this.currentPdfPath = path;
    this.currentPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(path);
    this.currentPdfLoading = false;
    this.currentPdfError = false;
  }

  fileSizeLabel(sizeBytes?: number): string {
    if (!sizeBytes || sizeBytes <= 0) return 'PDF';

    const megabytes = sizeBytes / 1024 / 1024;
    if (megabytes >= 1) return `${megabytes.toFixed(1)} MB`;

    return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  }

  trackByBrochure(_: number, product: BrochureItem): string {
    return product.id ?? `${product.name}-${product.pdfPath}`;
  }
}
