import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ToastService } from './toast.service';
import { CartService } from './cart.service';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);
  private cartService = inject(CartService);
  private base = environment.apiUrl;

  currentUser = signal<User | null>(null);
  
  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (userStr && token) {
      try {
        this.currentUser.set(JSON.parse(userStr));
        this.cartService.setAuthenticated(true);
      } catch (e) {
        this.logout();
      }
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  login(credentials: any): Observable<any> {
    return this.http.post<{ user: User, token: string }>(`${this.base}/users/login`, credentials).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
        this.cartService.setAuthenticated(true);
        this.toast.success('Sesión iniciada correctamente');
      }),
      catchError(err => {
        this.toast.error(err.error?.error || 'Error al iniciar sesión');
        throw err;
      })
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post<{ user: User, token: string }>(`${this.base}/users`, userData).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
        this.cartService.setAuthenticated(true);
        this.toast.success('Registro completado exitosamente');
      }),
      catchError(err => {
        this.toast.error(err.error?.error || 'Error en el registro');
        throw err;
      })
    );
  }

  updateProfile(userData: any): Observable<any> {
    const user = this.currentUser();
    if (!user) return of(null);
    
    return this.http.put<User>(`${this.base}/users/${user.id}`, userData).pipe(
      tap(updatedUser => {
        localStorage.setItem('user', JSON.stringify(updatedUser));
        this.currentUser.set(updatedUser);
        this.toast.success('Perfil actualizado correctamente');
      }),
      catchError(err => {
        this.toast.error(err.error?.error || 'Error al actualizar el perfil');
        throw err;
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.cartService.setAuthenticated(false);
    this.toast.info('Sesión cerrada');
    this.router.navigate(['/']);
  }
}
