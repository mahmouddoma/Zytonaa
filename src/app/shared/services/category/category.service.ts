import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Category } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);

  getCategories(): Observable<Category[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/categories`, { params: { lang: 'ar' } })
      .pipe(map((items) => items.map((item) => this.normalizeCategory(item))));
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

    return {
      id: item.id ?? item.categoryId,
      name: item.name ?? item.Name ?? item.nameAr ?? item.NameAr ?? '',
      img: image,
      imageUrl: image,
      size: item.size ?? item.Size ?? 'small',
      displayOrder: item.displayOrder ?? item.DisplayOrder,
      isActive: item.isActive ?? item.IsActive ?? true,
    };
  }
}
