import { Component, OnInit } from '@angular/core';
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
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-pdfs.component.html',
  styleUrl: './admin-pdfs.component.css',
})
export class AdminPdfsComponent implements OnInit {
  pdfFiles: PdfFile[] = [];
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

  loadPdfs(): void {
    this.pdfService.getAdminPdfs().subscribe({
      next: (result) => {
        this.pdfFiles = result.items;
      },
      error: (err) => {
        logError('Error fetching pdfs:', err);
      },
    });
  }

  openAddModal(): void {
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
      alert(this.t('adminPdfOnly'));
    }
  }

  savePdf(): void {
    const nameAr = (this.formData.nameAr || this.formData.name || '').trim();
    const nameEn = (this.formData.nameEn || '').trim();

    if (!nameAr || (!this.selectedFile && !this.editMode)) {
      alert(this.t('adminRequiredPdf'));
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
        },
        error: (err) => {
          logError('Error updating pdf', err);
          alert(this.t('adminPdfUpdateError'));
        },
      });
    } else {
      this.pdfService.createPdf(formData).subscribe({
        next: () => {
          this.loadPdfs();
          this.closeModal();
        },
        error: (err) => {
          logError('Error creating pdf', err);
          alert(this.t('adminPdfCreateError'));
        },
      });
    }
  }

  deletePdf(pdf: PdfFile): void {
    if (confirm(this.t('adminDeletePdfConfirm').replace('{name}', pdf.name))) {
      if (pdf.id) {
        this.pdfService.deletePdf(pdf.id).subscribe({
          next: () => {
            this.loadPdfs();
          },
          error: (err) => {
            logError('Error deleting pdf', err);
            alert(this.t('adminPdfDeleteError'));
          },
        });
      }
    }
  }
}
