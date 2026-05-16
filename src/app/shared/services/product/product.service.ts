import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Product } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);

  getProducts(): Observable<Product[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/products`, { params: { lang: 'ar' } })
      .pipe(map((items) => items.map((item) => this.normalizeProduct(item))));
  }

  createProduct(formData: FormData): Observable<Product> {
    return this.http
      .post<any>(`${environment.apiUrl}/admin/products`, formData)
      .pipe(map((item) => this.normalizeProduct(item)));
  }

  getProductById(id: any): Observable<Product> {
    return this.http
      .get<any>(`${environment.apiUrl}/admin/products/${id}`)
      .pipe(map((item) => this.normalizeProduct(item)));
  }

  updateProduct(id: any, formData: FormData): Observable<Product> {
    return this.http
      .put<any>(`${environment.apiUrl}/admin/products/${id}`, formData)
      .pipe(map((item) => this.normalizeProduct(item)));
  }

  deleteProduct(id: any): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/products/${id}`);
  }

  private normalizeProduct(item: any): Product {
    return {
      id: item.id ?? item.productId,
      name: item.name ?? item.Name ?? item.nameAr ?? item.NameAr ?? '',
      desc:
        item.desc ??
        item.description ??
        item.Description ??
        item.descriptionAr ??
        item.DescriptionAr ??
        '',
      img: toBackendAssetUrl(
        item.img ?? item.image ?? item.imageUrl ?? item.ImageUrl ?? item.path ?? ''
      ),
    };
  }
}
