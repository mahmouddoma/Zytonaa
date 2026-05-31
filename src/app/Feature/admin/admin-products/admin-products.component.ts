import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../shared/services/product/product.service';
import { StorageService } from '../../../shared/services/storage/storage.service';
import { Product } from '../../../shared/models/admin/admin.models';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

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
    desc: '',
    img: '',
  };

  selectedFile: File | null = null;
  readonly fallbackProductImage = 'assets/images/product1.jpg';

  constructor(
    private productService: ProductService,
    private storageService: StorageService,
    private languageService: LanguageService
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
        console.error('Error fetching products:', err);
      },
    });
  }

  openAddModal(): void {
    this.editMode = false;
    this.formData = {
      id: 0,
      name: '',
      desc: '',
      img: '',
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  openEditModal(product: Product): void {
    this.editMode = true;
    this.selectedProduct = product;
    this.formData = { ...product };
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
      this.selectedFile = file;
      try {
        this.formData.img = await this.storageService.imageToBase64(file);
      } catch (error) {
        console.error('Error converting image:', error);
        alert(this.t('adminImageUploadError'));
      }
    }
  }

  saveProduct(): void {
    if (
      !this.formData.name ||
      !this.formData.desc ||
      (!this.selectedFile && !this.editMode)
    ) {
      alert(this.t('adminRequiredImage'));
      return;
    }

    const formData = new FormData();
    formData.append('Name', this.formData.name);
    formData.append('Description', this.formData.desc);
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
            console.error('Error updating product', err);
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
          console.error('Error creating product', err);
          alert(this.t('adminProductCreateError'));
        },
      });
    }
  }

  deleteProduct(product: Product): void {
    if (confirm(this.t('adminDeleteProductConfirm').replace('{name}', product.name))) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          this.loadProducts();
        },
        error: (err) => {
          console.error('Error deleting product', err);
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
