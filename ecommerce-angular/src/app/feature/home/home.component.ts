import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { LucideAngularModule, ArrowRight, ShoppingCart } from 'lucide-angular';
import { ProductService, Product } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, AsyncPipe, LucideAngularModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  readonly ArrowRightIcon = ArrowRight;
  readonly CartIcon = ShoppingCart;

  private productService = inject(ProductService);
  private cartService = inject(CartService);

  categories$ = this.productService.getCategories();
  featuredProducts$ = this.productService.getFeaturedProducts();

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product);
  }

  onImageError(event: any, productId: string | number) {
    const img = event.target as HTMLImageElement;
    img.src = `https://picsum.photos/seed/${productId}/400/400`;
  }
}
