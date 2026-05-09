import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { NewsArticle } from '../../models/admin/admin.models';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  private readonly STORAGE_KEY = 'zytonaa_news';
  private http = inject(HttpClient);

  getNews(): Observable<NewsArticle[]> {
    return of(this.readNews());
  }

  createNews(formData: FormData): Observable<any> {
    return from(
      this.articleFromFormData(formData).then((article) => {
        const news = this.readNews();
        article.id = this.nextId();
        article.publishDate = new Date();
        news.push(article);
        this.saveNews(news);
        return article;
      })
    );
  }

  getNewsById(id: any): Observable<any> {
    return of(this.readNews().find((article) => article.id == id));
  }

  updateNews(id: any, formData: FormData): Observable<any> {
    return from(
      this.articleFromFormData(
        formData,
        this.readNews().find((article) => article.id == id)
      ).then((article) => {
        const news = this.readNews();
        const index = news.findIndex((item) => item.id == id);
        if (index !== -1) {
          news[index] = { ...article, id };
          this.saveNews(news);
          return news[index];
        }
        throw new Error('Article not found');
      })
    );
  }

  deleteNews(id: any): Observable<any> {
    const news = this.readNews().filter((article) => article.id != id);
    this.saveNews(news);
    return of({ success: true });
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  private readNews(): NewsArticle[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.defaultNews();
    }

    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored).map((item: any) => this.normalizeArticle(item));
      } catch {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    }

    const defaults = this.defaultNews();
    this.saveNews(defaults);
    return defaults;
  }

  private saveNews(news: NewsArticle[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(news));
    }
  }

  private normalizeArticle(item: any): NewsArticle {
    return {
      id: item.id ?? item.newsId ?? this.nextId(),
      title: item.title ?? item.Title ?? '',
      content: item.content ?? item.Content ?? '',
      image: item.image ?? item.imageUrl ?? item.ImageUrl ?? '',
      publishDate: item.publishDate ?? item.createdAt ?? new Date(),
      author: item.author ?? item.Author ?? 'Admin',
    };
  }

  private async articleFromFormData(
    formData: FormData,
    current?: NewsArticle
  ): Promise<NewsArticle> {
    const image = formData.get('Image');
    return {
      id: current?.id,
      title: String(formData.get('Title') ?? current?.title ?? ''),
      content: String(formData.get('Content') ?? current?.content ?? ''),
      image:
        image instanceof File && image.size > 0
          ? await this.fileToDataUrl(image)
          : current?.image ?? '',
      publishDate: current?.publishDate ?? new Date(),
      author: String(formData.get('Author') ?? current?.author ?? 'Admin'),
    };
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  private nextId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  private defaultNews(): NewsArticle[] {
    return [
      {
        id: 'news-1',
        title: 'Seasonal nutrition programs are ready',
        content:
          'Prepare your crop plan with balanced fertilization programs and follow-up recommendations for each growth stage.',
        image: 'assets/images/1765891283736.jpg',
        publishDate: new Date(),
        author: 'Admin',
      },
    ];
  }
}
