import { Component, signal, inject, OnInit } from '@angular/core';
import { LucideAngularModule, Package, MapPin, User as UserIcon, LogOut, CheckCircle, Edit, Trash2 } from 'lucide-angular';
import { AuthService, User } from '../../core/services/auth.service';
import { OrderService, Order } from '../../core/services/order.service';
import { AddressService, Address } from '../../core/services/address.service';
import { ToastService } from '../../core/services/toast.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';

type Tab = 'orders' | 'addresses' | 'profile';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [LucideAngularModule, ReactiveFormsModule, RouterLink, CommonModule],
  providers: [DatePipe, CurrencyPipe],
  templateUrl: './account.component.html',
  styleUrls: ['./account.component.css']
})
export class AccountComponent implements OnInit {
  authService = inject(AuthService);
  orderService = inject(OrderService);
  addressService = inject(AddressService);
  fb = inject(FormBuilder);
  toast = inject(ToastService);

  readonly PackageIcon = Package;
  readonly MapPinIcon = MapPin;
  readonly UserIcon = UserIcon;
  readonly LogOutIcon = LogOut;
  readonly CheckCircleIcon = CheckCircle;
  readonly EditIcon = Edit;
  readonly Trash2Icon = Trash2;

  activeTab = signal<Tab>('orders');
  
  orders = signal<Order[]>([]);
  addresses = signal<Address[]>([]);
  
  loadingOrders = signal(true);
  loadingAddresses = signal(true);
  savingAddress = signal(false);

  // Profile Form
  profileForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['']
  });

  // Address Modal
  showAddressModal = signal(false);
  editingAddressId = signal<number | null>(null);
  addressForm: FormGroup = this.fb.group({
    full_name: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    department: ['', Validators.required],
    city: ['', Validators.required],
    address: ['', [Validators.required, Validators.minLength(5)]],
    postal_code: ['', [Validators.pattern(/^[0-9]{1,6}$/)]],
    is_default: [false]
  });

  ngOnInit() {
    this.loadOrders();
    this.loadAddresses();
    
    // Set profile data
    const user = this.authService.currentUser();
    if (user) {
      this.profileForm.patchValue({
        name: user.name,
        email: user.email,
        phone: user.phone
      });
    }
  }

  setTab(tab: Tab) {
    this.activeTab.set(tab);
    if (tab === 'orders') this.loadOrders();
    if (tab === 'addresses') this.loadAddresses();
  }

  loadOrders() {
    this.loadingOrders.set(true);
    this.orderService.getOrders().subscribe({
      next: (res) => {
        this.orders.set(res.orders);
        this.loadingOrders.set(false);
      },
      error: () => this.loadingOrders.set(false)
    });
  }

  loadAddresses() {
    this.loadingAddresses.set(true);
    this.addressService.getAddresses().subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.loadingAddresses.set(false);
      },
      error: () => this.loadingAddresses.set(false)
    });
  }

  logout() {
    this.authService.logout();
  }

  updateProfile() {
    if (this.profileForm.valid) {
      this.authService.updateProfile(this.profileForm.value).subscribe();
    }
  }

  openAddressModal(address?: Address) {
    if (address) {
      this.editingAddressId.set(address.id);
      this.addressForm.patchValue(address);
    } else {
      this.editingAddressId.set(null);
      this.addressForm.reset({ is_default: false });
    }
    this.showAddressModal.set(true);
  }

  closeAddressModal() {
    this.showAddressModal.set(false);
    this.savingAddress.set(false);
  }

  saveAddress() {
    if (this.addressForm.valid) {
      this.savingAddress.set(true);
      const id = this.editingAddressId();
      const obs = id 
        ? this.addressService.updateAddress(id, this.addressForm.value)
        : this.addressService.createAddress(this.addressForm.value);
        
      obs.subscribe({
        next: () => {
          this.closeAddressModal();
          this.loadAddresses();
        },
        error: () => this.savingAddress.set(false)
      });
    }
  }

  deleteAddress(id: number) {
    const address = this.addresses().find(a => a.id === id);
    if (address?.is_default) {
      this.toast.warning('No puedes eliminar tu dirección predeterminada. Primero marca otra como predeterminada.');
      return;
    }

    if (confirm('¿Estás seguro de que deseas eliminar esta dirección?')) {
      this.addressService.deleteAddress(id).subscribe(() => this.loadAddresses());
    }
  }

  setDefaultAddress(id: number) {
    this.addressService.setDefaultAddress(id).subscribe(() => this.loadAddresses());
  }
}
