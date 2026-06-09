import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Expense, createDefaultExpenses, DateRange, FilterPeriod, SummaryRow } from '@models/expense.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private expensesSubject = new BehaviorSubject<Expense[]>([]);
  public expenses$: Observable<Expense[]> = this.expensesSubject.asObservable();

  private readonly STORAGE_KEY = 'expenses';

  constructor(private storage: StorageService) {
    this.initializeExpenses();
  }

  private initializeExpenses(): void {
    let expenses = this.storage.getItem<Expense[]>(this.STORAGE_KEY);
    if (!expenses || expenses.length === 0) {
      expenses = createDefaultExpenses();
      this.storage.setItem(this.STORAGE_KEY, expenses);
    }
    this.expensesSubject.next(expenses);
  }

  private saveAndEmit(expenses: Expense[]): void {
    this.storage.setItem(this.STORAGE_KEY, expenses);
    this.expensesSubject.next([...expenses]);
  }

  getAll(): Expense[] {
    return [...this.expensesSubject.value];
  }

  getById(id: number): Expense | undefined {
    return this.expensesSubject.value.find(e => e.id === id);
  }

  add(expense: Omit<Expense, 'id' | 'createdAt'>): Expense {
    const expenses = this.expensesSubject.value;
    const newExpense: Expense = {
      ...expense,
      id: this.getNextId(),
      createdAt: new Date().toISOString()
    };
    expenses.push(newExpense);
    this.saveAndEmit(expenses);
    return newExpense;
  }

  update(id: number, updates: Partial<Expense>): Expense | null {
    const expenses = this.expensesSubject.value;
    const index = expenses.findIndex(e => e.id === id);
    if (index === -1) return null;

    expenses[index] = {
      ...expenses[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveAndEmit(expenses);
    return expenses[index];
  }

  delete(id: number): boolean {
    const expenses = this.expensesSubject.value;
    const index = expenses.findIndex(e => e.id === id);
    if (index === -1) return false;

    expenses.splice(index, 1);
    this.saveAndEmit(expenses);
    return true;
  }

  private getNextId(): number {
    const expenses = this.expensesSubject.value;
    return expenses.length > 0 ? Math.max(...expenses.map(e => e.id)) + 1 : 1;
  }

  getByDateRange(range: DateRange): Expense[] {
    return this.expensesSubject.value.filter(e => {
      const d = new Date(e.expenseDate);
      return d >= range.startDate && d <= range.endDate;
    });
  }

  getByUserId(userId: number): Expense[] {
    return this.expensesSubject.value.filter(e => e.userId === userId);
  }

  getRecent(limit: number = 10): Expense[] {
    return [...this.expensesSubject.value]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  getTotalByPeriod(period: FilterPeriod, customRange?: DateRange): { wife: number; husband: number; total: number } {
    const range = this.getDateRange(period, customRange);
    const expenses = this.getByDateRange(range);

    return {
      wife: expenses.filter(e => e.userId === 1).reduce((sum, e) => sum + e.amount, 0),
      husband: expenses.filter(e => e.userId === 2).reduce((sum, e) => sum + e.amount, 0),
      total: expenses.reduce((sum, e) => sum + e.amount, 0)
    };
  }

  getDailyData(days: number = 30): { labels: string[]; wife: number[]; husband: number[] } {
    const labels: string[] = [];
    const wife: number[] = [];
    const husband: number[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      labels.push(label);

      const dayExpenses = this.expensesSubject.value.filter(e => e.expenseDate === dateStr);
      wife.push(dayExpenses.filter(e => e.userId === 1).reduce((s, e) => s + e.amount, 0));
      husband.push(dayExpenses.filter(e => e.userId === 2).reduce((s, e) => s + e.amount, 0));
    }

    return { labels, wife, husband };
  }

  getSummaryByDay(): SummaryRow[] {
    const map = new Map<string, { wife: number; husband: number }>();

    this.expensesSubject.value.forEach(e => {
      const current = map.get(e.expenseDate) || { wife: 0, husband: 0 };
      if (e.userId === 1) current.wife += e.amount;
      else current.husband += e.amount;
      map.set(e.expenseDate, current);
    });

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, amounts]) => ({
        label: this.formatDate(date),
        wifeAmount: amounts.wife,
        husbandAmount: amounts.husband,
        total: amounts.wife + amounts.husband
      }));
  }

  getSummaryByMonth(): SummaryRow[] {
    const map = new Map<string, { wife: number; husband: number }>();

    this.expensesSubject.value.forEach(e => {
      const month = e.expenseDate.substring(0, 7);
      const current = map.get(month) || { wife: 0, husband: 0 };
      if (e.userId === 1) current.wife += e.amount;
      else current.husband += e.amount;
      map.set(month, current);
    });

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([month, amounts]) => ({
        label: month,
        wifeAmount: amounts.wife,
        husbandAmount: amounts.husband,
        total: amounts.wife + amounts.husband
      }));
  }

  getSummaryByYear(): SummaryRow[] {
    const map = new Map<string, { wife: number; husband: number }>();

    this.expensesSubject.value.forEach(e => {
      const year = e.expenseDate.substring(0, 4);
      const current = map.get(year) || { wife: 0, husband: 0 };
      if (e.userId === 1) current.wife += e.amount;
      else current.husband += e.amount;
      map.set(year, current);
    });

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([year, amounts]) => ({
        label: year,
        wifeAmount: amounts.wife,
        husbandAmount: amounts.husband,
        total: amounts.wife + amounts.husband
      }));
  }

  getDateRange(period: FilterPeriod, customRange?: DateRange): DateRange {
    const now = new Date();
    const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    switch (period) {
      case 'today': {
        const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
        return { startDate, endDate };
      }
      case 'week': {
        const startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        return { startDate, endDate };
      }
      case 'month': {
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
        return { startDate, endDate };
      }
      case 'year': {
        const startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
        return { startDate, endDate };
      }
      case 'custom':
        return customRange || { startDate: endDate, endDate };
      default:
        return { startDate: endDate, endDate };
    }
  }

  private formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  }

  importData(expenses: Expense[]): void {
    this.saveAndEmit(expenses);
  }

  clearAll(): void {
    const defaults = createDefaultExpenses();
    this.saveAndEmit(defaults);
  }
}
