import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Expense } from '@models/expense.model';
import { VndCurrencyPipe } from '@shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-transaction-card',
  standalone: true,
  imports: [CommonModule, VndCurrencyPipe],
  template: `
    <div class="transaction-card" (click)="onClick()">
      <div class="transaction-image">
        <img *ngIf="expense.image" [src]="expense.image" alt="receipt">
        <div *ngIf="!expense.image" class="image-placeholder">
          <i class="pi pi-receipt"></i>
        </div>
      </div>
      <div class="transaction-info">
        <div class="transaction-title">{{ expense.title }}</div>
        <div class="transaction-meta">
          <span class="user-tag" [class.wife]="expense.userId === 1" [class.husband]="expense.userId === 2">
            {{ expense.userId === 1 ? 'Vợ' : 'Chồng' }}
          </span>
          <span class="transaction-date">{{ formatDate(expense.expenseDate) }} {{ expense.expenseTime }}</span>
        </div>
      </div>
      <div class="transaction-amount" [class.wife]="expense.userId === 1" [class.husband]="expense.userId === 2">
        {{ expense.amount | vndCurrency }}
      </div>
    </div>
  `,
  styles: [`
    .transaction-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      cursor: pointer;
      transition: all 0.2s ease;
      margin-bottom: 8px;
    }
    .transaction-card:active {
      transform: scale(0.98);
    }
    .transaction-image {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      overflow: hidden;
      flex-shrink: 0;
    }
    .transaction-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .image-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--background);
      color: var(--text-secondary);
      font-size: 20px;
    }
    .transaction-info {
      flex: 1;
      min-width: 0;
    }
    .transaction-title {
      font-weight: 600;
      font-size: 15px;
      color: var(--text-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .transaction-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 4px;
    }
    .user-tag {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 8px;
    }
    .user-tag.wife {
      background: rgba(255, 122, 162, 0.12);
      color: var(--primary);
    }
    .user-tag.husband {
      background: rgba(123, 200, 246, 0.12);
      color: var(--secondary);
    }
    .transaction-date {
      font-size: 12px;
      color: var(--text-secondary);
    }
    .transaction-amount {
      font-weight: 700;
      font-size: 15px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .transaction-amount.wife {
      color: var(--primary);
    }
    .transaction-amount.husband {
      color: var(--secondary);
    }
  `]
})
export class TransactionCardComponent {
  @Input() expense!: Expense;
  @Output() select = new EventEmitter<Expense>();

  onClick(): void {
    this.select.emit(this.expense);
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
  }
}
