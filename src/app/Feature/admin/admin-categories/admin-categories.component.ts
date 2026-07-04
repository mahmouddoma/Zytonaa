import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../../shared/services/storage/storage.service';
import { Category } from '../../../shared/models/admin/admin.models';

import { CategoryService } from '../../../shared/services/category/category.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedImageFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.css',
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  showModal = false;
  editMode = false;
  selectedCategory: Category | null = null;

  formData: Category = {
    name: '',
    nameAr: '',
    nameEn: '',
    img: '',
    size: 'small',
    displayOrder: 0,
    isActive: true,
  };

  constructor(
    private categoryService: CategoryService,
    private storageService: StorageService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAdminCategories().subscribe({
      next: (result) => {
        this.categories = result.items;
      },
      error: (err) => {
        logError('Error fetching categories:', err);
      },
    });
  }

  openAddModal(): void {
    this.editMode = false;
    this.selectedCategory = null;
    this.formData = {
      name: '',
      nameAr: '',
      nameEn: '',
      img: '',
      size: 'small',
      displayOrder: this.categories.length,
      isActive: true,
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  openEditModal(category: Category): void {
    this.editMode = true;
    this.selectedCategory = category;
    this.formData = {
      ...category,
      nameAr: category.nameAr || category.name || '',
      nameEn: category.nameEn || '',
      img: category.img || category.imageUrl || '',
      displayOrder: category.displayOrder ?? 0,
      isActive: category.isActive ?? true,
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editMode = false;
    this.selectedCategory = null;
    this.selectedFile = null;
  }

  selectedFile: File | null = null;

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

  saveCategory(): void {
    const nameAr = (this.formData.nameAr || this.formData.name || '').trim();
    const nameEn = (this.formData.nameEn || '').trim();

    if (!nameAr || (!this.selectedFile && !this.editMode)) {
      alert(this.t('adminRequiredImage'));
      return;
    }

    const formData = new FormData();
    formData.append('Name', nameAr);
    formData.append('NameAr', nameAr);
    formData.append('NameEn', nameEn);
    formData.append('Size', this.formData.size || 'small');
    formData.append('DisplayOrder', String(this.formData.displayOrder ?? 0));
    formData.append('IsActive', String(this.formData.isActive ?? true));
    if (this.selectedFile) {
      formData.append('Image', this.selectedFile);
    }

    if (this.editMode && this.selectedCategory?.id) {
      this.categoryService
        .updateCategory(this.selectedCategory.id, formData)
        .subscribe({
          next: (res) => {
            this.loadCategories();
            this.closeModal();
          },
          error: (err) => {
            logError('Error updating category', err);
            alert(this.t('adminCategoryUpdateError'));
          },
        });
    } else {
      this.categoryService.createCategory(formData).subscribe({
        next: (res) => {
          this.loadCategories();
          this.closeModal();
        },
        error: (err) => {
          logError('Error creating category', err);
          alert(this.t('adminCategoryCreateError'));
        },
      });
    }
  }

  deleteCategory(category: Category): void {
    if (confirm(this.t('adminDeleteCategoryConfirm').replace('{name}', category.name))) {
      if (category.id) {
        this.categoryService.deleteCategory(category.id).subscribe({
          next: () => {
            this.loadCategories();
          },
          error: (err) => {
            logError('Error deleting category', err);
            alert(this.t('adminCategoryDeleteError'));
          },
        });
      }
    }
  }
}
