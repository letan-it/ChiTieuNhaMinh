import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';
import { TabViewModule } from 'primeng/tabview';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { ExpenseService } from '@services/expense.service';
import { Expense, FilterPeriod, DateRange } from '@models/expense.model';
import { VndCurrencyPipe } from '@shared/pipes/currency-format.pipe';
import { TransactionCardComponent } from '@shared/components/transaction-card/transaction-card.component';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ChartModule,
    CardModule,
    TabViewModule,
    CalendarModule,
    ButtonModule,
    ChipModule,
    VndCurrencyPipe,
    TransactionCardComponent
  ],
  template: `
    <div class="page-content report-page">
      <h1 class="page-title">Báo Cáo Chi Tiêu</h1>

      <!-- Period Filter -->
      <div class="filter-tabs">
        <button
          *ngFor="let p of periods"
          class="filter-tab"
          [class.active]="currentPeriod === p.value"
          (click)="setPeriod(p.value)">
          {{ p.label }}
        </button>
      </div>

      <!-- Custom Date Range -->
      <div class="custom-range" *ngIf="currentPeriod === 'custom'">
        <p-calendar
          [(ngModel)]="customRange.startDate"
          dateFormat="dd/mm/yy"
          placeholder="Từ ngày"
          [showIcon]="true"
          iconDisplay="input"
          class="w-full"
          inputStyleClass="w-full"
          (onSelect)="onCustomRangeChange()">
        </p-calendar>
        <p-calendar
          [(ngModel)]="customRange.endDate"
          dateFormat="dd/mm/yy"
          placeholder="Đến ngày"
          [showIcon]="true"
          iconDisplay="input"
          class="w-full"
          inputStyleClass="w-full"
          (onSelect)="onCustomRangeChange()">
        </p-calendar>
      </div>

      <!-- Summary Stats -->
      <div class="summary-stats">
        <div class="stat-mini">
          <div class="stat-mini-label">Tổng chi</div>
          <div class="stat-mini-value">{{ totalAmount | vndCurrency }}</div>
        </div>
        <div class="stat-mini">
          <div class="stat-mini-label">Số giao dịch</div>
          <div class="stat-mini-value">{{ transactionCount }}</div>
        </div>
        <div class="stat-mini">
          <div class="stat-mini-label">Trung bình/ngày</div>
          <div class="stat-mini-value">{{ dailyAverage | vndCurrency }}</div>
        </div>
      </div>

      <!-- User Tabs -->
      <p-tabView [(activeIndex)]="activeTab" styleClass="report-tabs">
        <p-tabPanel header="Vợ">
          <div class="user-report">
            <div class="user-stats">
              <div class="user-stat-item">
                <p-chip label="Vợ" styleClass="wife-chip"></p-chip>
                <span class="user-total">{{ wifeTotal | vndCurrency }}</span>
              </div>
              <div class="user-detail-stats">
                <div class="detail-stat">
                  <span class="detail-label">Số giao dịch</span>
                  <span class="detail-value">{{ wifeCount }}</span>
                </div>
                <div class="detail-stat">
                  <span class="detail-label">Trung bình</span>
                  <span class="detail-value">{{ wifeAverage | vndCurrency }}</span>
                </div>
              </div>
            </div>
            <p-chart
              type="bar"
              [data]="wifeBarData"
              [options]="barOptions"
              height="180px">
            </p-chart>
            <div class="user-transactions">
              <h3 class="subsection-title">Giao dịch</h3>
              <app-transaction-card
                *ngFor="let t of wifeTransactions"
                [expense]="t">
              </app-transaction-card>
              <div class="no-data" *ngIf="wifeTransactions.length === 0">Không có giao dịch</div>
            </div>
          </div>
        </p-tabPanel>

        <p-tabPanel header="Chồng">
          <div class="user-report">
            <div class="user-stats">
              <div class="user-stat-item">
                <p-chip label="Chồng" styleClass="husband-chip"></p-chip>
                <span class="user-total">{{ husbandTotal | vndCurrency }}</span>
              </div>
              <div class="user-detail-stats">
                <div class="detail-stat">
                  <span class="detail-label">Số giao dịch</span>
                  <span class="detail-value">{{ husbandCount }}</span>
                </div>
                <div class="detail-stat">
                  <span class="detail-label">Trung bình</span>
                  <span class="detail-value">{{ husbandAverage | vndCurrency }}</span>
                </div>
              </div>
            </div>
            <p-chart
              type="bar"
              [data]="husbandBarData"
              [options]="barOptions"
              height="180px">
            </p-chart>
            <div class="user-transactions">
              <h3 class="subsection-title">Giao dịch</h3>
              <app-transaction-card
                *ngFor="let t of husbandTransactions"
                [expense]="t">
              </app-transaction-card>
              <div class="no-data" *ngIf="husbandTransactions.length === 0">Không có giao dịch</div>
            </div>
          </div>
        </p-tabPanel>

        <p-tabPanel header="So Sánh">
          <div class="compare-report">
            <div class="compare-cards">
              <div class="compare-card wife-card">
                <div class="compare-label">Vợ</div>
                <div class="compare-value">{{ wifeTotal | vndCurrency }}</div>
              </div>
              <div class="compare-divider">
                <span>VS</span>
              </div>
              <div class="compare-card husband-card">
                <div class="compare-label">Chồng</div>
                <div class="compare-value">{{ husbandTotal | vndCurrency }}</div>
              </div>
            </div>

            <div class="difference-card" [class.positive]="difference > 0" [class.negative]="difference < 0">
              <div class="diff-label">Chênh lệch</div>
              <div class="diff-value">{{ difference | vndCurrency }}</div>
              <div class="diff-note" *ngIf="difference > 0">Vợ chi tiêu nhiều hơn</div>
              <div class="diff-note" *ngIf="difference < 0">Chồng chi tiêu nhiều hơn</div>
              <div class="diff-note" *ngIf="difference === 0">Chi tiêu bằng nhau</div>
            </div>

            <p-chart
              type="pie"
              [data]="comparePieData"
              [options]="comparePieOptions"
              height="200px">
            </p-chart>
          </div>
        </p-tabPanel>
      </p-tabView>
    </div>
  `,
  styles: [`
    .report-page {
      animation: fadeInUp 0.3s ease-out;
    }
    .page-title {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 16px;
    }
    .filter-tabs {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      margin-bottom: 16px;
      padding-bottom: 4px;
      -webkit-overflow-scrolling: touch;
    }
    .filter-tabs::-webkit-scrollbar {
      display: none;
    }
    .filter-tab {
      flex-shrink: 0;
      padding: 10px 18px;
      border-radius: 14px;
      border: none;
      background: white;
      color: var(--text-secondary);
      font-family: 'Nunito', sans-serif;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .filter-tab.active {
      background: var(--primary);
      color: white;
    }
    .filter-tab:active {
      transform: scale(0.95);
    }
    .custom-range {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
    }
    .custom-range ::ng-deep .p-calendar {
      flex: 1;
    }
    .summary-stats {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat-mini {
      flex: 1;
      background: white;
      border-radius: 20px;
      padding: 16px;
      text-align: center;
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
    }
    .stat-mini-label {
      font-size: 12px;
      color: var(--text-secondary);
      font-weight: 600;
      margin-bottom: 6px;
    }
    .stat-mini-value {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
    }
    ::ng-deep .report-tabs .p-tabview-panels {
      padding: 16px 0;
    }
    .user-stats {
      margin-bottom: 16px;
    }
    .user-stat-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .user-total {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .user-detail-stats {
      display: flex;
      gap: 24px;
    }
    .detail-stat {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .detail-label {
      font-size: 12px;
      color: var(--text-secondary);
    }
    .detail-value {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .subsection-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 16px 0 8px;
    }
    .no-data {
      text-align: center;
      padding: 20px;
      color: var(--text-secondary);
      font-size: 14px;
    }
    .compare-cards {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }
    .compare-card {
      flex: 1;
      border-radius: 20px;
      padding: 20px;
      text-align: center;
    }
    .wife-card {
      background: rgba(255, 122, 162, 0.1);
    }
    .husband-card {
      background: rgba(123, 200, 246, 0.1);
    }
    .compare-label {
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .wife-card .compare-label {
      color: var(--primary);
    }
    .husband-card .compare-label {
      color: var(--secondary);
    }
    .compare-value {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .compare-divider {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-secondary);
    }
    .difference-card {
      background: white;
      border-radius: 20px;
      padding: 20px;
      text-align: center;
      margin-bottom: 16px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
    }
    .difference-card.positive {
      border: 2px solid var(--primary);
    }
    .difference-card.negative {
      border: 2px solid var(--secondary);
    }
    .diff-label {
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 600;
    }
    .diff-value {
      font-size: 24px;
      font-weight: 700;
      margin: 8px 0;
    }
    .difference-card.positive .diff-value {
      color: var(--primary);
    }
    .difference-card.negative .diff-value {
      color: var(--secondary);
    }
    .diff-note {
      font-size: 13px;
      color: var(--text-secondary);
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
export class ReportComponent implements OnInit {
  periods = [
    { label: 'Hôm nay', value: 'today' as FilterPeriod },
    { label: 'Tuần này', value: 'week' as FilterPeriod },
    { label: 'Tháng này', value: 'month' as FilterPeriod },
    { label: 'Năm này', value: 'year' as FilterPeriod },
    { label: 'Tùy chọn', value: 'custom' as FilterPeriod }
  ];

  currentPeriod: FilterPeriod = 'month';
  activeTab = 0;
  customRange: DateRange = {
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date()
  };

  totalAmount = 0;
  transactionCount = 0;
  dailyAverage = 0;
  wifeTotal = 0;
  husbandTotal = 0;
  wifeCount = 0;
  husbandCount = 0;
  wifeAverage = 0;
  husbandAverage = 0;
  difference = 0;

  wifeTransactions: Expense[] = [];
  husbandTransactions: Expense[] = [];

  wifeBarData: any;
  husbandBarData: any;
  comparePieData: any;
  comparePieOptions: any;
  barOptions: any;

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.initChartOptions();
    this.loadData();
  }

  setPeriod(period: FilterPeriod): void {
    this.currentPeriod = period;
    this.loadData();
  }

  onCustomRangeChange(): void {
    if (this.currentPeriod === 'custom') {
      this.loadData();
    }
  }

  private loadData(): void {
    const range = this.expenseService.getDateRange(
      this.currentPeriod,
      this.currentPeriod === 'custom' ? this.customRange : undefined
    );

    const expenses = this.expenseService.getByDateRange(range);

    this.wifeTransactions = expenses.filter(e => e.userId === 1);
    this.husbandTransactions = expenses.filter(e => e.userId === 2);

    this.wifeTotal = this.wifeTransactions.reduce((s, e) => s + e.amount, 0);
    this.husbandTotal = this.husbandTransactions.reduce((s, e) => s + e.amount, 0);
    this.totalAmount = this.wifeTotal + this.husbandTotal;
    this.transactionCount = expenses.length;
    this.wifeCount = this.wifeTransactions.length;
    this.husbandCount = this.husbandTransactions.length;

    const daysDiff = Math.max(1, Math.ceil((range.endDate.getTime() - range.startDate.getTime()) / (1000 * 60 * 60 * 24)));
    this.dailyAverage = Math.round(this.totalAmount / daysDiff);
    this.wifeAverage = this.wifeCount > 0 ? Math.round(this.wifeTotal / this.wifeCount) : 0;
    this.husbandAverage = this.husbandCount > 0 ? Math.round(this.husbandTotal / this.husbandCount) : 0;

    this.difference = this.wifeTotal - this.husbandTotal;

    this.updateCharts();
  }

  private updateCharts(): void {
    const wifeDaily = this.getDailyBreakdown(this.wifeTransactions);
    const husbandDaily = this.getDailyBreakdown(this.husbandTransactions);

    this.wifeBarData = {
      labels: wifeDaily.labels,
      datasets: [{
        label: 'Chi tiêu',
        data: wifeDaily.amounts,
        backgroundColor: '#FF7AA2',
        borderRadius: 6
      }]
    };

    this.husbandBarData = {
      labels: husbandDaily.labels,
      datasets: [{
        label: 'Chi tiêu',
        data: husbandDaily.amounts,
        backgroundColor: '#7BC8F6',
        borderRadius: 6
      }]
    };

    this.comparePieData = {
      labels: ['Vợ', 'Chồng'],
      datasets: [{
        data: [this.wifeTotal, this.husbandTotal],
        backgroundColor: ['#FF7AA2', '#7BC8F6'],
        borderWidth: 0
      }]
    };
  }

  private getDailyBreakdown(expenses: Expense[]): { labels: string[]; amounts: number[] } {
    const map = new Map<string, number>();
    expenses.forEach(e => {
      const d = new Date(e.expenseDate);
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      map.set(label, (map.get(label) || 0) + e.amount);
    });

    const entries = Array.from(map.entries());
    if (entries.length > 7) {
      entries.sort((a, b) => {
        const [da, ma] = a[0].split('/').map(Number);
        const [db, mb] = b[0].split('/').map(Number);
        return ma === mb ? da - db : ma - mb;
      });
      const last7 = entries.slice(-7);
      return {
        labels: last7.map(e => e[0]),
        amounts: last7.map(e => e[1])
      };
    }

    return {
      labels: entries.map(e => e[0]),
      amounts: entries.map(e => e[1])
    };
  }

  private initChartOptions(): void {
    this.barOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Nunito', size: 10 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: {
            font: { family: 'Nunito', size: 10 },
            callback: (value: number) => value >= 1000000 ? (value / 1000000).toFixed(1) + 'M' : value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value
          }
        }
      }
    };

    this.comparePieOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 16,
            font: { family: 'Nunito', size: 13 }
          }
        }
      }
    };
  }
}
