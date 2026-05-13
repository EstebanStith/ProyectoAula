import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, LogIn, UserPlus } from 'lucide-angular';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, RouterLink],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly LogInIcon = LogIn;
  readonly UserPlusIcon = UserPlus;

  isLogin = signal(true);
  loading = signal(false);
  returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  registerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
  });

  toggleMode() {
    this.isLogin.update(v => !v);
  }

  onSubmit() {
    if (this.isLogin()) {
      if (this.loginForm.valid) {
        this.loading.set(true);
        this.authService.login(this.loginForm.value).subscribe({
          next: () => {
            this.router.navigateByUrl(this.returnUrl);
          },
          error: () => this.loading.set(false)
        });
      }
    } else {
      if (this.registerForm.valid) {
        this.loading.set(true);
        this.authService.register(this.registerForm.value).subscribe({
          next: () => {
            this.router.navigateByUrl(this.returnUrl);
          },
          error: () => this.loading.set(false)
        });
      }
    }
  }
}
