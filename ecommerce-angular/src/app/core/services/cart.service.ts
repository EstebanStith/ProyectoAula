import { Injectable, inject, signal, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, tap, forkJoin } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product } from './product.service';
import { ToastService } from './toast.service';

export interface CartItem {
  id: number;          // cart_items.id en BD, o id temporal para guest
  product_id: number | string;
  name: string;
  price: number;
  brand: string;
  stock: number;
  quantity: number;
  images: string[];
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http    = inject(HttpClient);
  private toast   = inject(ToastService);
  private base    = environment.apiUrl;

  cartItems = signal<CartItem[]>([]);
  private isAuthenticated = false;

  constructor() {
    this.loadGuestCart();

    // Effect to automatically save guest cart to localStorage when it changes
    effect(() => {
      if (!this.isAuthenticated) {
        localStorage.setItem('guest_cart', JSON.stringify(this.cartItems()));
      }
    });
  }

  private loadGuestCart() {
    const saved = localStorage.getItem('guest_cart');
    if (saved) {
      try {
        this.cartItems.set(JSON.parse(saved));
      } catch (e) {
        this.cartItems.set([]);
      }
    }
  }

  setAuthenticated(isAuthenticated: boolean) {
    this.isAuthenticated = isAuthenticated;
    if (isAuthenticated) {
      this.migrateGuestCart();
    } else {
      this.cartItems.set([]);
      localStorage.removeItem('guest_cart');
    }
  }

  private migrateGuestCart() {
    const guestCart = this.cartItems();
    if (guestCart.length > 0) {
      const requests = guestCart.map(item => 
        this.http.post<CartItem>(`${this.base}/cart`, {
          product_id: item.product_id,
          quantity: item.quantity
        }).pipe(catchError(() => of(null)))
      );
      
      forkJoin(requests).subscribe(() => {
        localStorage.removeItem('guest_cart');
        this.loadCartFromApi();
      });
    } else {
      this.loadCartFromApi();
    }
  }

  loadCartFromApi(): void {
    if (!this.isAuthenticated) return;
    this.http.get<{ data: CartItem[] }>(`${this.base}/cart`).pipe(
      catchError(err => {
        this.toast.error('Error cargando carrito');
        return of({ data: [] });
      })
    ).subscribe(res => {
      this.cartItems.set(res.data);
    });
  }

  addToCart(product: Product, quantity: number = 1): void {
    if (!this.isAuthenticated) {
      const current  = this.cartItems();
      const existing = current.find(i => String(i.product_id) === String(product.id));
      if (existing) {
        this.cartItems.update(items => items.map(i =>
          String(i.product_id) === String(product.id)
            ? { ...i, quantity: i.quantity + quantity }
            : i
        ));
      } else {
        const guestItem: CartItem = {
          id: Date.now(),
          product_id: product.id,
          name: product.name,
          price: product.price,
          brand: product.brand,
          stock: product.stock,
          quantity,
          images: product.images,
        };
        this.cartItems.update(items => [...items, guestItem]);
      }
      this.toast.success('Producto añadido al carrito');
      return;
    }

    this.http.post<CartItem>(`${this.base}/cart`, {
      product_id: product.id,
      quantity,
    }).pipe(
      tap(() => this.toast.success('Producto añadido al carrito')),
      catchError(err => { 
        this.toast.error('Error agregando al carrito'); 
        return of(null); 
      })
    ).subscribe(() => this.loadCartFromApi());
  }

  removeFromCart(cartItemId: number | string): void {
    if (this.isAuthenticated) {
      this.http.delete(`${this.base}/cart/${cartItemId}`).pipe(
        tap(() => this.toast.info('Producto eliminado del carrito')),
        catchError(err => { 
          this.toast.error('Error eliminando del carrito'); 
          return of(null); 
        })
      ).subscribe(() => this.loadCartFromApi());
    } else {
      this.cartItems.update(items => items.filter(i => i.id !== cartItemId));
      this.toast.info('Producto eliminado del carrito');
    }
  }

  updateQuantity(cartItemId: number | string, quantity: number): void {
    if (this.isAuthenticated) {
      this.http.put(`${this.base}/cart/${cartItemId}`, { quantity }).pipe(
        catchError(err => { 
          this.toast.error('Error actualizando cantidad'); 
          return of(null); 
        })
      ).subscribe(() => this.loadCartFromApi());
    } else {
      this.cartItems.update(items => items.map(i =>
        i.id === cartItemId ? { ...i, quantity: Math.max(1, quantity) } : i
      ));
    }
  }

  clearCart(): void {
    if (this.isAuthenticated) {
      this.http.delete(`${this.base}/cart/clear/all`).pipe(
        tap(() => this.toast.info('Carrito vaciado')),
        catchError(err => { 
          this.toast.error('Error al vaciar carrito'); 
          return of(null); 
        })
      ).subscribe(() => this.cartItems.set([]));
    } else {
      this.cartItems.set([]);
      this.toast.info('Carrito vaciado');
    }
  }

  getSubtotal(): number {
    return this.cartItems().reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getTax(): number {
    return this.getSubtotal() * 0.19;
  }

  getTotal(): number {
    return this.getSubtotal() + this.getTax();
  }

  getCartCount(): number {
    return this.cartItems().reduce((count, item) => count + item.quantity, 0);
  }
}
