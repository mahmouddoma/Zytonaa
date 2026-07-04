import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ProductService } from '../../shared/services/product/product.service';
import { Product } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { logError } from '../../shared/utils/logger';

@Component({
  selector: 'app-products-component',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './products-component.component.html',
  styleUrl: './products-component.component.css',
})
export class ProductsComponentComponent implements OnInit, OnDestroy {
  readonly fallbackProductImage = 'assets/images/product1.jpg';

  selectedProduct: Product | null = null;
  products: Product[] = [];
  page = 1;
  pageSize = 12;
  totalCount = 0;
  loading = false;
  detailsLoading = false;
  private whatsappPhone = '201066670226';
  private readonly destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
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

  get whatsappUrl(): string {
    const phone = this.whatsappPhone.replace(/[^\d]/g, '') || '201066670226';
    return `https://wa.me/${phone}`;
  }

  loadProducts(): void {
    this.loading = true;
    this.productService
      .getProductsPage(this.page, this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.products = result.items;
          this.selectedProduct = this.selectedProduct
            ? this.products.find((product) => product.id === this.selectedProduct?.id) ?? null
            : null;
          this.totalCount = result.totalCount;
          this.loading = false;
        },
        error: (err) => {
          logError('Error fetching products:', err);
          this.loading = false;
        },
      });
  }

  private loadMainInfo(): void {
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (info) => {
          const phone =
            info?.whatsAppPhone ||
            info?.phones?.find((item) => item.isPrimary)?.number ||
            info?.phones?.[0]?.number;
          this.whatsappPhone = phone || this.whatsappPhone;
        },
        error: (err) => logError('Error fetching products company info:', err),
      });
  }

  openDetails(product: Product): void {
    this.selectedProduct = product;
    if (!product.id) return;

    this.detailsLoading = true;
    this.productService
      .getProductDetails(String(product.id))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (details) => {
          this.selectedProduct = details;
          this.detailsLoading = false;
        },
        error: (err) => {
          logError('Error fetching product details:', err);
          this.detailsLoading = false;
        },
      });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadProducts();
  }

  useFallbackImage(event: Event): void {
    const image = event.target as HTMLImageElement | null;
    if (!image || image.src.includes(this.fallbackProductImage)) return;
    image.src = this.fallbackProductImage;
  }
}
