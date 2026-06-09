import { Routes } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { LoginComponent } from '@pages/login/login.component';
import { DashboardComponent } from '@pages/dashboard/dashboard.component';
import { ExpenseComponent } from '@pages/expense/expense.component';
import { ReportComponent } from '@pages/report/report.component';
import { SummaryComponent } from '@pages/summary/summary.component';
import { ProfileComponent } from '@pages/profile/profile.component';
import { MainLayoutComponent } from '@layouts/main-layout/main-layout.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'expense', component: ExpenseComponent },
      { path: 'report', component: ReportComponent },
      { path: 'summary', component: SummaryComponent },
      { path: 'profile', component: ProfileComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
