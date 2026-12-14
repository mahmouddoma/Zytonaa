
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, catchError, debounceTime, of, switchMap, takeUntil } from 'rxjs';
import { ProductService } from '../../shared/services/product/product.service';
import { PagedResult, Product } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { SectionNavigationService } from '../../shared/services/navigation/section-navigation.service';
import {
  applyImageFallback,
  buildWhatsappUrl,
} from '../../shared/utils/main-info.helper';
import { logError } from '../../shared/utils/logger';

@Component({
  selector: 'app-products-component',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './products-component.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './products-component.component.css',
})
export class ProductsComponentComponent implements OnInit, OnDestroy {
  readonly fallbackProductImage = 'assets/images/product1.jpg';

  selectedProduct: Product | null = null;
  products: Product[] = [];
  searchQuery = '';
  readonly skeletons = Array.from({ length: 6 });
  page = 1;
  readonly pageSize = 12;
  totalCount = 0;
  loading = false;
  loadError = false;
  detailsLoading = false;
  private whatsappPhone: string | null = null;
  private readonly destroy$ = new Subject<void>();
  private readonly pageTrigger$ = new Subject<number>();
  private readonly searchTrigger$ = new Subject<void>();
  private readonly detailsTrigger$ = new Subject<string>();

  constructor(
    private productService: ProductService,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService,
    private sectionNav: SectionNavigationService
  ) {}

  ngOnInit(): void {
    this.pageTrigger$
      .pipe(
        switchMap((page) => {
          this.loading = true;
          this.loadError = false;
          return this.productService.getProductsPage(page, this.pageSize, this.searchQuery).pipe(
            catchError((err) => {
              logError('Error fetching products:', err);
              return of(null);
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((result: PagedResult<Product> | null) => {
        this.loading = false;
        if (!result) {
          this.loadError = true;
          return;
        }
        this.products = result.items;
        this.totalCount = result.totalCount;
      });

    this.searchTrigger$.pipe(debounceTime(300), takeUntil(this.destroy$)).subscribe(() => {
      this.page = 1;
      this.loadProducts();
    });

    this.detailsTrigger$
      .pipe(
        switchMap((id) =>
          this.productService.getProductDetails(id).pipe(
            catchError((err) => {
              logError('Error fetching product details:', err);
              return of(null);
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((details) => {
        if (details) this.selectedProduct = details;
        this.detailsLoading = false;
      });

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.selectedProduct = null;
        this.loadProducts();
        this.loadMainInfo();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }

  get filtered(): Product[] {
    return this.products;
  }

  onSearchChange(): void {
    this.searchTrigger$.next();
  }

  onImgLoad(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.parentElement?.classList.toggle('is-wide', image.naturalWidth / image.naturalHeight > 1.3);
  }

  get whatsappUrl(): string {
    const productName = this.selectedProduct?.name;
    const message = productName
      ? `${this.languageService.t('whatsappHello')} ${productName}`
      : undefined;
    return buildWhatsappUrl(this.whatsappPhone, message);
  }

  loadProducts(): void {
    this.pageTrigger$.next(this.page);
  }

  retry(): void {
    this.loadProducts();
  }

  private loadMainInfo(): void {
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (info) => {
          this.whatsappPhone =
            info?.whatsAppPhone ||
            info?.phones?.find((item) => item.isPrimary)?.number ||
            info?.phones?.[0]?.number ||
            null;
        },
        error: (err) => logError('Error fetching products company info:', err),
      });
  }

  openDetails(product: Product): void {
    this.selectedProduct = product;
    if (!product.id) return;

    this.detailsLoading = true;
    this.detailsTrigger$.next(String(product.id));
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadProducts();
    this.sectionNav.scrollToSection('products');
  }

  useFallbackImage(event: Event): void {
    applyImageFallback(event, this.fallbackProductImage);
  }

  trackByProduct(_: number, product: Product): string {
    return String(product.id ?? product.name);
  }
}
