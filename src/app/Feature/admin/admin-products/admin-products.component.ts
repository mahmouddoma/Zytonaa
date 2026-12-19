import { ChangeDetectionStrategy, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { AdminListControlsComponent } from '../shared/admin-list-controls/admin-list-controls.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../../../shared/services/product/product.service';
import { StorageService } from '../../../shared/services/storage/storage.service';
import { Category, Product } from '../../../shared/models/admin/admin.models';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedImageFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';
import { CategoryService } from '../../../shared/services/category/category.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe, AdminListControlsComponent],
  templateUrl: './admin-products.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-products.component.css',
})
export class AdminProductsComponent implements OnInit, OnDestroy {
  private listRequest?: Subscription;
  search = '';
  page = 1;
  readonly pageSize = 50;
  totalCount = 0;
  isListLoading = false;
  listError = false;

  get totalPages(): number { return Math.max(1, Math.ceil(this.totalCount / this.pageSize)); }
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadProducts();
  }

  products: Product[] = [];
  categories: Category[] = [];
  selectedCategoryId = '';
  operationError = '';
  operationSuccess = '';
  showModal = false;
  editMode = false;
  selectedProduct: Product | null = null;

  formData: Product = {
    id: 0,
    name: '',
    nameAr: '',
    nameEn: '',
    desc: '',
    descriptionAr: '',
    descriptionEn: '',
    img: '',
    categoryId: null,
    displayOrder: 0,
    isActive: true,
  };

  selectedFile: File | null = null;
  readonly fallbackProductImage = 'assets/images/product1.jpg';

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private languageService: LanguageService,
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    if (this.route.snapshot.queryParamMap.get('action') === 'create') this.openAddModal();
  }

  ngOnDestroy(): void { this.listRequest?.unsubscribe(); }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.showModal) {
      this.closeModal();
    }
  }

  get displayedProducts(): Product[] {
    if (!this.selectedCategoryId) {
      return this.products;
    }
    return this.products.filter((p) => String(p.categoryId ?? '') === this.selectedCategoryId);
  }

  getCategoryName(categoryId?: string | null): string {
    if (!categoryId) return '';
    return this.categories.find((c) => String(c.id) === String(categoryId))?.name ?? '';
  }

  applySearch(value: string): void { this.search = value; this.page = 1; this.loadProducts(); }

  loadProducts(): void {
    this.listRequest?.unsubscribe();
    this.isListLoading = true;
    this.listError = false;
    this.listRequest = this.productService.getAdminProducts(this.page, this.pageSize, this.search).subscribe({
      next: (result) => {
        this.isListLoading = false;
        this.totalCount = result.totalCount;
        if (this.page > this.totalPages) { this.page = this.totalPages; this.loadProducts(); return; }
        this.products = result.items;
      },
      error: (err) => {
        this.isListLoading = false;
        this.listError = true;
        logError('Error fetching products:', err);
      },
    });
  }

  loadCategories(): void {
    this.categoryService.getAllAdminCategories().subscribe({
      next: (result) => {
        this.categories = result;
      },
      error: (err) => {
        logError('Error fetching categories for products:', err);
      },
    });
  }

  openAddModal(): void {
    this.operationError = '';
    this.operationSuccess = '';
    this.editMode = false;
    this.formData = {
      id: 0,
      name: '',
      nameAr: '',
      nameEn: '',
      desc: '',
      descriptionAr: '',
      descriptionEn: '',
      img: '',
      categoryId: null,
      displayOrder: this.products.length,
      isActive: true,
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  openEditModal(product: Product): void {
    this.operationError = '';
    this.operationSuccess = '';
    this.editMode = true;
    this.selectedProduct = product;
    this.formData = {
      ...product,
      nameAr: product.nameAr || product.name || '',
      nameEn: product.nameEn || '',
      descriptionAr: product.descriptionAr || product.desc || '',
      descriptionEn: product.descriptionEn || '',
      img: product.img || product.imageUrl || '',
      categoryId: product.categoryId ?? null,
      displayOrder: product.displayOrder ?? 0,
      isActive: product.isActive ?? true,
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editMode = false;
    this.selectedProduct = null;
    this.selectedFile = null;
  }

  async onImageSelect(event: any): Promise<void> {
    const file = event.target.files[0];
    if (file) {
      if (!isAllowedImageFile(file)) {
        this.selectedFile = null;
        this.operationError = this.t('adminImageUploadError');
        return;
      }

      this.selectedFile = file;
      try {
        this.formData.img = await this.storageService.imageToBase64(file);
      } catch (error) {
        logError('Error converting image:', error);
        this.operationError = this.t('adminImageUploadError');
      }
    }
  }

  saveProduct(): void {
    this.operationError = '';
    const nameAr = (this.formData.nameAr || this.formData.name || '').trim();
    const nameEn = (this.formData.nameEn || '').trim();
    const descriptionAr = (
      this.formData.descriptionAr ||
      this.formData.desc ||
      ''
    ).trim();
    const descriptionEn = (this.formData.descriptionEn || '').trim();

    if (!nameAr || !descriptionAr || (!this.selectedFile && !this.editMode)) {
      this.operationError = this.t('adminRequiredImage');
      return;
    }

    const formData = new FormData();
    formData.append('Name', nameAr);
    formData.append('NameAr', nameAr);
    formData.append('Description', descriptionAr);
    formData.append('DescriptionAr', descriptionAr);
    formData.append('NameEn', nameEn);
    formData.append('DescriptionEn', descriptionEn);
    if (this.formData.categoryId) {
      formData.append('CategoryId', String(this.formData.categoryId));
    } else if (this.editMode) {
      formData.append('ClearCategory', 'true');
    }
    formData.append('DisplayOrder', String(this.formData.displayOrder ?? 0));
    formData.append('IsActive', String(this.formData.isActive ?? true));
    if (this.selectedFile) {
      formData.append('Image', this.selectedFile);
    }

    if (this.editMode && this.selectedProduct) {
      this.productService
        .updateProduct(this.selectedProduct.id, formData)
        .subscribe({
          next: () => {
            this.loadProducts();
            this.closeModal();
          },
          error: (err) => {
            logError('Error updating product', err);
          },
        });
    } else {
      this.productService.createProduct(formData).subscribe({
        next: () => {
          this.loadProducts();
          this.closeModal();
        },
        error: (err) => {
          logError('Error creating product', err);
        },
      });
    }
  }

  deleteProduct(product: Product): void {
    this.operationError = '';
    this.operationSuccess = '';
    if (
      confirm(
        this.t('adminDeleteProductConfirm').replace('{name}', product.name),
      )
    ) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          this.loadProducts();
        },
        error: (err) => {
          logError('Error deleting product', err);
        },
      });
    }
  }

  useFallbackImage(event: Event): void {
    const image = event.target as HTMLImageElement | null;
    if (!image || image.src.includes(this.fallbackProductImage)) return;
    image.src = this.fallbackProductImage;
  }
}
