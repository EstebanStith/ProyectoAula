import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';
import { LucideAngularModule, CheckCircle, AlertCircle, Info, X, AlertTriangle } from 'lucide-angular';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type">
          <div class="toast-icon">
            @if (toast.type === 'success') {
              <lucide-icon [name]="CheckCircleIcon" [size]="20"></lucide-icon>
            } @else if (toast.type === 'error') {
              <lucide-icon [name]="AlertCircleIcon" [size]="20"></lucide-icon>
            } @else if (toast.type === 'warning') {
              <lucide-icon [name]="AlertTriangleIcon" [size]="20"></lucide-icon>
            } @else {
              <lucide-icon [name]="InfoIcon" [size]="20"></lucide-icon>
            }
          </div>
          <div class="toast-message">{{ toast.message }}</div>
          <button class="toast-close" (click)="toastService.remove(toast.id)">
            <lucide-icon [name]="XIcon" [size]="16"></lucide-icon>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 300px;
      max-width: 400px;
      padding: 16px;
      border-radius: 8px;
      background: white;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      pointer-events: auto;
      animation: slideIn 0.3s ease forwards;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .toast-success { border-left: 4px solid var(--primary); }
    .toast-success .toast-icon { color: var(--primary); }
    
    .toast-error { border-left: 4px solid var(--danger); }
    .toast-error .toast-icon { color: var(--danger); }
    
    .toast-info { border-left: 4px solid #3b82f6; }
    .toast-info .toast-icon { color: #3b82f6; }

    .toast-warning { border-left: 4px solid #f59e0b; }
    .toast-warning .toast-icon { color: #f59e0b; }
    
    .toast-message {
      flex: 1;
      font-size: 0.95rem;
      color: var(--text);
    }
    .toast-close {
      background: none;
      border: none;
      color: var(--text-light);
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .toast-close:hover {
      color: var(--text);
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
  
  readonly CheckCircleIcon = CheckCircle;
  readonly AlertCircleIcon = AlertCircle;
  readonly InfoIcon = Info;
  readonly XIcon = X;
  readonly AlertTriangleIcon = AlertTriangle;
}
