import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TabViewModule } from 'primeng/tabview';
import { ExpenseService } from '@services/expense.service';
import { SummaryRow } from '@models/expense.model';
import { VndCurrencyPipe } from '@shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    TabViewModule,
    VndCurrencyPipe
  ],
  template: `
    <div class="page-content summary-page">
      <h1 class="page-title">Tổng Hợp</h1>

      <p-tabView [(activeIndex)]="activeTab" (onChange)="onTabChange($event)" styleClass="summary-tabs">
        <p-tabPanel header="Theo ngày">
          <p-table
            [value]="dayData"
            [paginator]="true"
            [rows]="10"
            styleClass="p-datatable-sm"
            [responsiveLayout]="'scroll'">
            <ng-template pTemplate="header">
              <tr>
                <th>Ngày</th>
                <th class="text-right wife-col">Vợ</th>
                <th class="text-right husband-col">Chồng</th>
                <th class="text-right">Tổng</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-row>
              <tr>
                <td>{{ row.label }}</td>
                <td class="text-right wife-col">{{ row.wifeAmount | vndCurrency }}</td>
                <td class="text-right husband-col">{{ row.husbandAmount | vndCurrency }}</td>
                <td class="text-right font-bold">{{ row.total | vndCurrency }}</td>
              </tr>
            </ng-template>
            <ng-template pTemplate="footer" *ngIf="dayData.length > 0">
              <tr class="total-row">
                <td>Tổng cộng</td>
                <td class="text-right wife-col">{{ dayWifeTotal | vndCurrency }}</td>
                <td class="text-right husband-col">{{ dayHusbandTotal | vndCurrency }}</td>
                <td class="text-right font-bold">{{ dayGrandTotal | vndCurrency }}</td>
              </tr>
            </ng-template>
          </p-table>
        </p-tabPanel>

        <p-tabPanel header="Theo tháng">
          <p-table
            [value]="monthData"
            [paginator]="true"
            [rows]="10"
            styleClass="p-datatable-sm"
            [responsiveLayout]="'scroll'">
            <ng-template pTemplate="header">
              <tr>
                <th>Tháng</th>
                <th class="text-right wife-col">Vợ</th>
                <th class="text-right husband-col">Chồng</th>
                <th class="text-right">Tổng</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-row>
              <tr>
                <td>{{ row.label }}</td>
                <td class="text-right wife-col">{{ row.wifeAmount | vndCurrency }}</td>
                <td class="text-right husband-col">{{ row.husbandAmount | vndCurrency }}</td>
                <td class="text-right font-bold">{{ row.total | vndCurrency }}</td>
              </tr>
            </ng-template>
            <ng-template pTemplate="footer" *ngIf="monthData.length > 0">
              <tr class="total-row">
                <td>Tổng cộng</td>
                <td class="text-right wife-col">{{ monthWifeTotal | vndCurrency }}</td>
                <td class="text-right husband-col">{{ monthHusbandTotal | vndCurrency }}</td>
                <td class="text-right font-bold">{{ monthGrandTotal | vndCurrency }}</td>
              </tr>
            </ng-template>
          </p-table>
        </p-tabPanel>

        <p-tabPanel header="Theo năm">
          <p-table
            [value]="yearData"
            [paginator]="true"
            [rows]="10"
            styleClass="p-datatable-sm"
            [responsiveLayout]="'scroll'">
            <ng-template pTemplate="header">
              <tr>
                <th>Năm</th>
                <th class="text-right wife-col">Vợ</th>
                <th class="text-right husband-col">Chồng</th>
                <th class="text-right">Tổng</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-row>
              <tr>
                <td>{{ row.label }}</td>
                <td class="text-right wife-col">{{ row.wifeAmount | vndCurrency }}</td>
                <td class="text-right husband-col">{{ row.husbandAmount | vndCurrency }}</td>
                <td class="text-right font-bold">{{ row.total | vndCurrency }}</td>
              </tr>
            </ng-template>
            <ng-template pTemplate="footer" *ngIf="yearData.length > 0">
              <tr class="total-row">
                <td>Tổng cộng</td>
                <td class="text-right wife-col">{{ yearWifeTotal | vndCurrency }}</td>
                <td class="text-right husband-col">{{ yearHusbandTotal | vndCurrency }}</td>
                <td class="text-right font-bold">{{ yearGrandTotal | vndCurrency }}</td>
              </tr>
            </ng-template>
          </p-table>
        </p-tabPanel>
      </p-tabView>
    </div>
  `,
  styles: [`
    .summary-page {
      animation: fadeInUp 0.3s ease-out;
    }
    .page-title {
      font-size: 22px;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0 0 16px;
    }
    ::ng-deep .summary-tabs .p-tabview-panels {
      padding: 16px 0;
    }
    ::ng-deep .p-datatable-sm {
      font-family: 'Nunito', sans-serif;
    }
    ::ng-deep .p-datatable-sm .p-datatable-thead > tr > th {
      background: var(--background) !important;
      font-weight: 700 !important;
      font-size: 13px !important;
      padding: 12px !important;
    }
    ::ng-deep .p-datatable-sm .p-datatable-tbody > tr > td {
      padding: 12px !important;
      font-size: 14px !important;
    }
    .text-right {
      text-align: right !important;
    }
    .wife-col {
      color: var(--primary);
    }
    .husband-col {
      color: var(--secondary);
    }
    .font-bold {
      font-weight: 700 !important;
    }
    ::ng-deep .total-row {
      background: var(--background) !important;
    }
    ::ng-deep .total-row td {
      font-weight: 700 !important;
      border-top: 2px solid var(--border) !important;
    }
  `]
})
export class SummaryComponent implements OnInit {
  activeTab = 0;
  dayData: SummaryRow[] = [];
  monthData: SummaryRow[] = [];
  yearData: SummaryRow[] = [];

  dayWifeTotal = 0;
  dayHusbandTotal = 0;
  dayGrandTotal = 0;
  monthWifeTotal = 0;
  monthHusbandTotal = 0;
  monthGrandTotal = 0;
  yearWifeTotal = 0;
  yearHusbandTotal = 0;
  yearGrandTotal = 0;

  constructor(private expenseService: ExpenseService) {}

  ngOnInit(): void {
    this.loadData();
  }

  onTabChange(event: any): void {
    this.activeTab = event.index;
  }

  private loadData(): void {
    this.dayData = this.expenseService.getSummaryByDay();
    this.monthData = this.expenseService.getSummaryByMonth();
    this.yearData = this.expenseService.getSummaryByYear();

    this.dayWifeTotal = this.dayData.reduce((s, r) => s + r.wifeAmount, 0);
    this.dayHusbandTotal = this.dayData.reduce((s, r) => s + r.husbandAmount, 0);
    this.dayGrandTotal = this.dayData.reduce((s, r) => s + r.total, 0);

    this.monthWifeTotal = this.monthData.reduce((s, r) => s + r.wifeAmount, 0);
    this.monthHusbandTotal = this.monthData.reduce((s, r) => s + r.husbandAmount, 0);
    this.monthGrandTotal = this.monthData.reduce((s, r) => s + r.total, 0);

    this.yearWifeTotal = this.yearData.reduce((s, r) => s + r.wifeAmount, 0);
    this.yearHusbandTotal = this.yearData.reduce((s, r) => s + r.husbandAmount, 0);
    this.yearGrandTotal = this.yearData.reduce((s, r) => s + r.total, 0);
  }
}
