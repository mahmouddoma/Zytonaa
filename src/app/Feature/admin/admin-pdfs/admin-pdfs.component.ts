import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { AdminListControlsComponent } from '../shared/admin-list-controls/admin-list-controls.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PdfService } from '../../../shared/services/pdf/pdf.service';
import { PdfFile } from '../../../shared/models/admin/admin.models';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedPdfFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-pdfs',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe, AdminListControlsComponent],
  templateUrl: './admin-pdfs.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-pdfs.component.css',
})
export class AdminPdfsComponent implements OnInit, OnDestroy {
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
    this.loadPdfs();
  }

  pdfFiles: PdfFile[] = [];
  operationError = '';
  operationSuccess = '';
  showModal = false;
  editMode = false;
  selectedPdf: PdfFile | null = null;

  formData: PdfFile = {
    name: '',
    nameEn: '',
    path: '',
    displayOrder: 0,
    isActive: true,
  };

  selectedFile: File | null = null;

  constructor(
    private pdfService: PdfService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadPdfs();
  }

  ngOnDestroy(): void { this.listRequest?.unsubscribe(); }

  applySearch(value: string): void { this.search = value; this.page = 1; this.loadPdfs(); }

  loadPdfs(): void {
    this.listRequest?.unsubscribe();
    this.isListLoading = true;
    this.listError = false;
    this.listRequest = this.pdfService.getAdminPdfs(this.page, this.pageSize, this.search).subscribe({
      next: (result) => {
        this.isListLoading = false;
        this.totalCount = result.totalCount;
        if (this.page > this.totalPages) { this.page = this.totalPages; this.loadPdfs(); return; }
        this.pdfFiles = result.items;
      },
      error: (err) => {
        this.isListLoading = false;
        this.listError = true;
        logError('Error fetching pdfs:', err);
      },
    });
  }

  openAddModal(): void {
    this.operationError = '';
    this.operationSuccess = '';
    this.editMode = false;
    this.formData = {
      name: '',
      nameEn: '',
      path: '',
      displayOrder: this.pdfFiles.length,
      isActive: true,
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  openEditModal(pdf: PdfFile): void {
    this.operationError = '';
    this.operationSuccess = '';
    this.editMode = true;
    this.selectedPdf = pdf;
    this.formData = { ...pdf };
    this.selectedFile = null;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editMode = false;
    this.selectedPdf = null;
    this.selectedFile = null;
  }

  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (file && isAllowedPdfFile(file)) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.formData.path = e.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      this.selectedFile = null;
      this.formData.path = this.editMode ? this.formData.path : '';
      this.operationError = this.t('adminPdfOnly');
    }
  }

  savePdf(): void {
    this.operationError = '';
    const nameAr = (this.formData.nameAr || this.formData.name || '').trim();
    const nameEn = (this.formData.nameEn || '').trim();

    if (!nameAr || (!this.selectedFile && !this.editMode)) {
      this.operationError = this.t('adminRequiredPdf');
      return;
    }

    const formData = new FormData();
    formData.append('Name', nameAr);
    formData.append('NameAr', nameAr);
    formData.append('NameEn', nameEn);
    formData.append('DisplayOrder', String(this.formData.displayOrder ?? 0));
    formData.append('IsActive', String(this.formData.isActive ?? true));
    if (this.selectedFile) {
      formData.append('File', this.selectedFile);
    }

    if (this.editMode && this.selectedPdf?.id) {
      this.pdfService.updatePdf(this.selectedPdf.id, formData).subscribe({
        next: () => {
          this.loadPdfs();
          this.closeModal();
          this.operationSuccess = this.t('adminSaved');
        },
        error: (err) => {
          logError('Error updating pdf', err);
          this.operationError = this.t('adminPdfUpdateError');
        },
      });
    } else {
      this.pdfService.createPdf(formData).subscribe({
        next: () => {
          this.loadPdfs();
          this.closeModal();
          this.operationSuccess = this.t('adminSaved');
        },
        error: (err) => {
          logError('Error creating pdf', err);
          this.operationError = this.t('adminPdfCreateError');
        },
      });
    }
  }

  deletePdf(pdf: PdfFile): void {
    this.operationError = '';
    this.operationSuccess = '';
    if (confirm(this.t('adminDeletePdfConfirm').replace('{name}', pdf.name))) {
      if (pdf.id) {
        this.pdfService.deletePdf(pdf.id).subscribe({
          next: () => {
            this.loadPdfs();
            this.operationSuccess = this.t('adminDeleted');
          },
          error: (err) => {
            logError('Error deleting pdf', err);
            this.operationError = this.t('adminPdfDeleteError');
          },
        });
      }
    }
  }
}
