import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TranslationDto,
  TranslationRequest,
} from '../../../shared/models/admin/admin.models';
import { AdminTranslationsService } from '../../../shared/services/translations/admin-translations.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-translations',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-translations.component.html',
  styleUrl: './admin-translations.component.css',
})
export class AdminTranslationsComponent implements OnInit {
  translations: TranslationDto[] = [];
  selectedTranslation: TranslationDto | null = null;
  sectionFilter = '';
  page = 1;
  pageSize = 100;
  totalCount = 0;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  form: TranslationRequest = {
    key: '',
    section: '',
    ar: '',
    en: '',
  };

  constructor(
    private translationsService: AdminTranslationsService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadTranslations();
  }

  get isEditing(): boolean {
    return !!this.selectedTranslation;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }

  loadTranslations(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.translationsService
      .getTranslations(this.page, this.pageSize, this.sectionFilter)
      .subscribe({
        next: (result) => {
          this.translations = result.items;
          this.totalCount = result.totalCount;
          this.isLoading = false;
        },
        error: (err) => {
          logError('Could not load translations', err);
          this.errorMessage =
            err?.error?.message || err?.error || this.t('adminCouldNotLoadTranslations');
          this.isLoading = false;
        },
      });
  }

  applyFilter(): void {
    this.page = 1;
    this.loadTranslations();
  }

  startCreate(): void {
    this.selectedTranslation = null;
    this.form = { key: '', section: this.sectionFilter || '', ar: '', en: '' };
    this.errorMessage = '';
    this.successMessage = '';
  }

  startEdit(item: TranslationDto): void {
    this.selectedTranslation = item;
    this.form = {
      key: item.key,
      section: item.section,
      ar: item.ar,
      en: item.en || '',
    };
    this.errorMessage = '';
    this.successMessage = '';
  }

  saveTranslation(): void {
    if (!this.form.key.trim() || !this.form.section.trim() || !this.form.ar.trim()) {
      this.errorMessage = this.t('adminTranslationRequired');
      return;
    }

    const payload: TranslationRequest = {
      key: this.form.key.trim(),
      section: this.form.section.trim(),
      ar: this.form.ar.trim(),
      en: this.form.en?.trim() || null,
    };

    const request = this.selectedTranslation
      ? this.translationsService.updateTranslation(
          this.selectedTranslation.id,
          payload
        )
      : this.translationsService.createTranslation(payload);

    request.subscribe({
      next: () => {
        const message = this.selectedTranslation
          ? this.t('adminTranslationUpdated')
          : this.t('adminTranslationCreated');
        this.startCreate();
        this.successMessage = message;
        this.loadTranslations();
      },
      error: (err) => {
        logError('Could not save translation', err);
        this.errorMessage =
          err?.error?.message || err?.error || this.t('adminCouldNotSaveTranslation');
      },
    });
  }

  deleteTranslation(item: TranslationDto): void {
    if (!confirm(this.t('adminDeleteTranslationConfirm').replace('{name}', item.key))) return;

    this.translationsService.deleteTranslation(item.id).subscribe({
      next: () => {
        if (this.selectedTranslation?.id === item.id) {
          this.startCreate();
        }
        this.loadTranslations();
      },
      error: (err) => {
        logError('Could not delete translation', err);
        this.errorMessage =
          err?.error?.message || err?.error || this.t('adminCouldNotDeleteTranslation');
      },
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadTranslations();
  }
}
