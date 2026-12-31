import React from 'react';
import {
  Utensils,
  Car,
  BookOpen,
  ReceiptText,
  ShoppingBag,
  MoreHorizontal,
  Wallet,
  Briefcase,
  Laptop,
  Gift,
} from 'lucide-react';
import { ExpenseCategory, IncomeCategory, PaymentMode, TransactionCategory } from '../types';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Travel',
  'Study',
  'Bills',
  'Shopping',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Pocket Money',
  'Salary',
  'Freelance',
  'Gift',
  'Other',
];

export const PAYMENT_MODES: PaymentMode[] = ['UPI', 'Cash', 'Card'];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food: '#1D63DC',
  Travel: '#0E7490',
  Study: '#4F46E5',
  Bills: '#D97706',
  Shopping: '#DC2626',
  Other: '#64748B',
};

export const CATEGORY_BG_CLASSES: Record<TransactionCategory, string> = {
  Food: 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
  Travel: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-300',
  Study: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
  Bills: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  Shopping: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
  'Pocket Money': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  Salary: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  Freelance: 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
  Gift: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  Other: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function getCategoryIcon(
  category: TransactionCategory,
  className = 'w-5 h-5'
): React.ReactNode {
  switch (category) {
    case 'Food':
      return <Utensils className={className} strokeWidth={1.9} />;
    case 'Travel':
      return <Car className={className} strokeWidth={1.9} />;
    case 'Study':
      return <BookOpen className={className} strokeWidth={1.9} />;
    case 'Bills':
      return <ReceiptText className={className} strokeWidth={1.9} />;
    case 'Shopping':
      return <ShoppingBag className={className} strokeWidth={1.9} />;
    case 'Pocket Money':
      return <Wallet className={className} strokeWidth={1.9} />;
    case 'Salary':
      return <Briefcase className={className} strokeWidth={1.9} />;
    case 'Freelance':
      return <Laptop className={className} strokeWidth={1.9} />;
    case 'Gift':
      return <Gift className={className} strokeWidth={1.9} />;
    default:
      return <MoreHorizontal className={className} strokeWidth={1.9} />;
  }
}
