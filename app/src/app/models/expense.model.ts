export interface Expense {
  id: number;
  userId: number;
  title: string;
  amount: number;
  note: string;
  image: string | null;
  expenseDate: string;
  expenseTime: string;
  createdAt: string;
  updatedAt?: string;
}

export function createDefaultExpenses(): Expense[] {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      userId: 1,
      title: 'Bắt đầu nào',
      amount: 0,
      note: 'Khởi tạo hệ thống',
      image: null,
      expenseDate: today,
      expenseTime: '00:00',
      createdAt: now
    },
    {
      id: 2,
      userId: 2,
      title: 'Bắt đầu nào',
      amount: 0,
      note: 'Khởi tạo hệ thống',
      image: null,
      expenseDate: today,
      expenseTime: '00:00',
      createdAt: now
    }
  ];
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export type FilterPeriod = 'today' | 'week' | 'month' | 'year' | 'custom';

export interface SummaryRow {
  label: string;
  wifeAmount: number;
  husbandAmount: number;
  total: number;
}
