import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VndCurrencyPipe } from '@shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, VndCurrencyPipe],
  template: `
    <div class="stat-card" [style.--card-color]="color">
      <div class="stat-icon" [style.background]="color + '18'" [style.color]="color">
        <i class="pi" [class]="icon"></i>
      </div>
      <div class="stat-label">{{ label }}</div>
      <div class="stat-value" [style.color]="color">{{ amount | vndCurrency }}</div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: white;
      border-radius: 20px;
      padding: 16px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: all 0.2s ease;
    }
    .stat-card:active {
      transform: scale(0.98);
    }
    .stat-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }
    .stat-label {
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 600;
    }
    .stat-value {
      font-size: 18px;
      font-weight: 700;
    }
  `]
})
export class StatCardComponent {
  @Input() label!: string;
  @Input() amount: number = 0;
  @Input() icon!: string;
  @Input() color: string = 'var(--primary)';
}
