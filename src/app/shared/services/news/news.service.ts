import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { NewsArticle } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  private http = inject(HttpClient);

  getNews(): Observable<NewsArticle[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/news`, { params: { lang: 'ar' } })
      .pipe(map((items) => items.map((item) => this.normalizeArticle(item))));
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
    return {
      id: item.id ?? item.newsId,
      title: item.title ?? item.Title ?? item.titleAr ?? item.TitleAr ?? '',
      content:
        item.content ??
        item.Content ??
        item.contentAr ??
        item.ContentAr ??
        '',
      image: toBackendAssetUrl(item.image ?? item.imageUrl ?? item.ImageUrl ?? ''),
      publishDate: item.publishDate ?? item.publishDateUtc ?? item.createdAt ?? new Date(),
      author: item.author ?? item.Author ?? 'Admin',
    };
  }
}
