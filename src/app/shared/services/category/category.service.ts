import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Category } from '../../models/admin/admin.models';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly STORAGE_KEY = 'zytonaa_categories';
  private http = inject(HttpClient);

  getCategories(): Observable<Category[]> {
    return of(this.readCategories());
  }

  createCategory(formData: FormData): Observable<any> {
    return from(
      this.categoryFromFormData(formData).then((category) => {
        const categories = this.readCategories();
        category.id = this.nextId();
        categories.push(category);
        this.saveCategories(categories);
        return category;
      })
    );
  }

  getCategoryById(id: any): Observable<any> {
    return of(this.readCategories().find((category) => category.id == id));
  }

  updateCategory(id: any, formData: FormData): Observable<any> {
    return from(
      this.categoryFromFormData(
        formData,
        this.readCategories().find((category) => category.id == id)
      ).then((category) => {
        const categories = this.readCategories();
        const index = categories.findIndex((item) => item.id == id);
        if (index !== -1) {
          categories[index] = { ...category, id };
          this.saveCategories(categories);
          return categories[index];
        }
        throw new Error('Category not found');
      })
    );
  }

  deleteCategory(id: any): Observable<any> {
    const categories = this.readCategories().filter((category) => category.id != id);
    this.saveCategories(categories);
    return of({ success: true });
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  private readCategories(): Category[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.defaultCategories();
    }

    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored).map((item: any) => this.normalizeCategory(item));
      } catch {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    }

    const defaults = this.defaultCategories();
    this.saveCategories(defaults);
    return defaults;
  }

  private saveCategories(categories: Category[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(categories));
    }
  }

  private normalizeCategory(item: any): Category {
    return {
      id: item.id ?? item.categoryId ?? this.nextId(),
      name: item.name ?? item.Name ?? '',
      img: item.img ?? item.imageUrl ?? item.ImageUrl ?? item.image ?? '',
      imageUrl: item.imageUrl ?? item.ImageUrl,
      size: item.size ?? item.Size ?? 'small',
      displayOrder: item.displayOrder ?? item.DisplayOrder,
      isActive: item.isActive ?? item.IsActive ?? true,
    };
  }

  private async categoryFromFormData(
    formData: FormData,
    current?: Category
  ): Promise<Category> {
    const image = formData.get('Image');
    const img =
      image instanceof File && image.size > 0
        ? await this.fileToDataUrl(image)
        : current?.img ?? current?.imageUrl ?? '';

    return {
      id: current?.id,
      name: String(formData.get('Name') ?? current?.name ?? ''),
      img,
      imageUrl: img,
      size: String(formData.get('Size') ?? current?.size ?? 'small'),
      isActive: true,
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

  private defaultCategories(): Category[] {
    return [
      {
        id: 'cat-1',
        name: 'Plant Nutrition',
        img: 'assets/images/1765821612465.jpg',
        imageUrl: 'assets/images/1765821612465.jpg',
        size: 'large',
        isActive: true,
      },
      {
        id: 'cat-2',
        name: 'Liquid Fertilizers',
        img: 'assets/images/1765891184328.jpg',
        imageUrl: 'assets/images/1765891184328.jpg',
        size: 'small',
        isActive: true,
      },
      {
        id: 'cat-3',
        name: 'Growth Stimulants',
        img: 'assets/images/1765891268333.jpg',
        imageUrl: 'assets/images/1765891268333.jpg',
        size: 'small',
        isActive: true,
      },
      {
        id: 'cat-4',
        name: 'Soil Solutions',
        img: 'assets/images/1765891276258.jpg',
        imageUrl: 'assets/images/1765891276258.jpg',
        size: 'large',
        isActive: true,
      },
    ];
  }
}
