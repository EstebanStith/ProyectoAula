import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, Check, Package, ArrowRight, ShoppingBag } from 'lucide-angular';
import { OrderService, Order } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, RouterLink],
  providers: [CurrencyPipe],
  templateUrl: './order-confirmation.component.html',
  styleUrls: ['./order-confirmation.component.css']
})
export class OrderConfirmationComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);
  authService = inject(AuthService);
  private currencyPipe = inject(CurrencyPipe);

  orderId = signal<string>('');
  order = signal<Order | null>(null);
  loading = signal(true);

  readonly CheckIcon = Check;
  readonly PackageIcon = Package;
  readonly ArrowRightIcon = ArrowRight;
  readonly ShoppingBagIcon = ShoppingBag;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.orderId.set(id);
      this.loadOrderDetails(id);
    }
  }

  loadOrderDetails(id: string) {
    this.orderService.getOrderById(id).subscribe({
      next: (res) => {
        this.order.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  formatPrice(price: number): string {
    return this.currencyPipe.transform(price, 'COP', 'symbol-narrow', '1.0-0', 'es-CO') || '';
  }
}
