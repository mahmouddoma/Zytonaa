import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-news.component.html',
  styleUrl: './admin-news.component.css',
})
export class AdminNewsComponent implements OnInit {
  newsArticles: NewsArticle[] = [];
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
    private storageService: StorageService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadNews();
  }

  loadNews(): void {
    this.newsService.getAdminNews().subscribe({
      next: (result) => {
        this.newsArticles = result.items.sort(
          (a, b) =>
            new Date(b.publishDate).getTime() -
            new Date(a.publishDate).getTime()
        );
      },
      error: (err) => {
        logError('Error fetching news:', err);
      },
    });
  }

  openAddModal(): void {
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
        alert(this.t('adminImageUploadError'));
        return;
      }

      this.selectedFile = file;
      try {
        this.formData.image = await this.storageService.imageToBase64(file);
      } catch (error) {
        logError('Error converting image:', error);
        alert(this.t('adminImageUploadError'));
      }
    }
  }

  saveArticle(): void {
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
      alert(this.t('adminRequiredImage'));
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
        },
        error: (err) => {
          logError('Error updating news', err);
          alert(this.t('adminNewsUpdateError'));
        },
      });
    } else {
      this.newsService.createNews(formData).subscribe({
        next: () => {
          this.loadNews();
          this.closeModal();
        },
        error: (err) => {
          logError('Error creating news', err);
          alert(this.t('adminNewsCreateError'));
        },
      });
    }
  }

  deleteArticle(article: NewsArticle): void {
    if (confirm(this.t('adminDeleteArticleConfirm').replace('{name}', article.title))) {
      if (article.id) {
        this.newsService.deleteNews(article.id).subscribe({
          next: () => {
            this.loadNews();
          },
          error: (err) => {
            logError('Error deleting news', err);
            alert(this.t('adminNewsDeleteError'));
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
