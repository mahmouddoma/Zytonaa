import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Category, CategoryAdminDto, PagedResult } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';
import { LanguageService } from '../language/language.service';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);
  private languageService = inject(LanguageService);

  getCategories(): Observable<Category[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/categories`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((items) => items.map((item) => this.normalizeCategory(item))));
  }

  getCategoriesPage(page = 1, pageSize = 12): Observable<PagedResult<Category>> {
    return this.http
      .get<PagedResult<any>>(`${environment.apiUrl}/categories`, {
        params: { lang: this.languageService.language, paged: true, page, pageSize },
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizeCategory(item)),
        }))
      );
  }

  getCategoryDetails(id: string): Observable<Category> {
    return this.http
      .get<any>(`${environment.apiUrl}/categories/${id}`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((item) => this.normalizeCategory(item)));
  }

  getAdminCategories(page = 1, pageSize = 200, search = ''): Observable<PagedResult<Category>> {
    const params: Record<string, string | number> = { page, pageSize };
    if (search.trim()) params['search'] = search.trim();

    return this.http
      .get<PagedResult<CategoryAdminDto>>(`${environment.apiUrl}/admin/categories`, {
        params,
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizeCategory(item)),
        }))
      );
  }

  getAllAdminCategories(): Observable<Category[]> {
    return this.getAdminCategories(1, 200).pipe(
      expand(result => result.page * result.pageSize < result.totalCount
        ? this.getAdminCategories(result.page + 1, 200) : EMPTY),
      reduce((items, result) => items.concat(result.items), [] as Category[])
    );
  }

  createCategory(formData: FormData): Observable<Category> {
    return this.http
      .post<any>(`${environment.apiUrl}/admin/categories`, formData)
      .pipe(map((item) => this.normalizeCategory(item)));
  }

  getCategoryById(id: any): Observable<Category> {
    return this.http
      .get<any>(`${environment.apiUrl}/admin/categories/${id}`)
      .pipe(map((item) => this.normalizeCategory(item)));
  }

  updateCategory(id: any, formData: FormData): Observable<Category> {
    return this.http
      .put<any>(`${environment.apiUrl}/admin/categories/${id}`, formData)
      .pipe(map((item) => this.normalizeCategory(item)));
  }

  deleteCategory(id: any): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/categories/${id}`);
  }

  private normalizeCategory(item: any): Category {
    const image = toBackendAssetUrl(
      item.img ?? item.imageUrl ?? item.ImageUrl ?? item.image ?? ''
    );
    const nameAr = item.nameAr ?? item.NameAr ?? item.name ?? item.Name ?? '';
    const nameEn = item.nameEn ?? item.NameEn ?? null;

    return {
      id: item.id ?? item.categoryId,
      name: item.name ?? item.Name ?? this.pickLocalized(nameAr, nameEn),
      img: image,
      imageUrl: image,
      size: item.size ?? item.Size ?? 'small',
      displayOrder: item.displayOrder ?? item.DisplayOrder,
      isActive: item.isActive ?? item.IsActive ?? true,
      nameAr,
      nameEn,
      createdAtUtc: item.createdAtUtc ?? item.CreatedAtUtc,
      updatedAtUtc: item.updatedAtUtc ?? item.UpdatedAtUtc,
    };
  }

  private pickLocalized(ar?: string | null, en?: string | null): string {
    return this.languageService.language === 'en' ? en || ar || '' : ar || en || '';
  }
}
