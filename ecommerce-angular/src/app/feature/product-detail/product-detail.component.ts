import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { LucideAngularModule, ShoppingCart, Star, Share2, ArrowLeft } from 'lucide-angular';
import { ProductService, Product } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  readonly CartIcon = ShoppingCart;
  readonly StarIcon = Star;
  readonly ShareIcon = Share2;
  readonly ArrowLeftIcon = ArrowLeft;

  route = inject(ActivatedRoute);
  productService = inject(ProductService);
  cartService = inject(CartService);

  product = signal<Product | undefined>(undefined);
  relatedProducts = signal<Product[]>([]);
  activeImage = signal(0);
  quantity = signal(1);
  selectedVariants = signal<Record<string, string>>({});

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadProduct(id);
      }
    });
  }

  loadProduct(id: string) {
    this.productService.getProductById(id).subscribe(p => {
      this.product.set(p);
      this.activeImage.set(0);
      this.quantity.set(1);
      
      if (p) {
        this.productService.getRelatedProducts(p).subscribe(related => {
          this.relatedProducts.set(related);
        });
        
        // Auto-select first variant
        const details = p.variants?.reduce((acc, v) => ({ ...acc, [v.name]: v.options[0] }), {});
        this.selectedVariants.set(details || {});
      }
    });
  }

  setVariant(vName: string, option: string) {
    this.selectedVariants.update(curr => ({ ...curr, [vName]: option }));
  }

  increaseQuantity() {
    const p = this.product();
    if (p && this.quantity() < p.stock) {
      this.quantity.update(q => q + 1);
    }
  }

  decreaseQuantity() {
    if (this.quantity() > 1) {
      this.quantity.update(q => q - 1);
    }
  }

  addToCart() {
    const p = this.product();
    if (p) {
      this.cartService.addToCart(p, this.quantity());
    }
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  }

  onImageError(event: any, productId: string | number) {
    const img = event.target as HTMLImageElement;
    img.src = `https://picsum.photos/seed/${productId}/400/400`;
  }
}
