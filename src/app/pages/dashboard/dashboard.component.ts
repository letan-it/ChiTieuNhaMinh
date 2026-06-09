import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '@services/auth.service';
import { ExpenseService } from '@services/expense.service';
import { User } from '@models/user.model';
import { Expense } from '@models/expense.model';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { TransactionCardComponent } from '@shared/components/transaction-card/transaction-card.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { VndCurrencyPipe } from '@shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ChartModule,
    CardModule,
    ButtonModule,
    StatCardComponent,
    TransactionCardComponent,
    EmptyStateComponent,
    VndCurrencyPipe
  ],
  template: `
    <div class="page-content dashboard-page">
      <div class="dashboard-header">
        <div class="greeting">
          <h1>Xin chào, {{ currentUser?.displayName || 'bạn' }}!</h1>
          <p class="date-text">{{ todayText }}</p>
        </div>
        <img
          [src]="currentUser?.avatar || 'assets/avatars/wife.png'"
          alt="avatar"
          class="header-avatar"
          [class.wife]="currentUser?.id === 1"
          [class.husband]="currentUser?.id === 2">
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <app-stat-card
          label="Hôm nay"
          [amount]="todayTotal"
          icon="pi-calendar"
          color="var(--primary)">
        </app-stat-card>
        <app-stat-card
          label="Tuần này"
          [amount]="weekTotal"
          icon="pi-calendar"
          color="var(--secondary)">
        </app-stat-card>
        <app-stat-card
          label="Tháng này"
          [amount]="monthTotal"
          icon="pi-calendar"
          color="var(--success)">
        </app-stat-card>
        <app-stat-card
          label="Năm nay"
          [amount]="yearTotal"
          icon="pi-calendar"
          color="var(--warning)">
        </app-stat-card>
      </div>

      <!-- Charts -->
      <div class="charts-section" *ngIf="hasRealData">
        <p-card styleClass="chart-card">
          <ng-template pTemplate="header">
            <div class="chart-header">Chi tiêu Vợ & Chồng</div>
          </ng-template>
          <p-chart
            type="doughnut"
            [data]="pieData"
            [options]="pieOptions"
            height="200px">
          </p-chart>
        </p-card>

        <p-card styleClass="chart-card">
          <ng-template pTemplate="header">
            <div class="chart-header">Xu hướng 30 ngày</div>
          </ng-template>
          <p-chart
            type="line"
            [data]="lineData"
            [options]="lineOptions"
            height="200px">
          </p-chart>
        </p-card>
      </div>

      <!-- Recent Transactions -->
      <div class="transactions-section" *ngIf="hasRealData">
        <div class="section-header">
          <h2>Giao dịch gần đây</h2>
          <button
            pButton
            type="button"
            label="Xem tất cả"
            class="p-button-text p-button-sm"
            (click)="goToExpense()">
          </button>
        </div>
        <app-transaction-card
          *ngFor="let t of recentTransactions"
          [expense]="t"
          (select)="onTransactionSelect($event)">
        </app-transaction-card>
      </div>

      <!-- Empty State -->
      <app-empty-state
        *ngIf="!hasRealData"
        (action)="goToExpense()">
      </app-empty-state>
    </div>
  `,
  styles: [`
    .dashboard-page {
      animation: fadeInUp 0.4s ease-out;
    }
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .greeting h1 {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }
    .date-text {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 4px 0 0;
    }
    .header-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .header-avatar.wife {
      border-color: var(--primary);
    }
    .header-avatar.husband {
      border-color: var(--secondary);
    }
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 20px;
    }
    .charts-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 20px;
    }
    ::ng-deep .chart-card .p-card-content {
      padding: 0;
    }
    .chart-header {
      padding: 16px 16px 0;
      font-weight: 700;
      font-size: 16px;
      color: var(--text-primary);
    }
    .transactions-section {
      margin-bottom: 20px;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .section-header h2 {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  todayText = '';
  todayTotal = 0;
  weekTotal = 0;
  monthTotal = 0;
  yearTotal = 0;
  recentTransactions: Expense[] = [];
  hasRealData = false;

  pieData: any;
  pieOptions: any;
  lineData: any;
  lineOptions: any;

  constructor(
    private authService: AuthService,
    private expenseService: ExpenseService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.setTodayText();
    this.loadData();
    this.initCharts();
  }

  private setTodayText(): void {
    const d = new Date();
    const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    this.todayText = `${days[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }

  private loadData(): void {
    const today = this.expenseService.getTotalByPeriod('today');
    const week = this.expenseService.getTotalByPeriod('week');
    const month = this.expenseService.getTotalByPeriod('month');
    const year = this.expenseService.getTotalByPeriod('year');

    this.todayTotal = today.total;
    this.weekTotal = week.total;
    this.monthTotal = month.total;
    this.yearTotal = year.total;

    this.hasRealData = this.expenseService.getAll().some(e => e.amount > 0);

    if (this.hasRealData) {
      this.recentTransactions = this.expenseService.getRecent(5);
      this.updateCharts(today, week);
    }
  }

  private updateCharts(today: any, week: any): void {
    this.pieData = {
      labels: ['Vợ', 'Chồng'],
      datasets: [{
        data: [today.wife, today.husband],
        backgroundColor: ['#FF7AA2', '#7BC8F6'],
        borderWidth: 0,
        hoverOffset: 4
      }]
    };

    const daily = this.expenseService.getDailyData(30);
    this.lineData = {
      labels: daily.labels,
      datasets: [
        {
          label: 'Vợ',
          data: daily.wife,
          borderColor: '#FF7AA2',
          backgroundColor: 'rgba(255, 122, 162, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 2,
          pointHoverRadius: 5
        },
        {
          label: 'Chồng',
          data: daily.husband,
          borderColor: '#7BC8F6',
          backgroundColor: 'rgba(123, 200, 246, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 2,
          pointHoverRadius: 5
        }
      ]
    };
  }

  private initCharts(): void {
    this.pieOptions = {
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
      },
      cutout: '65%'
    };

    this.lineOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 12,
            font: { family: 'Nunito', size: 12 }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Nunito', size: 10 }, maxTicksLimit: 8 }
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
  }

  goToExpense(): void {
    this.router.navigate(['/expense']);
  }

  onTransactionSelect(expense: Expense): void {
    this.router.navigate(['/expense'], { state: { editExpense: expense } });
  }
}
