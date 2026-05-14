import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap, of, delay } from 'rxjs';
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
  private useMockOrders = true; // Cambiar a false cuando backend esté listo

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
    // MOCK: Respuesta simulada local (cambiar useMockOrders = false cuando backend esté listo)
    if (this.useMockOrders) {
      const mockOrder: Order = {
        id: 'ORD-' + Math.floor(Math.random() * 1000000),
        status: 'pending',
        total: total,
        created_at: new Date().toISOString(),
        items: items.map(item => ({
          product_name: item.name,
          quantity: item.quantity,
          price: item.price
        }))
      };

      return of({ message: '¡Pedido confirmado! Tu orden ha sido recibida.', order: mockOrder }).pipe(
        delay(500), // Simular delay de red
        tap(() => this.toast.success('¡Pedido confirmado! Tu orden ha sido recibida.'))
      );
    }

    // Código real del backend (cuando esté listo)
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
