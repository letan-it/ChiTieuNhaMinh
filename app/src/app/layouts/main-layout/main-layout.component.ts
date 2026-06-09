import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BottomNavComponent } from '@shared/components/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, BottomNavComponent],
  template: `
    <div class="main-layout">
      <div class="content-area">
        <router-outlet></router-outlet>
      </div>
      <app-bottom-nav></app-bottom-nav>
    </div>
  `,
  styles: [`
    .main-layout {
      display: flex;
      flex-direction: column;
      min-height: 100%;
      height: 100%;
    }
    .content-area {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
  `]
})
export class MainLayoutComponent {}
