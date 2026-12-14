import { Component, OnDestroy, OnInit, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, catchError, of, switchMap, takeUntil } from 'rxjs';
import { MainInfoPublicDto, PdfFile } from '../../shared/models/admin/admin.models';
import { PdfService } from '../../shared/services/pdf/pdf.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { isAllowedPdfResourceUrl } from '../../shared/utils/api-url';
import {
  DEFAULT_EMAIL,
  DEFAULT_LOGO_PATH,
  applyImageFallback,
  getPrimaryAddressText,
  getPrimaryPhone,
  getSortedPhoneNumbers,
} from '../../shared/utils/main-info.helper';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './about-component.component.css',
})
export class AboutComponentComponent implements OnInit, OnDestroy {
  currentPdfUrl: SafeResourceUrl | null = null;
  currentPdfPath = '';
  currentPdfName = '';
  currentPdfError = false;
  currentPdfLoading = false;
  pdfsLoading = false;
  pdfsError = false;
  pdfFiles: PdfFile[] = [];
  info: MainInfoPublicDto | null = null;

  readonly productImages = [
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
  private readonly mainInfoRefresh$ = new Subject<void>();
  private readonly pdfLoadTrigger$ = new Subject<void>();
  private readonly pdfDetailsTrigger$ = new Subject<BrochureItem>();
  private readonly pdfDetailsCancel$ = new Subject<void>();
  private closePdfAfterOpening = false;

  constructor(
    private sanitizer: DomSanitizer,
    private pdfService: PdfService,
    private mainInfoService: MainInfoService,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.pdfLoadTrigger$
      .pipe(
        switchMap(() => {
          this.pdfsLoading = true;
          this.pdfsError = false;
          return this.pdfService.getPdfs().pipe(
            catchError((err) => {
              logError('Error fetching PDFs:', err);
              return of(null);
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((pdfs) => {
        this.pdfsLoading = false;
        if (!pdfs) {
          this.pdfsError = true;
          return;
        }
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

    this.pdfDetailsTrigger$
      .pipe(
        switchMap((product) => {
          if (!product.id) return of(product.pdfPath);
          return this.pdfService.getPdfDetails(product.id).pipe(
            takeUntil(this.pdfDetailsCancel$),
            switchMap((pdf) => of(pdf.path)),
            catchError((err) => {
              logError('Error fetching PDF details:', err);
              return of(product.pdfPath);
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((path) => this.setCurrentPdf(path));

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const hadSelection = !!this.currentPdfName || this.currentPdfLoading || !!this.currentPdfPath;
        this.cancelPdfDetails();
        this.currentPdfName = '';
        this.currentPdfPath = '';
        this.currentPdfUrl = null;
        this.currentPdfError = false;
        if (hadSelection) {
          this.closePdfAfterOpening = true;
          this.closePdfModal();
        }
        this.pdfLoadTrigger$.next();
        this.loadMainInfo();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  reloadPdfs(): void {
    this.pdfLoadTrigger$.next();
  }

  private loadMainInfo(): void {
    this.mainInfoRefresh$.next();
    this.info = null;
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.mainInfoRefresh$), takeUntil(this.destroy$))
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
    return this.info?.logoUrl || DEFAULT_LOGO_PATH;
  }

  get address(): string {
    return getPrimaryAddressText(this.info);
  }

  get phoneNumbers(): string[] {
    return getSortedPhoneNumbers(this.info);
  }

  get primaryPhone(): string {
    return getPrimaryPhone(this.info);
  }

  get secondaryPhones(): string {
    return this.phoneNumbers.slice(1).join(' - ');
  }

  get email(): string {
    return this.info?.email || DEFAULT_EMAIL;
  }

  get brochureArrowIcon(): string {
    return this.languageService.language === 'ar'
      ? 'bi-arrow-up-left-circle'
      : 'bi-arrow-up-right-circle';
  }

  useFallbackLogo(event: Event): void {
    applyImageFallback(event, DEFAULT_LOGO_PATH);
  }

  @HostListener('document:hide.bs.modal', ['$event'])
  onPdfModalHide(event: Event): void {
    if ((event.target as HTMLElement | null)?.id !== 'pdfModal') return;
    this.closePdfAfterOpening = false;
    this.cancelPdfDetails();
  }

  @HostListener('document:shown.bs.modal', ['$event'])
  onPdfModalShown(event: Event): void {
    if ((event.target as HTMLElement | null)?.id === 'pdfModal' && this.closePdfAfterOpening) this.closePdfModal();
  }

  private closePdfModal(): void {
    if (typeof document !== 'undefined') document.querySelector<HTMLButtonElement>('#pdfModal .btn-close')?.click();
  }

  private cancelPdfDetails(): void {
    this.pdfDetailsCancel$.next();
    this.currentPdfLoading = false;
  }

  openPdf(product: BrochureItem): void {
    this.closePdfAfterOpening = false;
    this.cancelPdfDetails();
    this.currentPdfLoading = true;
    this.currentPdfPath = '';
    this.currentPdfUrl = null;
    this.currentPdfName = product.name;
    this.currentPdfError = false;
    this.pdfDetailsTrigger$.next(product);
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
