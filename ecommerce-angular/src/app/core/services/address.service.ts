import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ToastService } from './toast.service';

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  department: string;
  city: string;
  address: string;
  postal_code: string;
  is_default: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AddressService {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private base = environment.apiUrl;

  getAddresses(): Observable<{ data: Address[] }> {
    return this.http.get<{ data: Address[] }>(`${this.base}/addresses`).pipe(
      catchError(err => {
        this.toast.error('Error al cargar las direcciones');
        throw err;
      })
    );
  }

  createAddress(address: Partial<Address>): Observable<Address> {
    return this.http.post<Address>(`${this.base}/addresses`, address).pipe(
      tap(() => this.toast.success('Dirección creada exitosamente')),
      catchError(err => {
        this.toast.error('Error al crear la dirección');
        throw err;
      })
    );
  }

  updateAddress(id: number, address: Partial<Address>): Observable<Address> {
    return this.http.put<Address>(`${this.base}/addresses/${id}`, address).pipe(
      tap(() => this.toast.success('Dirección actualizada')),
      catchError(err => {
        this.toast.error('Error al actualizar la dirección');
        throw err;
      })
    );
  }

  deleteAddress(id: number): Observable<any> {
    return this.http.delete(`${this.base}/addresses/${id}`).pipe(
      tap(() => this.toast.success('Dirección eliminada')),
      catchError(err => {
        this.toast.error('Error al eliminar la dirección');
        throw err;
      })
    );
  }

  setDefaultAddress(id: number): Observable<Address> {
    return this.http.patch<Address>(`${this.base}/addresses/${id}/default`, {}).pipe(
      tap(() => this.toast.success('Dirección predeterminada actualizada')),
      catchError(err => {
        this.toast.error('Error al actualizar la dirección predeterminada');
        throw err;
      })
    );
  }
}
