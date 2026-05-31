import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NewsService } from '../../shared/services/news/news.service';
import { NewsArticle } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-news-component',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './news-component.component.html',
  styleUrl: './news-component.component.css',
})
export class NewsComponentComponent implements OnInit {
  newsArticles: NewsArticle[] = [];
  loading = false;
  page = 1;
  pageSize = 6;
  totalCount = 0;

  constructor(private newsService: NewsService) {}

  ngOnInit(): void {
    this.loadNews();
  }

  loadNews(): void {
    this.loading = true;
    this.newsService.getNewsPage(this.page, this.pageSize).subscribe({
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
        console.error('Error fetching news:', err);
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
