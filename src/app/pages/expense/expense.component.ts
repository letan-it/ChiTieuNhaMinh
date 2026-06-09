import { Component, OnInit } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { CalendarModule } from 'primeng/calendar';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ExpenseService } from '@services/expense.service';
import { AuthService } from '@services/auth.service';
import { Expense } from '@models/expense.model';
import { User } from '@models/user.model';
import { TransactionCardComponent } from '@shared/components/transaction-card/transaction-card.component';
import { VndCurrencyPipe } from '@shared/pipes/currency-format.pipe';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-expense',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    InputNumberModule,
    ButtonModule,
    CardModule,
    CalendarModule,
    InputTextareaModule,
    ToastModule,
    ConfirmDialogModule,
    TransactionCardComponent,
    VndCurrencyPipe
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="page-content expense-page">
      <p-toast position="top-center"></p-toast>
      <p-confirmDialog
        [style]="{width: '90%', maxWidth: '360px'}"
        acceptButtonStyleClass="p-button-danger"
        rejectButtonStyleClass="p-button-outlined">
      </p-confirmDialog>

      <h1 class="page-title">{{ isEditing ? 'Sửa Chi Tiêu' : 'Ghi Chi Tiêu' }}</h1>

      <!-- Image Upload -->
      <div class="image-upload-area" *ngIf="!imagePreview">
        <input
          type="file"
          #fileInput
          accept="image/*"
          capture="environment"
          (change)="onFileSelected($event)"
          style="display: none">
        <div class="upload-placeholder" (click)="fileInput.click()">
          <i class="pi pi-camera"></i>
          <span>Chụp ảnh hoặc chọn từ thư viện</span>
        </div>
      </div>

      <div class="image-preview" *ngIf="imagePreview">
        <img [src]="imagePreview" alt="Preview">
        <button class="remove-image" (click)="removeImage()">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <!-- Form -->
      <div class="form-card">
        <div class="form-group">
          <label>Tiêu đề <span class="required">*</span></label>
          <input
            pInputText
            type="text"
            [(ngModel)]="title"
            placeholder="VD: Ăn sáng, Cafe, Đi chợ..."
            class="w-full">
        </div>

        <div class="form-group">
          <label>Số tiền <span class="required">*</span></label>
          <p-inputNumber
            [(ngModel)]="amount"
            mode="decimal"
            [min]="0"
            placeholder="0"
            class="w-full"
            inputStyleClass="w-full"
            [maxFractionDigits]="0">
          </p-inputNumber>
          <div class="amount-display" *ngIf="amount && amount > 0">{{ amount | vndCurrency }}</div>
        </div>

        <div class="form-group">
          <label>Ghi chú</label>
          <textarea
            pInputTextarea
            [(ngModel)]="note"
            [rows]="3"
            placeholder="Ghi chú thêm..."
            class="w-full">
          </textarea>
        </div>

        <div class="form-row">
          <div class="form-group half">
            <label>Ngày</label>
            <p-calendar
              [(ngModel)]="date"
              dateFormat="dd/mm/yy"
              [showIcon]="true"
              iconDisplay="input"
              class="w-full"
              inputStyleClass="w-full">
            </p-calendar>
          </div>
          <div class="form-group half">
            <label>Giờ</label>
            <p-calendar
              [(ngModel)]="time"
              [timeOnly]="true"
              [showIcon]="true"
              iconDisplay="input"
              class="w-full"
              inputStyleClass="w-full">
            </p-calendar>
          </div>
        </div>

        <div class="form-actions">
          <button
            *ngIf="!isEditing"
            pButton
            type="button"
            label="Lưu"
            icon="pi pi-check"
            class="p-button-primary w-full"
            [loading]="saving"
            (click)="save()">
          </button>

          <div *ngIf="isEditing" class="edit-actions">
            <button
              pButton
              type="button"
              label="Cập nhật"
              icon="pi pi-check"
              class="p-button-primary flex-1"
              [loading]="saving"
              (click)="update()">
            </button>
            <button
              pButton
              type="button"
              label="Xóa"
              icon="pi pi-trash"
              class="p-button-outlined p-button-danger flex-1"
              (click)="confirmDelete()">
            </button>
          </div>

          <button
            *ngIf="isEditing"
            pButton
            type="button"
            label="Hủy"
            class="p-button-text w-full mt-2"
            (click)="resetForm()">
          </button>
        </div>
      </div>

      <!-- Transaction List -->
      <div class="transaction-list-section">
        <h2 class="section-title">Lịch sử giao dịch</h2>
        <app-transaction-card
          *ngFor="let t of transactions"
          [expense]="t"
          (select)="onTransactionSelect($event)">
        </app-transaction-card>
      </div>
    </div>
  `,
  styles: [`
    .expense-page {
      animation: fadeInUp 0.3s ease-out;
    }
    .page-title {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 16px;
    }
    .image-upload-area {
      margin-bottom: 16px;
    }
    .upload-placeholder {
      border: 2px dashed var(--border);
      border-radius: 20px;
      padding: 32px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
      background: white;
    }
    .upload-placeholder:hover {
      border-color: var(--primary);
      background: rgba(255, 122, 162, 0.03);
    }
    .upload-placeholder i {
      font-size: 32px;
      color: var(--primary);
      margin-bottom: 8px;
      display: block;
    }
    .upload-placeholder span {
      font-size: 14px;
      color: var(--text-secondary);
    }
    .image-preview {
      position: relative;
      margin-bottom: 16px;
      border-radius: 20px;
      overflow: hidden;
    }
    .image-preview img {
      width: 100%;
      aspect-ratio: 16/10;
      object-fit: cover;
      display: block;
    }
    .remove-image {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.9);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--danger);
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .form-card {
      background: white;
      border-radius: 24px;
      padding: 20px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.06);
      margin-bottom: 20px;
    }
    .form-group {
      margin-bottom: 16px;
    }
    .form-group label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 6px;
    }
    .required {
      color: var(--danger);
    }
    .w-full {
      width: 100%;
    }
    ::ng-deep .p-inputnumber,
    ::ng-deep .p-calendar {
      width: 100%;
      display: block;
    }
    ::ng-deep .p-inputnumber input,
    ::ng-deep .p-calendar input {
      width: 100%;
    }
    .amount-display {
      font-size: 14px;
      color: var(--primary);
      font-weight: 700;
      margin-top: 4px;
    }
    .form-row {
      display: flex;
      gap: 12px;
    }
    .form-group.half {
      flex: 1;
    }
    .form-actions {
      margin-top: 8px;
    }
    .edit-actions {
      display: flex;
      gap: 12px;
    }
    .flex-1 {
      flex: 1;
    }
    .mt-2 {
      margin-top: 8px;
    }
    .transaction-list-section {
      margin-bottom: 20px;
    }
    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 12px;
    }
  `]
})
export class ExpenseComponent implements OnInit {
  currentUser: User | null = null;

  // Form fields
  title = '';
  amount: number | null = null;
  note = '';
  date: Date = new Date();
  time: Date = new Date();
  imagePreview: string | null = null;
  selectedFile: File | null = null;

  // State
  isEditing = false;
  editingId: number | null = null;
  saving = false;
  transactions: Expense[] = [];

  constructor(
    private expenseService: ExpenseService,
    private authService: AuthService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router
  ) {
    // Listen for navigation to check for edit state
    this.router.events
      .pipe(filter((e): e is NavigationStart => e instanceof NavigationStart))
      .subscribe(() => {
        const nav = this.router.getCurrentNavigation();
        if (nav?.extras.state?.['editExpense']) {
          const expense = nav.extras.state['editExpense'] as Expense;
          setTimeout(() => this.populateForm(expense), 0);
        }
      });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadTransactions();

    // Check for edit state from navigation
    const nav = this.router.getCurrentNavigation();
    if (nav?.extras.state?.['editExpense']) {
      this.populateForm(nav.extras.state['editExpense'] as Expense);
    }
  }

  private loadTransactions(): void {
    this.transactions = this.expenseService.getRecent(20);
  }

  private populateForm(expense: Expense): void {
    this.isEditing = true;
    this.editingId = expense.id;
    this.title = expense.title;
    this.amount = expense.amount;
    this.note = expense.note || '';
    this.date = new Date(expense.expenseDate);
    const [h, m] = expense.expenseTime.split(':');
    this.time = new Date();
    this.time.setHours(parseInt(h), parseInt(m));
    this.imagePreview = expense.image;
    this.selectedFile = null;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  removeImage(): void {
    this.imagePreview = null;
    this.selectedFile = null;
  }

  save(): void {
    if (!this.validate()) return;

    this.saving = true;
    setTimeout(() => {
      this.expenseService.add({
        userId: this.currentUser?.id || 1,
        title: this.title.trim(),
        amount: this.amount || 0,
        note: this.note.trim(),
        image: this.imagePreview,
        expenseDate: this.formatDate(this.date),
        expenseTime: this.formatTime(this.time)
      });

      this.messageService.add({
        severity: 'success',
        summary: 'Thành công',
        detail: 'Đã lưu giao dịch'
      });

      this.resetForm();
      this.loadTransactions();
      this.saving = false;
    }, 300);
  }

  update(): void {
    if (!this.validate() || !this.editingId) return;

    this.saving = true;
    setTimeout(() => {
      this.expenseService.update(this.editingId!, {
        title: this.title.trim(),
        amount: this.amount || 0,
        note: this.note.trim(),
        image: this.imagePreview,
        expenseDate: this.formatDate(this.date),
        expenseTime: this.formatTime(this.time)
      });

      this.messageService.add({
        severity: 'success',
        summary: 'Thành công',
        detail: 'Đã cập nhật giao dịch'
      });

      this.resetForm();
      this.loadTransactions();
      this.saving = false;
    }, 300);
  }

  confirmDelete(): void {
    this.confirmationService.confirm({
      message: 'Bạn có chắc muốn xóa giao dịch này?',
      header: 'Xác nhận xóa',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (this.editingId) {
          this.expenseService.delete(this.editingId);
          this.messageService.add({
            severity: 'success',
            summary: 'Đã xóa',
            detail: 'Giao dịch đã được xóa'
          });
          this.resetForm();
          this.loadTransactions();
        }
      }
    });
  }

  resetForm(): void {
    this.isEditing = false;
    this.editingId = null;
    this.title = '';
    this.amount = null;
    this.note = '';
    this.date = new Date();
    this.time = new Date();
    this.imagePreview = null;
    this.selectedFile = null;
  }

  onTransactionSelect(expense: Expense): void {
    this.populateForm(expense);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private validate(): boolean {
    if (!this.title.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng nhập tiêu đề'
      });
      return false;
    }
    if (!this.amount || this.amount < 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Lỗi',
        detail: 'Vui lòng nhập số tiền hợp lệ'
      });
      return false;
    }
    return true;
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private formatTime(date: Date): string {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
}
