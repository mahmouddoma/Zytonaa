import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Product } from '../../models/admin/admin.models';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly STORAGE_KEY = 'zytonaa_products';
  private http = inject(HttpClient);

  getProducts(): Observable<Product[]> {
    return of(this.readProducts());
  }

  createProduct(formData: FormData): Observable<any> {
    return from(
      this.productFromFormData(formData).then((product) => {
        const products = this.readProducts();
        product.id = this.nextId(products);
        products.push(product);
        this.saveProducts(products);
        return product;
      })
    );
  }

  getProductById(id: any): Observable<any> {
    return of(this.readProducts().find((product) => product.id == id));
  }

  updateProduct(id: any, formData: FormData): Observable<any> {
    return from(
      this.productFromFormData(formData, this.readProducts().find((p) => p.id == id)).then(
        (product) => {
          const products = this.readProducts();
          const index = products.findIndex((item) => item.id == id);
          if (index !== -1) {
            products[index] = { ...product, id: Number(id) };
            this.saveProducts(products);
            return products[index];
          }
          throw new Error('Product not found');
        }
      )
    );
  }

  deleteProduct(id: any): Observable<any> {
    const products = this.readProducts().filter((product) => product.id != id);
    this.saveProducts(products);
    return of({ success: true });
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  private readProducts(): Product[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.defaultProducts();
    }

    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored).map((item: any) => this.normalizeProduct(item));
      } catch {
        localStorage.removeItem(this.STORAGE_KEY);
      }
    }

    const defaults = this.defaultProducts();
    this.saveProducts(defaults);
    return defaults;
  }

  private saveProducts(products: Product[]): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
    }
  }

  private normalizeProduct(item: any): Product {
    return {
      id: Number(item.id ?? item.productId ?? Date.now()),
      name: item.name ?? item.Name ?? '',
      desc: item.desc ?? item.description ?? item.Description ?? '',
      img:
        item.img ??
        item.image ??
        item.imageUrl ??
        item.ImageUrl ??
        item.path ??
        '',
    };
  }

  private async productFromFormData(
    formData: FormData,
    current?: Product
  ): Promise<Product> {
    const image = formData.get('Image');
    return {
      id: current?.id ?? 0,
      name: String(formData.get('Name') ?? current?.name ?? ''),
      desc: String(formData.get('Description') ?? current?.desc ?? ''),
      img:
        image instanceof File && image.size > 0
          ? await this.fileToDataUrl(image)
          : current?.img ?? '',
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

  private nextId(products: Product[]): number {
    return products.length ? Math.max(...products.map((item) => item.id)) + 1 : 1;
  }

  private defaultProducts(): Product[] {
    return [
      {
        id: 1,
        name: 'Omega K',
        desc: 'High potassium formula for fruit sizing, color, and crop quality.',
        img: 'assets/images/OmegaK.png',
      },
      {
        id: 2,
        name: 'True P-K',
        desc: 'Liquid phosphorus and potassium for flowering, setting, and sizing stages.',
        img: 'assets/images/truep-k.png',
      },
      {
        id: 3,
        name: 'Zayto Zinc',
        desc: 'Fast absorbed zinc support for healthy growth and balanced plant hormones.',
        img: 'assets/images/zayto-zinc.png',
      },
      {
        id: 4,
        name: 'Zayto Cal',
        desc: 'Calcium with boron to strengthen cell walls and improve fruit firmness.',
        img: 'assets/images/zayto-cal.png',
      },
      {
        id: 5,
        name: 'Vita Max',
        desc: 'Seaweed and amino support for stress tolerance and active vegetative growth.',
        img: 'assets/images/vita-max.png',
      },
      {
        id: 6,
        name: 'White Roots',
        desc: 'Root activation product that supports absorption and early establishment.',
        img: 'assets/images/white-roots.png',
      },
    ];
  }
}
