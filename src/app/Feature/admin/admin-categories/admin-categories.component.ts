import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { AdminListControlsComponent } from '../shared/admin-list-controls/admin-list-controls.component';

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
  imports: [FormsModule, TranslatePipe, AdminListControlsComponent],
  templateUrl: './admin-categories.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-categories.component.css',
})
export class AdminCategoriesComponent implements OnInit, OnDestroy {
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
    this.loadCategories();
  }

  categories: Category[] = [];
  operationError = '';
  operationSuccess = '';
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

  ngOnDestroy(): void { this.listRequest?.unsubscribe(); }

  applySearch(value: string): void { this.search = value; this.page = 1; this.loadCategories(); }

  loadCategories(): void {
    this.listRequest?.unsubscribe();
    this.isListLoading = true;
    this.listError = false;
    this.listRequest = this.categoryService.getAdminCategories(this.page, this.pageSize, this.search).subscribe({
      next: (result) => {
        this.isListLoading = false;
        this.totalCount = result.totalCount;
        if (this.page > this.totalPages) { this.page = this.totalPages; this.loadCategories(); return; }
        this.categories = result.items;
      },
      error: (err) => {
        this.isListLoading = false;
        this.listError = true;
        logError('Error fetching categories:', err);
      },
    });
  }

  openAddModal(): void {
    this.operationError = '';
    this.operationSuccess = '';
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
    this.operationError = '';
    this.operationSuccess = '';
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

  saveCategory(): void {
    this.operationError = '';
    const nameAr = (this.formData.nameAr || this.formData.name || '').trim();
    const nameEn = (this.formData.nameEn || '').trim();

    if (!nameAr || (!this.selectedFile && !this.editMode)) {
      this.operationError = this.t('adminRequiredImage');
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
            this.operationSuccess = this.t('adminSaved');
          },
          error: (err) => {
            logError('Error updating category', err);
            this.operationError = this.t('adminCategoryUpdateError');
          },
        });
    } else {
      this.categoryService.createCategory(formData).subscribe({
        next: (res) => {
          this.loadCategories();
          this.closeModal();
          this.operationSuccess = this.t('adminSaved');
        },
        error: (err) => {
          logError('Error creating category', err);
          this.operationError = this.t('adminCategoryCreateError');
        },
      });
    }
  }

  deleteCategory(category: Category): void {
    this.operationError = '';
    this.operationSuccess = '';
    if (confirm(this.t('adminDeleteCategoryConfirm').replace('{name}', category.name))) {
      if (category.id) {
        this.categoryService.deleteCategory(category.id).subscribe({
          next: () => {
            this.loadCategories();
            this.operationSuccess = this.t('adminDeleted');
          },
          error: (err) => {
            logError('Error deleting category', err);
            this.operationError = this.t('adminCategoryDeleteError');
          },
        });
      }
    }
  }
}
