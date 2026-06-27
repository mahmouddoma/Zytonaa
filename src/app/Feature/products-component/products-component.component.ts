import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ProductService } from '../../shared/services/product/product.service';
import { Product } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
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
  private readonly destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadProducts());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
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

  openDetails(product: Product) {
    this.selectedProduct = product;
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
