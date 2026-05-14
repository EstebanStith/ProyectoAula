import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Filter, ShoppingCart } from 'lucide-angular';
import { ProductService, Product, Category } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [RouterLink, FormsModule, LucideAngularModule],
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent implements OnInit {
  readonly FilterIcon = Filter;
  readonly CartIcon = ShoppingCart;

  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private route = inject(ActivatedRoute);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  
  // State
  showMobileFilters = signal(false);
  selectedCategory = signal<string | number>('all');
  minPrice = signal(0);
  maxPrice = signal(5000000);
  sortOption = signal('relevance');
  selectedBrands = signal<string[]>([]);
  allBrands: string[] = [];

  // Computed
  filteredProducts = computed(() => {
    let result = this.products().filter(p => {
      // Category filter
      if (this.selectedCategory() !== 'all' && String(p.category_id) !== String(this.selectedCategory())) return false;
      
      // Price filter
      const price = Number(p.price);
      if (price < this.minPrice() || price > this.maxPrice()) return false;

      // Brand filter
      if (this.selectedBrands().length > 0 && !this.selectedBrands().includes(p.brand)) return false;

      return true;
    });

    // Sort
    result.sort((a, b) => {
      const priceA = Number(a.price);
      const priceB = Number(b.price);
      if (this.sortOption() === 'price-asc') return priceA - priceB;
      if (this.sortOption() === 'price-desc') return priceB - priceA;
      return 0;
    });

    return result;
  });

  ngOnInit() {
    this.productService.getProducts().subscribe(prods => {
      this.products.set(prods);
      this.allBrands = Array.from(new Set(prods.map(p => p.brand)));
    });
    
    this.productService.getCategories().subscribe(cats => {
      this.categories.set(cats);
    });

    // Subscribe to query params
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.selectedCategory.set(params['category']);
      }
    });
  }

  toggleBrand(brand: string) {
    const current = this.selectedBrands();
    if (current.includes(brand)) {
      this.selectedBrands.set(current.filter(b => b !== brand));
    } else {
      this.selectedBrands.set([...current, brand]);
    }
  }

  resetFilters() {
    this.selectedCategory.set('all');
    this.minPrice.set(0);
    this.maxPrice.set(5000000);
    this.selectedBrands.set([]);
  }

  toggleMobileFilters() {
    this.showMobileFilters.update(v => !v);
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product);
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  }

  onCategoryChange(id: string | number) {
    this.selectedCategory.set(id);
  }

  onImageError(event: any, productId: string | number) {
    const img = event.target as HTMLImageElement;
    img.src = `https://picsum.photos/seed/${productId}/400/400`;
  }
}
