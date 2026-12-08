import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PagedResult, Product, ProductAdminDto } from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';
import { LanguageService } from '../language/language.service';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private languageService = inject(LanguageService);

  getProducts(): Observable<Product[]> {
    return this.http
      .get<any[]>(`${environment.apiUrl}/products`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((items) => items.map((item) => this.normalizeProduct(item))));
  }

  getProductsPage(page = 1, pageSize = 12, search = ''): Observable<PagedResult<Product>> {
    return this.http
      .get<PagedResult<any>>(`${environment.apiUrl}/products`, {
        params: { lang: this.languageService.language, paged: true, page, pageSize, search: search.trim() },
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizeProduct(item)),
        }))
      );
  }

  getProductDetails(id: string): Observable<Product> {
    return this.http
      .get<any>(`${environment.apiUrl}/products/${id}`, {
        params: { lang: this.languageService.language },
      })
      .pipe(map((item) => this.normalizeProduct(item)));
  }

  getAdminProducts(page = 1, pageSize = 200, search = ''): Observable<PagedResult<Product>> {
    const params: Record<string, string | number> = { page, pageSize };
    if (search.trim()) params['search'] = search.trim();

    return this.http
      .get<PagedResult<ProductAdminDto>>(`${environment.apiUrl}/admin/products`, {
        params,
      })
      .pipe(
        map((result) => ({
          ...result,
          items: result.items.map((item) => this.normalizeProduct(item)),
        }))
      );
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
    const nameAr = item.nameAr ?? item.NameAr ?? item.name ?? item.Name ?? '';
    const nameEn = item.nameEn ?? item.NameEn ?? null;
    const descriptionAr =
      item.descriptionAr ??
      item.DescriptionAr ??
      item.desc ??
      item.description ??
      item.Description ??
      '';
    const descriptionEn = item.descriptionEn ?? item.DescriptionEn ?? null;

    return {
      id: item.id ?? item.productId,
      name: item.name ?? item.Name ?? this.pickLocalized(nameAr, nameEn),
      desc: item.desc ?? item.description ?? item.Description ?? this.pickLocalized(descriptionAr, descriptionEn),
      img: toBackendAssetUrl(
        item.img ?? item.image ?? item.imageUrl ?? item.ImageUrl ?? item.path ?? ''
      ),
      categoryId: item.categoryId ?? item.CategoryId,
      nameAr,
      nameEn,
      descriptionAr,
      descriptionEn,
      imageUrl: toBackendAssetUrl(item.imageUrl ?? item.ImageUrl ?? item.img ?? ''),
      displayOrder: item.displayOrder ?? item.DisplayOrder,
      isActive: item.isActive ?? item.IsActive ?? true,
      createdAtUtc: item.createdAtUtc ?? item.CreatedAtUtc,
      updatedAtUtc: item.updatedAtUtc ?? item.UpdatedAtUtc,
    };
  }

  private pickLocalized(ar?: string | null, en?: string | null): string {
    return this.languageService.language === 'en' ? en || ar || '' : ar || en || '';
  }
}
