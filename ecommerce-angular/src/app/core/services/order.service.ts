import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ToastService } from './toast.service';
import { CartItem } from './cart.service';

export interface Order {
  id: string;
  status: string;
  total: number;
  created_at: string;
  items: {
    product_name: string;
    quantity: number;
    price: number;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private base = environment.apiUrl;

  getOrders(): Observable<{ orders: Order[] }> {
    return this.http.get<{ orders: Order[] }>(`${this.base}/orders`).pipe(
      catchError(err => {
        this.toast.error('Error al cargar las órdenes');
        throw err;
      })
    );
  }

  getOrderById(id: number | string): Observable<Order> {
    return this.http.get<Order>(`${this.base}/orders/${id}`).pipe(
      catchError(err => {
        this.toast.error('Error al cargar la orden');
        throw err;
      })
    );
  }

  createOrder(items: CartItem[], total: number): Observable<{ message: string, order: Order }> {
    // Transform items to the format expected by the backend
    const orderItems = items.map(item => ({
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price
    }));

    return this.http.post<{ message: string, order: Order }>(`${this.base}/orders`, { items: orderItems, total }).pipe(
      tap(() => this.toast.success('Orden creada exitosamente')),
      catchError(err => {
        this.toast.error('Error al crear la orden');
        throw err;
      })
    );
  }
}
