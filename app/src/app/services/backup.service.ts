import { Injectable } from '@angular/core';
import { Expense } from '@models/expense.model';
import { StorageService } from './storage.service';
import { ExpenseService } from './expense.service';

export interface BackupData {
  version: string;
  exportDate: string;
  expenses: Expense[];
  settings?: Record<string, any>;
}

@Injectable({
  providedIn: 'root'
})
export class BackupService {
  constructor(
    private storage: StorageService,
    private expenseService: ExpenseService
  ) {}

  export(): void {
    const expenses = this.expenseService.getAll();
    const settings = this.storage.getItem('settings');

    const backup: BackupData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      expenses,
      settings: settings || {}
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async import(file: File): Promise<boolean> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const backup: BackupData = JSON.parse(e.target?.result as string);

          if (!backup.expenses || !Array.isArray(backup.expenses)) {
            resolve(false);
            return;
          }

          const validExpenses: Expense[] = backup.expenses.filter((e: any) =>
            e.id && e.userId && e.title !== undefined && e.amount !== undefined && e.expenseDate
          );

          if (validExpenses.length === 0) {
            resolve(false);
            return;
          }

          this.expenseService.importData(validExpenses);

          if (backup.settings) {
            this.storage.setItem('settings', backup.settings);
          }

          resolve(true);
        } catch {
          resolve(false);
        }
      };
      reader.onerror = () => resolve(false);
      reader.readAsText(file);
    });
  }
}
