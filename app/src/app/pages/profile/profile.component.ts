import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AuthService } from '@services/auth.service';
import { BackupService } from '@services/backup.service';
import { ExpenseService } from '@services/expense.service';
import { User } from '@models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    ChipModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    ToastModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="page-content profile-page">
      <p-toast position="top-center"></p-toast>
      <p-confirmDialog
        [style]="{width: '90%', maxWidth: '360px'}"
        acceptButtonStyleClass="p-button-danger"
        rejectButtonStyleClass="p-button-outlined">
      </p-confirmDialog>

      <h1 class="page-title">Tài Khoản</h1>

      <!-- Profile Card -->
      <div class="profile-card">
        <img [src]="user?.avatar || 'assets/avatars/wife.png'" alt="avatar" class="profile-avatar">
        <div class="profile-name">{{ user?.displayName }}</div>
        <div class="profile-username">{{ user?.username }}</div>
        <p-chip
          [label]="user?.id === 1 ? 'Vợ' : 'Chồng'"
          [styleClass]="user?.id === 1 ? 'wife-chip' : 'husband-chip'">
        </p-chip>
      </div>

      <!-- Settings List -->
      <div class="settings-card">
        <button class="settings-item" (click)="showPasswordDialog = true">
          <div class="settings-item-left">
            <i class="pi pi-lock"></i>
            <span>Đổi mật khẩu</span>
          </div>
          <i class="pi pi-chevron-right"></i>
        </button>

        <div class="settings-divider"></div>

        <button class="settings-item" (click)="backupService.export()">
          <div class="settings-item-left">
            <i class="pi pi-download"></i>
            <span>Xuất dữ liệu (Backup)</span>
          </div>
          <i class="pi pi-chevron-right"></i>
        </button>

        <div class="settings-divider"></div>

        <button class="settings-item" (click)="fileInput.click()">
          <div class="settings-item-left">
            <i class="pi pi-upload"></i>
            <span>Nhập dữ liệu (Restore)</span>
          </div>
          <i class="pi pi-chevron-right"></i>
          <input
            type="file"
            #fileInput
            accept=".json"
            style="display: none"
            (change)="onRestoreFileSelected($event)">
        </button>

        <div class="settings-divider"></div>

        <button class="settings-item danger" (click)="confirmClearAll()">
          <div class="settings-item-left">
            <i class="pi pi-trash"></i>
            <span>Xóa tất cả dữ liệu</span>
          </div>
          <i class="pi pi-chevron-right"></i>
        </button>
      </div>

      <!-- Logout Button -->
      <button
        pButton
        type="button"
        label="Đăng xuất"
        icon="pi pi-sign-out"
        class="p-button-outlined w-full logout-btn"
        [style]="{'color': 'var(--warning)', 'border-color': 'var(--warning)'}"
        (click)="confirmLogout()">
      </button>

      <!-- Password Change Dialog -->
      <p-dialog
        [(visible)]="showPasswordDialog"
        header="Đổi mật khẩu"
        [modal]="true"
        [style]="{width: '90%', maxWidth: '360px'}"
        [breakpoints]="{'960px': '90vw'}"
        [draggable]="false"
        [resizable]="false">
        <div class="password-form">
          <div class="form-group">
            <label>Mật khẩu cũ</label>
            <p-password
              [(ngModel)]="oldPassword"
              [toggleMask]="true"
              [feedback]="false"
              placeholder="Nhập mật khẩu cũ"
              styleClass="w-full"
              inputStyleClass="w-full">
            </p-password>
          </div>
          <div class="form-group">
            <label>Mật khẩu mới</label>
            <p-password
              [(ngModel)]="newPassword"
              [toggleMask]="true"
              placeholder="Nhập mật khẩu mới"
              styleClass="w-full"
              inputStyleClass="w-full">
            </p-password>
          </div>
          <div class="form-group">
            <label>Xác nhận mật khẩu mới</label>
            <p-password
              [(ngModel)]="confirmPassword"
              [toggleMask]="true"
              [feedback]="false"
              placeholder="Xác nhận mật khẩu mới"
              styleClass="w-full"
              inputStyleClass="w-full">
            </p-password>
          </div>
        </div>
        <ng-template pTemplate="footer">
          <button
            pButton
            type="button"
            label="Hủy"
            class="p-button-text"
            (click)="showPasswordDialog = false">
          </button>
          <button
            pButton
            type="button"
            label="Lưu"
            class="p-button-primary"
            [loading]="changingPassword"
            (click)="changePassword()">
          </button>
        </ng-template>
      </p-dialog>
    </div>
  `,
  styles: [`
    .profile-page {
      animation: fadeInUp 0.3s ease-out;
    }
    .page-title {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 16px;
    }
    .profile-card {
      background: white;
      border-radius: 24px;
      padding: 24px;
      text-align: center;
      box-shadow: 0 8px 24px rgba(0,0,0,0.06);
      margin-bottom: 16px;
    }
    .profile-avatar {
      width: 96px;
      height: 96px;
      border-radius: 50%;
      object-fit: cover;
      border: 4px solid white;
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      margin-bottom: 12px;
    }
    .profile-name {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 4px;
    }
    .profile-username {
      font-size: 14px;
      color: var(--text-secondary);
      margin-bottom: 12px;
    }
    .settings-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.06);
      margin-bottom: 16px;
      overflow: hidden;
    }
    .settings-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      background: none;
      border: none;
      width: 100%;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: 'Nunito', sans-serif;
      font-size: 15px;
      color: var(--text-primary);
    }
    .settings-item:active {
      background: var(--background);
    }
    .settings-item-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .settings-item-left i {
      font-size: 18px;
      color: var(--primary);
      width: 24px;
      text-align: center;
    }
    .settings-item.danger .settings-item-left i {
      color: var(--danger);
    }
    .settings-item.danger {
      color: var(--danger);
    }
    .settings-item > .pi-chevron-right {
      font-size: 12px;
      color: var(--text-secondary);
    }
    .settings-divider {
      height: 1px;
      background: var(--border);
      margin: 0 20px;
    }
    .logout-btn {
      height: 52px !important;
      border-radius: 18px !important;
      font-weight: 700 !important;
    }
    .password-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .form-group label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 6px;
    }
    .w-full {
      width: 100%;
    }
    ::ng-deep .wife-chip {
      background: rgba(255, 122, 162, 0.12) !important;
      color: var(--primary) !important;
      font-weight: 700 !important;
    }
    ::ng-deep .husband-chip {
      background: rgba(123, 200, 246, 0.12) !important;
      color: var(--secondary) !important;
      font-weight: 700 !important;
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  showPasswordDialog = false;
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  changingPassword = false;

  constructor(
    private authService: AuthService,
    public backupService: BackupService,
    private expenseService: ExpenseService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
  }

  changePassword(): void {
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng nhập đầy đủ thông tin'
      });
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Mật khẩu mới không khớp'
      });
      return;
    }

    this.changingPassword = true;
    setTimeout(() => {
      const success = this.authService.changePassword(this.oldPassword, this.newPassword);
      if (success) {
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: 'Đã đổi mật khẩu'
        });
        this.showPasswordDialog = false;
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      } else {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'Mật khẩu cũ không đúng'
        });
      }
      this.changingPassword = false;
    }, 400);
  }

  async onRestoreFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const success = await this.backupService.import(input.files[0]);
      if (success) {
        this.messageService.add({
          severity: 'success',
          summary: 'Thành công',
          detail: 'Đã khôi phục dữ liệu. Trang sẽ tải lại.'
        });
        setTimeout(() => window.location.reload(), 1500);
      } else {
        this.messageService.add({
          severity: 'error',
          summary: 'Lỗi',
          detail: 'File không hợp lệ hoặc dữ liệu không đúng định dạng'
        });
      }
    }
  }

  confirmClearAll(): void {
    this.confirmationService.confirm({
      message: 'Bạn có chắc muốn xóa TẤT CẢ dữ liệu? Hành động này không thể hoàn tác.',
      header: 'Xác nhận xóa toàn bộ',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.expenseService.clearAll();
        this.messageService.add({
          severity: 'success',
          summary: 'Đã xóa',
          detail: 'Tất cả dữ liệu đã được xóa'
        });
      }
    });
  }

  confirmLogout(): void {
    this.confirmationService.confirm({
      message: 'Bạn có chắc muốn đăng xuất?',
      header: 'Xác nhận đăng xuất',
      icon: 'pi pi-sign-out',
      accept: () => {
        this.authService.logout();
        this.router.navigate(['/login']);
      }
    });
  }
}
