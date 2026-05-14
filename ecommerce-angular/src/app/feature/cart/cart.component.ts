import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Trash2, ArrowRight, ShoppingBag } from 'lucide-angular';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent {
  readonly TrashIcon = Trash2;
  readonly ArrowRightIcon = ArrowRight;
  readonly ShoppingBagIcon = ShoppingBag;

  cartService = inject(CartService);
  orderService = inject(OrderService);
  authService = inject(AuthService);
  router = inject(Router);
  toast = inject(ToastService);

  cartItems = this.cartService.cartItems;
  subtotal = computed(() => this.cartService.getSubtotal());
  tax = computed(() => this.cartService.getTax());
  total = computed(() => this.cartService.getTotal());

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  }

  updateQuantity(id: number | string, currentQty: number, delta: number) {
    this.cartService.updateQuantity(id, currentQty + delta);
  }

  removeItem(id: number | string) {
    this.cartService.removeFromCart(id);
  }

  onImageError(event: any, itemId: string | number) {
    const img = event.target as HTMLImageElement;
    img.src = `https://picsum.photos/seed/${itemId}/400/400`;
  }

  checkout() {
    if (!this.authService.currentUser()) {
      this.toast.info('Debes iniciar sesión para proceder al pago');
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }

    if (this.cartItems().length === 0) return;
    
    this.router.navigate(['/checkout']);
  }
}
