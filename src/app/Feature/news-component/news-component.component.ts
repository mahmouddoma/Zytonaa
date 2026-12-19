import { Component, OnDestroy, OnInit, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, catchError, of, switchMap, takeUntil } from 'rxjs';
import { NewsService } from '../../shared/services/news/news.service';
import { NewsArticle, PagedResult } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { SectionNavigationService } from '../../shared/services/navigation/section-navigation.service';
import { applyImageFallback } from '../../shared/utils/main-info.helper';
import { logError } from '../../shared/utils/logger';

@Component({
  selector: 'app-news-component',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './news-component.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './news-component.component.css',
})
export class NewsComponentComponent implements OnInit, OnDestroy {
  readonly fallbackNewsImage = 'assets/images/profilePic.png';

  newsArticles: NewsArticle[] = [];
  selectedArticle: NewsArticle | null = null;
  loading = false;
  loadError = false;
  detailsLoading = false;
  page = 1;
  readonly pageSize = 6;
  totalCount = 0;
  private readonly destroy$ = new Subject<void>();
  private readonly pageTrigger$ = new Subject<number>();
  private readonly detailsTrigger$ = new Subject<string>();
  private readonly detailsCancel$ = new Subject<void>();
  private closeAfterOpening = false;

  constructor(
    private newsService: NewsService,
    public languageService: LanguageService,
    private sectionNav: SectionNavigationService
  ) {}

  ngOnInit(): void {
    this.pageTrigger$
      .pipe(
        switchMap((page) => {
          this.loading = true;
          this.loadError = false;
          return this.newsService.getNewsPage(page, this.pageSize).pipe(
            catchError((err) => {
              logError('Error fetching news:', err);
              return of(null);
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((result: PagedResult<NewsArticle> | null) => {
        this.loading = false;
        if (!result) {
          this.loadError = true;
          return;
        }
        this.newsArticles = [...result.items].sort(
          (a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
        );
        this.totalCount = result.totalCount;
      });

    this.detailsTrigger$
      .pipe(
        switchMap((id) =>
          this.newsService.getNewsDetails(id).pipe(
            takeUntil(this.detailsCancel$),
            catchError((err) => {
              logError('Error fetching news details:', err);
              return of(null);
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((details) => {
        if (details) this.selectedArticle = details;
        this.detailsLoading = false;
      });

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const hadSelection = !!this.selectedArticle;
        this.cancelDetails();
        this.selectedArticle = null;
        if (hadSelection) {
          this.closeAfterOpening = true;
          this.closeModal();
        }
        this.loadNews();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadNews(): void {
    this.pageTrigger$.next(this.page);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }

  get featuredArticle(): NewsArticle | null {
    return this.newsArticles[0] ?? null;
  }

  get regularArticles(): NewsArticle[] {
    return this.newsArticles.slice(1);
  }

  get sideArticles(): NewsArticle[] {
    return this.regularArticles.slice(0, 2);
  }

  get bottomArticles(): NewsArticle[] {
    return this.regularArticles.slice(2);
  }

  get forwardArrowIcon(): string {
    return this.languageService.language === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right';
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadNews();
    this.sectionNav.scrollToSection('news');
  }

  @HostListener('document:hide.bs.modal', ['$event'])
  onModalHide(event: Event): void {
    if ((event.target as HTMLElement | null)?.id !== 'newsDetailsModal') return;
    this.closeAfterOpening = false;
    this.cancelDetails();
  }

  @HostListener('document:shown.bs.modal', ['$event'])
  onModalShown(event: Event): void {
    if ((event.target as HTMLElement | null)?.id === 'newsDetailsModal' && this.closeAfterOpening) {
      this.closeModal();
    }
  }

  private closeModal(): void {
    if (typeof document !== 'undefined') {
      document.querySelector<HTMLButtonElement>('#newsDetailsModal .btn-close')?.click();
    }
  }

  private cancelDetails(): void {
    this.detailsCancel$.next();
    this.detailsLoading = false;
  }

  openDetails(article: NewsArticle): void {
    this.closeAfterOpening = false;
    this.cancelDetails();
    this.selectedArticle = article;
    if (!article.id) return;

    this.detailsLoading = true;
    this.detailsTrigger$.next(article.id);
  }

  /** Locale-aware date formatting that follows the active UI language. */
  formatDate(value: Date | string | null | undefined): string {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const locale = this.languageService.language === 'ar' ? 'ar-EG' : 'en-US';
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  }

  useFallbackImage(event: Event): void {
    applyImageFallback(event, this.fallbackNewsImage);
  }

  imageSource(article: NewsArticle | null | undefined): string {
    return article?.image || article?.imageUrl || this.fallbackNewsImage;
  }

  articleExcerpt(article: NewsArticle | null | undefined, limit = 150): string {
    const content = article?.content?.trim() ?? '';
    if (content.length <= limit) return content;
    return `${content.slice(0, limit).trim()}…`;
  }

  trackByArticle(_: number, article: NewsArticle): string {
    return article.id ?? `${article.title}-${article.publishDate}`;
  }
}
