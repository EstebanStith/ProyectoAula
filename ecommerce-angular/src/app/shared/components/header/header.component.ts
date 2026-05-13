import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule, Search, User, ShoppingCart, Menu, X } from 'lucide-angular';
import { CartService } from '../../../core/services/cart.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  readonly SearchIcon = Search;
  readonly UserIcon = User;
  readonly CartIcon = ShoppingCart;
  readonly MenuIcon = Menu;
  readonly CloseIcon = X;

  cartService = inject(CartService);
  
  cartCount = computed(() => this.cartService.getCartCount());
  
  isMobileMenuOpen = signal(false);

  toggleMobileMenu() {
    this.isMobileMenuOpen.update(v => !v);
  }

  closeMobileMenu() {
    this.isMobileMenuOpen.set(false);
  }
}
