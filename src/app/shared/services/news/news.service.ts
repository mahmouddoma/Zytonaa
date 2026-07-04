import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { NewsAdminDto, NewsArticle, PagedResult } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';
import { LanguageService } from '../language/language.service';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  private http = inject(HttpClient);
  private languageService = inject(LanguageService);

  getNews(): Observable<NewsArticle[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/news`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((items) => items.map((item) => this.normalizeArticle(item))));
  }

  getNewsPage(page = 1, pageSize = 6): Observable<PagedResult<NewsArticle>> {
    return this.http
      .get<PagedResult<any>>(`${environment.apiUrl}/news`, {
        params: { lang: this.languageService.language, paged: true, page, pageSize },
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizeArticle(item)),
        }))
      );
  }

  getNewsDetails(id: string): Observable<NewsArticle> {
    return this.http
      .get<any>(`${environment.apiUrl}/news/${id}`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((item) => this.normalizeArticle(item)));
  }

  getAdminNews(page = 1, pageSize = 200, search = ''): Observable<PagedResult<NewsArticle>> {
    const params: Record<string, string | number> = { page, pageSize };
    if (search.trim()) params['search'] = search.trim();

    return this.http
      .get<PagedResult<NewsAdminDto>>(`${environment.apiUrl}/admin/news`, {
        params,
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizeArticle(item)),
        }))
      );
  }

  createNews(formData: FormData): Observable<NewsArticle> {
    return this.http
      .post<any>(`${environment.apiUrl}/admin/news`, formData)
      .pipe(map((item) => this.normalizeArticle(item)));
  }

  getNewsById(id: any): Observable<NewsArticle> {
    return this.http
      .get<any>(`${environment.apiUrl}/admin/news/${id}`)
      .pipe(map((item) => this.normalizeArticle(item)));
  }

  updateNews(id: any, formData: FormData): Observable<NewsArticle> {
    return this.http
      .put<any>(`${environment.apiUrl}/admin/news/${id}`, formData)
      .pipe(map((item) => this.normalizeArticle(item)));
  }

  deleteNews(id: any): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/news/${id}`);
  }

  private normalizeArticle(item: any): NewsArticle {
    const titleAr = item.titleAr ?? item.TitleAr ?? item.title ?? item.Title ?? '';
    const titleEn = item.titleEn ?? item.TitleEn ?? null;
    const contentAr =
      item.contentAr ??
      item.ContentAr ??
      item.content ??
      item.Content ??
      '';
    const contentEn = item.contentEn ?? item.ContentEn ?? null;

    return {
      id: item.id ?? item.newsId,
      title: item.title ?? item.Title ?? this.pickLocalized(titleAr, titleEn),
      content: item.content ?? item.Content ?? this.pickLocalized(contentAr, contentEn),
      image: toBackendAssetUrl(item.image ?? item.imageUrl ?? item.ImageUrl ?? ''),
      publishDate: item.publishDate ?? item.publishDateUtc ?? item.createdAt ?? new Date(),
      author: item.author ?? item.Author ?? 'Admin',
      titleAr,
      titleEn,
      contentAr,
      contentEn,
      imageUrl: toBackendAssetUrl(item.imageUrl ?? item.ImageUrl ?? item.image ?? ''),
      publishDateUtc: item.publishDateUtc ?? item.PublishDateUtc,
      isPublished: item.isPublished ?? item.IsPublished ?? true,
      createdAtUtc: item.createdAtUtc ?? item.CreatedAtUtc,
      updatedAtUtc: item.updatedAtUtc ?? item.UpdatedAtUtc,
    };
  }

  private pickLocalized(ar?: string | null, en?: string | null): string {
    return this.languageService.language === 'en' ? en || ar || '' : ar || en || '';
  }
}
