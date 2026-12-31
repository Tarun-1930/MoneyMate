export type TransactionType = 'expense' | 'income';

export type ExpenseCategory = 'Food' | 'Travel' | 'Study' | 'Bills' | 'Shopping' | 'Other';
export type IncomeCategory = 'Pocket Money' | 'Salary' | 'Freelance' | 'Gift' | 'Other';
export type TransactionCategory = ExpenseCategory | IncomeCategory;

export type PaymentMode = 'UPI' | 'Cash' | 'Card';

export type MainTab = 'home' | 'history' | 'tools' | 'more';

export type ToolSubView = 'emi' | 'split' | 'lend' | 'calculators' | 'banks';
export type MoreSubView = 'menu' | 'savings' | 'recurring' | 'reminders' | 'insights' | 'summary' | 'security';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  title: string;
  date: string; // YYYY-MM-DD
  paymentMode: PaymentMode;
  note?: string;
  receiptDataUrl?: string;
  recurringId?: string;
  createdAt: number;
}

export interface RecurringExpense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paymentMode: PaymentMode;
  frequency: 'monthly' | 'weekly';
  dayOfMonth: number; // 1-28 for monthly
  startDate: string; // YYYY-MM-DD
  active: boolean;
  lastGeneratedKey?: string; // e.g., "2026-12" or "2026-W52"
  note?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate?: string; // YYYY-MM-DD
  createdAt: number;
}

export interface SplitParticipant {
  id: string;
  name: string;
  share: number;
  settled: boolean;
}

export interface BillSplit {
  id: string;
  title: string;
  totalAmount: number;
  paidById: string;
  date: string; // YYYY-MM-DD
  mode: 'equal' | 'custom';
  participants: SplitParticipant[];
  note?: string;
}

export interface LendBorrowEntry {
  id: string;
  direction: 'lent' | 'borrowed';
  person: string;
  amount: number;
  date: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: 'unpaid' | 'paid';
  note?: string;
}

export interface BankAccountEntry {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface BankAccount {
  id: string;
  nickname: string;
  openingBalance: number;
  entries: BankAccountEntry[];
  createdAt: number;
}

export type ReminderType = 'Bill' | 'EMI' | 'Recharge' | 'Repayment' | 'Other';
export type ReminderFrequency = 'once' | 'monthly' | 'quarterly' | 'yearly';

export interface Reminder {
  id: string;
  title: string;
  type: ReminderType;
  amount?: number;
  dueDate: string; // YYYY-MM-DD
  frequency: ReminderFrequency;
  completed: boolean;
  note?: string;
}

export interface AppSettings {
  monthlyBudget: number;
  theme: 'light' | 'dark';
  pinHash?: string;
  pinSalt?: string;
  pinEnabled: boolean;
  biometricEnabled: boolean;
  biometricCredentialId?: string;
  sampleDataLoaded: boolean;
}

export interface MoneyMateData {
  version: number;
  transactions: Transaction[];
  recurringExpenses: RecurringExpense[];
  savingsGoals: SavingsGoal[];
  billSplits: BillSplit[];
  lendBorrow: LendBorrowEntry[];
  bankAccounts: BankAccount[];
  reminders: Reminder[];
  settings: AppSettings;
}
