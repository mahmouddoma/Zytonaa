import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { AdminListControlsComponent } from '../shared/admin-list-controls/admin-list-controls.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NewsService } from '../../../shared/services/news/news.service';
import { StorageService } from '../../../shared/services/storage/storage.service';
import { NewsArticle } from '../../../shared/models/admin/admin.models';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedImageFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-news',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe, AdminListControlsComponent],
  templateUrl: './admin-news.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-news.component.css',
})
export class AdminNewsComponent implements OnInit, OnDestroy {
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
    this.loadNews();
  }

  newsArticles: NewsArticle[] = [];
  operationError = '';
  operationSuccess = '';
  showModal = false;
  editMode = false;
  selectedArticle: NewsArticle | null = null;

  formData: NewsArticle = {
    title: '',
    titleAr: '',
    titleEn: '',
    content: '',
    contentAr: '',
    contentEn: '',
    image: '',
    publishDate: new Date(),
    publishDateUtc: '',
    isPublished: true,
    author: '',
  };

  selectedFile: File | null = null;

  constructor(
    private newsService: NewsService,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadNews();
    if (this.route.snapshot.queryParamMap.get('action') === 'create') this.openAddModal();
  }

  ngOnDestroy(): void { this.listRequest?.unsubscribe(); }

  applySearch(value: string): void { this.search = value; this.page = 1; this.loadNews(); }

  loadNews(): void {
    this.listRequest?.unsubscribe();
    this.isListLoading = true;
    this.listError = false;
    this.listRequest = this.newsService.getAdminNews(this.page, this.pageSize, this.search).subscribe({
      next: (result) => {
        this.isListLoading = false;
        this.totalCount = result.totalCount;
        if (this.page > this.totalPages) { this.page = this.totalPages; this.loadNews(); return; }
        this.newsArticles = result.items.sort(
          (a, b) =>
            new Date(b.publishDate).getTime() -
            new Date(a.publishDate).getTime()
        );
      },
      error: (err) => {
        this.isListLoading = false;
        this.listError = true;
        logError('Error fetching news:', err);
      },
    });
  }

  openAddModal(): void {
    this.operationError = '';
    this.operationSuccess = '';
    this.editMode = false;
    this.formData = {
      title: '',
      titleAr: '',
      titleEn: '',
      content: '',
      contentAr: '',
      contentEn: '',
      image: '',
      publishDate: new Date(),
      publishDateUtc: this.toDateTimeLocal(new Date()),
      isPublished: true,
      author: this.t('adminAuthor'),
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  openEditModal(article: NewsArticle): void {
    this.operationError = '';
    this.operationSuccess = '';
    this.editMode = true;
    this.selectedArticle = article;
    this.formData = {
      ...article,
      titleAr: article.titleAr || article.title || '',
      titleEn: article.titleEn || '',
      contentAr: article.contentAr || article.content || '',
      contentEn: article.contentEn || '',
      image: article.image || article.imageUrl || '',
      publishDateUtc: this.toDateTimeLocal(
        article.publishDateUtc || article.publishDate
      ),
      isPublished: article.isPublished ?? true,
    };
    this.selectedFile = null;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editMode = false;
    this.selectedArticle = null;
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
        this.formData.image = await this.storageService.imageToBase64(file);
      } catch (error) {
        logError('Error converting image:', error);
        this.operationError = this.t('adminImageUploadError');
      }
    }
  }

  saveArticle(): void {
    this.operationError = '';
    const titleAr = (this.formData.titleAr || this.formData.title || '').trim();
    const titleEn = (this.formData.titleEn || '').trim();
    const contentAr = (
      this.formData.contentAr ||
      this.formData.content ||
      ''
    ).trim();
    const contentEn = (this.formData.contentEn || '').trim();

    if (
      !titleAr ||
      !contentAr ||
      (!this.selectedFile && !this.editMode)
    ) {
      this.operationError = this.t('adminRequiredImage');
      return;
    }

    const formData = new FormData();
    formData.append('Title', titleAr);
    formData.append('TitleAr', titleAr);
    formData.append('Content', contentAr);
    formData.append('ContentAr', contentAr);
    formData.append('TitleEn', titleEn);
    formData.append('ContentEn', contentEn);
    if (this.formData.author) {
      formData.append('Author', this.formData.author);
    }
    if (this.formData.publishDateUtc) {
      formData.append(
        'PublishDateUtc',
        new Date(this.formData.publishDateUtc).toISOString()
      );
    }
    formData.append('IsPublished', String(this.formData.isPublished ?? true));
    if (this.selectedFile) {
      formData.append('Image', this.selectedFile);
    }

    if (this.editMode && this.selectedArticle?.id) {
      this.newsService.updateNews(this.selectedArticle.id, formData).subscribe({
        next: () => {
          this.loadNews();
          this.closeModal();
          this.operationSuccess = this.t('adminSaved');
        },
        error: (err) => {
          logError('Error updating news', err);
          this.operationError = this.t('adminNewsUpdateError');
        },
      });
    } else {
      this.newsService.createNews(formData).subscribe({
        next: () => {
          this.loadNews();
          this.closeModal();
          this.operationSuccess = this.t('adminSaved');
        },
        error: (err) => {
          logError('Error creating news', err);
          this.operationError = this.t('adminNewsCreateError');
        },
      });
    }
  }

  deleteArticle(article: NewsArticle): void {
    this.operationError = '';
    this.operationSuccess = '';
    if (confirm(this.t('adminDeleteArticleConfirm').replace('{name}', article.title))) {
      if (article.id) {
        this.newsService.deleteNews(article.id).subscribe({
          next: () => {
            this.loadNews();
            this.operationSuccess = this.t('adminDeleted');
          },
          error: (err) => {
            logError('Error deleting news', err);
            this.operationError = this.t('adminNewsDeleteError');
          },
        });
      }
    }
  }

  private toDateTimeLocal(value: Date | string | undefined): string {
    const date = value ? new Date(value) : new Date();
    if (Number.isNaN(date.getTime())) return '';

    const offsetMs = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
  }
}
