import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="empty-state">
      <img src="assets/images/empty-state.png" alt="No data" class="empty-image">
      <div class="empty-title">Chưa có khoản chi nào</div>
      <div class="empty-subtitle">Hãy bắt đầu ghi nhận khoản chi đầu tiên.</div>
      <button
        pButton
        type="button"
        label="Ghi chi ngay"
        icon="pi pi-plus"
        class="p-button-primary mt-3"
        (click)="onAction()">
      </button>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
    }
    .empty-image {
      width: 120px;
      height: 120px;
      object-fit: contain;
      margin-bottom: 16px;
      opacity: 0.8;
    }
    .empty-title {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 8px;
    }
    .empty-subtitle {
      font-size: 14px;
      color: var(--text-secondary);
      margin-bottom: 16px;
    }
    .mt-3 {
      margin-top: 12px;
    }
  `]
})
export class EmptyStateComponent {
  @Output() action = new EventEmitter<void>();

  onAction(): void {
    this.action.emit();
  }
}
