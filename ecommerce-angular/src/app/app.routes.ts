import { Routes } from '@angular/router';

// Component Imports
import { HomeComponent } from './feature/home/home.component';
import { CatalogComponent } from './feature/catalog/catalog.component';
import { ProductDetailComponent } from './feature/product-detail/product-detail.component';
import { CartComponent } from './feature/cart/cart.component';
import { CheckoutComponent } from './feature/checkout/checkout.component';
import { OrderConfirmationComponent } from './feature/checkout/order-confirmation.component';
import { AuthComponent } from './feature/auth/auth.component';
import { AccountComponent } from './feature/account/account.component';
import { InfoComponent } from './feature/info/info.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalogo', component: CatalogComponent },
  { path: 'producto/:id', component: ProductDetailComponent },
  { path: 'carrito', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'orden-confirmada/:id', component: OrderConfirmationComponent, canActivate: [authGuard] },
  { path: 'login', component: AuthComponent },
  { path: 'cuenta', component: AccountComponent, canActivate: [authGuard] },
  
  // Info pages map to exactly the same InfoComponent but supplying data for pageType
  { path: 'nosotros', component: InfoComponent, data: { pageType: 'about' } },
  { path: 'contacto', component: InfoComponent, data: { pageType: 'contact' } },
  { path: 'faq', component: InfoComponent, data: { pageType: 'faq' } },
  { path: 'politica-devoluciones', component: InfoComponent, data: { pageType: 'returns' } },
  
  // Fallback
  { path: '**', redirectTo: '' }
];
