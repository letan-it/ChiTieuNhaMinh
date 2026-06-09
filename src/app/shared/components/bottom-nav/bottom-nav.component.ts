import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="bottom-nav">
      <div class="nav-items">
        <button
          *ngFor="let item of navItems"
          class="nav-item"
          [class.active]="isActive(item.route)"
          (click)="navigate(item.route)">
          <i class="pi" [class]="item.icon"></i>
          <span class="nav-label">{{ item.label }}</span>
        </button>
      </div>
      <div class="safe-area-bottom"></div>
    </nav>
  `,
  styles: [`
    .bottom-nav {
      position: sticky;
      bottom: 0;
      left: 0;
      right: 0;
      background: white;
      border-top: 1px solid var(--border);
      z-index: 1000;
      backdrop-filter: blur(10px);
      background: rgba(255, 255, 255, 0.95);
    }
    .nav-items {
      display: flex;
      justify-content: space-around;
      align-items: center;
      height: 64px;
      padding: 0 8px;
    }
    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      flex: 1;
      height: 100%;
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-secondary);
      transition: all 0.2s ease;
      padding: 8px 0;
      border-radius: 16px;
    }
    .nav-item:active {
      transform: scale(0.95);
    }
    .nav-item.active {
      color: var(--primary);
    }
    .nav-item i {
      font-size: 20px;
      transition: all 0.2s ease;
    }
    .nav-item.active i {
      font-size: 22px;
    }
    .nav-label {
      font-size: 11px;
      font-weight: 600;
      font-family: 'Nunito', sans-serif;
    }
    .safe-area-bottom {
      height: env(safe-area-inset-bottom, 0px);
    }
  `]
})
export class BottomNavComponent {
  currentRoute = '/dashboard';

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'pi-home', route: '/dashboard' },
    { label: 'Ghi Chi', icon: 'pi-pencil', route: '/expense' },
    { label: 'Báo Cáo', icon: 'pi-chart-bar', route: '/report' },
    { label: 'Tổng Hợp', icon: 'pi-chart-line', route: '/summary' },
    { label: 'Tài Khoản', icon: 'pi-user', route: '/profile' }
  ];

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        this.currentRoute = e.urlAfterRedirects || e.url;
      });
  }

  isActive(route: string): boolean {
    return this.currentRoute === route;
  }

  navigate(route: string): void {
    if (this.currentRoute !== route) {
      this.router.navigate([route]);
    }
  }
}
