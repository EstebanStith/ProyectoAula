import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, MapPin, Plus, Check, CreditCard, ChevronRight, CheckCircle, Package, ArrowLeft } from 'lucide-angular';
import { AddressService, Address } from '../../core/services/address.service';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  providers: [CurrencyPipe],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private addressService = inject(AddressService);
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  private currencyPipe = inject(CurrencyPipe);

  readonly MapPinIcon = MapPin;
  readonly CreditCardIcon = CreditCard;
  readonly ChevronRightIcon = ChevronRight;
  readonly CheckCircleIcon = CheckCircle;
  readonly PackageIcon = Package;
  readonly PlusIcon = Plus;
  readonly ArrowLeftIcon = ArrowLeft;
  readonly CheckIcon = Check;

  step = signal(1); // 1: Address, 2: Payment, 3: Review
  
  addresses = signal<Address[]>([]);
  loadingAddresses = signal(true);
  selectedAddressId = signal<number | null>(null);
  
  selectedAddress = computed(() => {
    const id = this.selectedAddressId();
    return this.addresses().find(a => a.id === id);
  });
  
  showAddressForm = signal(false);
  savingAddress = signal(false);
  processingOrder = signal(false);
  
  paymentMethod = signal<'card' | 'pse' | 'cash'>('card');
  
  cartItems = this.cartService.cartItems;
  total = computed(() => this.cartService.getTotal());
  subtotal = computed(() => this.cartService.getSubtotal());
  tax = computed(() => this.cartService.getTax());

  addressForm: FormGroup = this.fb.group({
    full_name: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    department: ['', Validators.required],
    city: ['', Validators.required],
    address: ['', [Validators.required, Validators.minLength(5)]],
    postal_code: ['', [Validators.pattern(/^[0-9]{1,6}$/)]],
    is_default: [false]
  });

  paymentForm: FormGroup = this.fb.group({
    card_number: ['', [Validators.required, Validators.pattern(/^[0-9]{16}$/)]],
    card_name: ['', [Validators.required, Validators.minLength(3)]],
    expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^[0-9]{3,4}$/)]]
  });

  ngOnInit() {
    if (this.cartItems().length === 0) {
      this.router.navigate(['/carrito']);
      return;
    }
    this.loadAddresses();
  }

  loadAddresses() {
    this.loadingAddresses.set(true);
    this.addressService.getAddresses().subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.loadingAddresses.set(false);
        
        if (res.data.length === 0) {
          this.showAddressForm.set(true);
        } else {
          // Select default or first
          const def = res.data.find(a => a.is_default) || res.data[0];
          this.selectedAddressId.set(def.id);
        }
      },
      error: () => this.loadingAddresses.set(false)
    });
  }

  formatPrice(price: number): string {
    return this.currencyPipe.transform(price, 'COP', 'symbol-narrow', '1.0-0', 'es-CO') || '';
  }

  selectAddress(id: number) {
    this.selectedAddressId.set(id);
    this.showAddressForm.set(false);
  }

  toggleAddressForm() {
    this.showAddressForm.set(!this.showAddressForm());
    if (this.showAddressForm()) {
      this.addressForm.reset({ is_default: false });
    }
  }

  saveAddress() {
    if (this.addressForm.valid) {
      this.savingAddress.set(true);
      this.addressService.createAddress(this.addressForm.value).subscribe({
        next: (newAddr) => {
          this.loadAddresses();
          this.showAddressForm.set(false);
          this.savingAddress.set(false);
          this.selectedAddressId.set(newAddr.id);
        },
        error: () => this.savingAddress.set(false)
      });
    }
  }

  setPaymentMethod(method: 'card' | 'pse' | 'cash') {
    this.paymentMethod.set(method);
  }

  nextStep() {
    if (this.step() === 1 && !this.selectedAddressId()) {
      this.toast.error('Por favor selecciona una dirección de entrega');
      return;
    }
    if (this.step() === 2 && this.paymentMethod() === 'card' && this.paymentForm.invalid) {
      this.toast.error('Por favor completa los datos de pago correctamente');
      this.paymentForm.markAllAsTouched();
      return;
    }
    this.step.update(s => s + 1);
    window.scrollTo(0, 0);
  }

  prevStep() {
    this.step.update(s => s - 1);
    window.scrollTo(0, 0);
  }

  placeOrder() {
    this.processingOrder.set(true);
    const items = this.cartItems();
    this.orderService.createOrder(items, this.total()).subscribe({
      next: (res: any) => {
        this.cartService.clearCart();
        const orderId = res.order?.id || res.order?.orderId || 'ORD-' + Date.now();
        // Redirigir a página de confirmación si existe, sino a inicio
        setTimeout(() => {
          this.router.navigate(['/orden-confirmada', orderId]).catch(() => {
            this.router.navigate(['/']);
          });
        }, 800);
      },
      error: (err) => {
        this.processingOrder.set(false);
        console.error('Error creating order:', err);
        this.toast.error('Hubo un error al procesar tu pedido. Intenta de nuevo.');
      }
    });
  }

  onImageError(event: any, itemId: string | number) {
    const img = event.target as HTMLImageElement;
    img.src = `https://picsum.photos/seed/${itemId}/400/400`;
  }
}
