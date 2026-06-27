import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../shared/services/product/product.service';
import { StorageService } from '../../../shared/services/storage/storage.service';
import { Product } from '../../../shared/models/admin/admin.models';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedImageFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.css',
})
export class AdminProductsComponent implements OnInit {
  products: Product[] = [];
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
  };

  selectedFile: File | null = null;
  readonly fallbackProductImage = 'assets/images/product1.jpg';

  constructor(
    private productService: ProductService,
    private storageService: StorageService,
    private languageService: LanguageService,
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getAdminProducts().subscribe({
      next: (result) => {
        this.products = result.items;
      },
      error: (err) => {
        logError('Error fetching products:', err);
      },
    });
  }

  openAddModal(): void {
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
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  openEditModal(product: Product): void {
    this.editMode = true;
    this.selectedProduct = product;
    this.formData = {
      ...product,
      nameAr: product.nameAr || product.name || '',
      nameEn: product.nameEn || '',
      descriptionAr: product.descriptionAr || product.desc || '',
      descriptionEn: product.descriptionEn || '',
      img: product.img || product.imageUrl || '',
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
        alert(this.t('adminImageUploadError'));
        return;
      }

      this.selectedFile = file;
      try {
        this.formData.img = await this.storageService.imageToBase64(file);
      } catch (error) {
        logError('Error converting image:', error);
        alert(this.t('adminImageUploadError'));
      }
    }
  }

  saveProduct(): void {
    const nameAr = (this.formData.nameAr || this.formData.name || '').trim();
    const nameEn = (this.formData.nameEn || '').trim();
    const descriptionAr = (
      this.formData.descriptionAr ||
      this.formData.desc ||
      ''
    ).trim();
    const descriptionEn = (this.formData.descriptionEn || '').trim();

    if (!nameAr || !descriptionAr || (!this.selectedFile && !this.editMode)) {
      alert(this.t('adminRequiredImage'));
      return;
    }

    const formData = new FormData();
    formData.append('Name', nameAr);
    formData.append('NameAr', nameAr);
    formData.append('Description', descriptionAr);
    formData.append('DescriptionAr', descriptionAr);
    formData.append('NameEn', nameEn);
    formData.append('DescriptionEn', descriptionEn);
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
            alert(this.t('adminProductUpdateError'));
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
          alert(this.t('adminProductCreateError'));
        },
      });
    }
  }

  deleteProduct(product: Product): void {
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
          alert(this.t('adminProductDeleteError'));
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
