import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AuthService } from '@services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    ToastModule
  ],
  providers: [MessageService],
  template: `
    <div class="login-page">
      <p-toast position="top-center"></p-toast>

      <div class="login-hero">
        <img src="assets/images/login-hero.png" alt="Family" class="hero-image">
      </div>

      <div class="login-title">
        <h1>Quản Lý Chi Tiêu</h1>
        <p>Gia đình</p>
      </div>

      <div class="login-avatars">
        <div class="avatar-item">
          <img src="assets/avatars/wife.png" alt="Vợ" class="avatar-img">
          <span class="avatar-label">Vợ</span>
        </div>
        <div class="avatar-divider">
          <i class="pi pi-heart-fill"></i>
        </div>
        <div class="avatar-item">
          <img src="assets/avatars/husband.png" alt="Chồng" class="avatar-img">
          <span class="avatar-label">Chồng</span>
        </div>
      </div>

      <div class="login-form-wrapper">
        <div class="form-group">
          <span class="p-input-icon-left w-full">
            <i class="pi pi-user"></i>
            <input
              pInputText
              type="text"
              [(ngModel)]="username"
              placeholder="Tên đăng nhập"
              class="w-full"
              (keyup.enter)="login()">
          </span>
        </div>

        <div class="form-group">
          <p-password
            [(ngModel)]="password"
            placeholder="Mật khẩu"
            [toggleMask]="true"
            [feedback]="false"
            styleClass="w-full"
            inputStyleClass="w-full"
            (keyup.enter)="login()">
          </p-password>
        </div>

        <button
          pButton
          type="button"
          label="Đăng nhập"
          class="p-button-primary w-full login-btn"
          [loading]="loading"
          (click)="login()">
        </button>

        <div class="login-hint">
          <p><strong>Vợ:</strong> hanhtran / 123qwe</p>
          <p><strong>Chồng:</strong> tanle / 123qwe</p>
        </div>
      </div>

      <div class="login-footer">
        <span>© 2026</span>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 24px 20px;
      background: linear-gradient(180deg, #FFF0F3 0%, #FFF8F5 40%, #FFFFFF 100%);
    }
    .login-hero {
      margin-bottom: 8px;
    }
    .hero-image {
      width: 200px;
      height: auto;
      object-fit: contain;
    }
    .login-title {
      text-align: center;
      margin-bottom: 16px;
    }
    .login-title h1 {
      font-size: 26px;
      font-weight: 700;
      color: var(--primary);
      margin: 0;
    }
    .login-title p {
      font-size: 16px;
      color: var(--text-secondary);
      margin: 4px 0 0;
    }
    .login-avatars {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .avatar-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .avatar-img {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .avatar-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--text-secondary);
    }
    .avatar-divider {
      color: var(--primary);
      font-size: 20px;
      animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.2); }
    }
    .login-form-wrapper {
      width: 100%;
      max-width: 340px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .form-group {
      width: 100%;
    }
    .w-full {
      width: 100%;
    }
    ::ng-deep .p-password {
      width: 100%;
      display: block;
    }
    ::ng-deep .p-password input {
      width: 100%;
    }
    .login-btn {
      height: 52px !important;
      border-radius: 18px !important;
      font-size: 16px !important;
      font-weight: 700 !important;
    }
    .login-hint {
      text-align: center;
      margin-top: 8px;
    }
    .login-hint p {
      font-size: 12px;
      color: var(--text-secondary);
      margin: 2px 0;
    }
    .login-footer {
      margin-top: auto;
      padding-top: 24px;
      text-align: center;
    }
    .login-footer span {
      font-size: 12px;
      color: var(--text-secondary);
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService
  ) {}

  login(): void {
    if (!this.username || !this.password) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng nhập đầy đủ thông tin'
      });
      return;
    }

    this.loading = true;
    setTimeout(() => {
      const user = this.authService.login(this.username, this.password);
      if (user) {
        this.router.navigate(['/dashboard']);
      } else {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi đăng nhập',
          detail: 'Sai tên đăng nhập hoặc mật khẩu'
        });
      }
      this.loading = false;
    }, 400);
  }
}
