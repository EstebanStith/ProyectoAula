// product.service.ts — Conecta con el backend real en lugar de mock-data
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

// ─── Interfaces que mapean la respuesta del backend ───────────────────────────

export interface Category {
  id: string | number;
  name: string;
  slug?: string;
  image: string;
}

export interface Review {
  user: string;
  rating: number;
  comment: string;
}

export interface Variant {
  id?: number;
  name: string;
  options: string[];
}

export interface Product {
  id: string | number;
  name: string;
  category: string;
  category_id?: string | number;
  brand: string;
  price: number;
  description: string;
  features: string[];
  stock: number;
  images: string[];
  slug?: string;
  variants?: Variant[];
  reviews: Review[];
  related: string[];
}

// ─── Servicio ─────────────────────────────────────────────────────────────────

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);
  private base = environment.apiUrl;

  // Todos los productos (con filtros opcionales)
  getProducts(filters?: { category?: string; search?: string }): Observable<Product[]> {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.search)   params = params.set('search',   filters.search);

    return this.http.get<{ data: Product[] }>(`${this.base}/products`, { params }).pipe(
      map(res => res.data),
      catchError(err => {
        console.error('Error cargando productos:', err);
        return of([]);
      })
    );
  }

  // Un producto por ID con variantes, reseñas y relacionados
  getProductById(id: string | number): Observable<Product | undefined> {
    return this.http.get<Product>(`${this.base}/products/${id}`).pipe(
      catchError(err => {
        console.error('Error cargando producto:', err);
        return of(undefined);
      })
    );
  }

  // Categorías desde la BD
  getCategories(): Observable<Category[]> {
    return this.http.get<{ data: Category[] }>(`${this.base}/categories`).pipe(
      map(res => res.data),
      catchError(err => {
        console.error('Error cargando categorías:', err);
        return of([]);
      })
    );
  }

  // Primeros 4 productos para la home
  getFeaturedProducts(): Observable<Product[]> {
    return this.http.get<{ data: Product[] }>(`${this.base}/products/featured`).pipe(
      map(res => res.data),
      catchError(err => {
        console.error('Error cargando productos destacados:', err);
        return of([]);
      })
    );
  }

  // Productos relacionados (requiere que el producto tenga su array related ya resuelto)
  getRelatedProducts(product: Product): Observable<Product[]> {
    if (!product.related || product.related.length === 0) return of([]);
    // Pedimos cada uno y combinamos
    const requests = product.related.map(id =>
      this.http.get<Product>(`${this.base}/products/${id}`).pipe(
        catchError(() => of(null))
      )
    );
    // Usar forkJoin si quieres todos en paralelo (importar forkJoin si es necesario)
    // Por ahora devolvemos vacío para que no falle si los IDs no coinciden aún
    return of([]);
  }
}
