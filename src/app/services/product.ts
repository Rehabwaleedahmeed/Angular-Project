import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  private apiUrl = 'https://69d10b5590cd06523d5dcb18.mockapi.io/Products';

  // High quality seed data
  private defaultProducts: Product[] = [
    {
      id: '1',
      name: 'Minimalist Mechanical Keyboard',
      price: 1899,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600'
    },
    {
      id: '2',
      name: 'Premium Leather Commuter Bag',
      price: 3450,
      category: 'Accessories',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600'
    },
    {
      id: '3',
      name: 'Noise-Cancelling Wireless Headphones',
      price: 4999,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600'
    },
    {
      id: '4',
      name: 'Ergonomic Mesh Desk Chair',
      price: 8500,
      category: 'Furniture',
      image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?q=80&w=600'
    },
    {
      id: '5',
      name: 'Aesthetic Matte Water Bottle',
      price: 650,
      category: 'Kitchenware',
      image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=600'
    }
  ];

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private getLocalProducts(): Product[] {
    if (!this.isBrowser()) return this.defaultProducts;
    const stored = localStorage.getItem('products');
    if (!stored) {
      localStorage.setItem('products', JSON.stringify(this.defaultProducts));
      return this.defaultProducts;
    }
    return JSON.parse(stored);
  }

  private saveLocalProducts(products: Product[]) {
    if (this.isBrowser()) {
      localStorage.setItem('products', JSON.stringify(products));
    }
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl).pipe(
      tap(products => this.saveLocalProducts(products)),
      catchError(err => {
        console.warn('MockAPI call failed. Falling back to local data.', err.message);
        return of(this.getLocalProducts());
      })
    );
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      catchError(err => {
        console.warn(`MockAPI getProduct failed for ID ${id}. Checking local.`, err.message);
        const local = this.getLocalProducts().find(p => p.id === id);
        if (local) return of(local);
        return throwError(() => new Error('Product not found'));
      })
    );
  }

  addProduct(product: Product): Observable<any> {
    const newProduct = { ...product, id: Date.now().toString() };
    return this.http.post(this.apiUrl, product).pipe(
      tap(() => {
        const list = this.getLocalProducts();
        list.push(newProduct);
        this.saveLocalProducts(list);
      }),
      catchError(err => {
        console.warn('MockAPI addProduct failed. Adding locally.', err.message);
        const list = this.getLocalProducts();
        list.push(newProduct);
        this.saveLocalProducts(list);
        return of(newProduct);
      })
    );
  }

  updateProduct(id: string, product: Product): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, product).pipe(
      tap(() => {
        const list = this.getLocalProducts();
        const idx = list.findIndex(p => p.id === id);
        if (idx > -1) {
          list[idx] = { ...product, id };
          this.saveLocalProducts(list);
        }
      }),
      catchError(err => {
        console.warn(`MockAPI updateProduct failed for ID ${id}. Updating locally.`, err.message);
        const list = this.getLocalProducts();
        const idx = list.findIndex(p => p.id === id);
        if (idx > -1) {
          list[idx] = { ...product, id };
          this.saveLocalProducts(list);
          return of(list[idx]);
        }
        return throwError(() => new Error('Product to update not found'));
      })
    );
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const list = this.getLocalProducts().filter(p => p.id !== id);
        this.saveLocalProducts(list);
      }),
      catchError(err => {
        console.warn(`MockAPI deleteProduct failed for ID ${id}. Deleting locally.`, err.message);
        const list = this.getLocalProducts().filter(p => p.id !== id);
        this.saveLocalProducts(list);
        return of({ id });
      })
    );
  }
}