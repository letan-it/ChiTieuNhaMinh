import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastModule, ConfirmDialogModule],
  template: `
    <div class="app-wrapper">
      <div class="app-container">
        <router-outlet></router-outlet>
        <p-toast position="top-center"></p-toast>
        <p-confirmDialog
          [style]="{width: '90%', maxWidth: '360px'}"
          [breakpoints]="{'960px': '90vw'}"
          acceptButtonStyleClass="p-button-primary"
          rejectButtonStyleClass="p-button-outlined">
        </p-confirmDialog>
      </div>
    </div>
  `
})
export class AppComponent {}
