import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { NewsService } from '../../shared/services/news/news.service';
import { NewsArticle } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { logError } from '../../shared/utils/logger';

@Component({
  selector: 'app-news-component',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './news-component.component.html',
  styleUrl: './news-component.component.css',
})
export class NewsComponentComponent implements OnInit, OnDestroy {
  newsArticles: NewsArticle[] = [];
  loading = false;
  page = 1;
  pageSize = 6;
  totalCount = 0;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private newsService: NewsService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadNews());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadNews(): void {
    this.loading = true;
    this.newsService
      .getNewsPage(this.page, this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.newsArticles = result.items.sort(
            (a, b) =>
              new Date(b.publishDate).getTime() -
              new Date(a.publishDate).getTime()
          );
          this.totalCount = result.totalCount;
          this.loading = false;
        },
        error: (err) => {
          logError('Error fetching news:', err);
          this.loading = false;
        },
      });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadNews();
  }
}
