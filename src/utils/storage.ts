import { MoneyMateData, Transaction } from '../types';
import { createEmptyData } from '../data/sampleData';
import { generateId, getCurrentMonthKey, getTodayISO } from './format';

const STORAGE_KEY = 'moneymate_v1_data';

export function loadData(): MoneyMateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyData();
    }
    const parsed = JSON.parse(raw) as Partial<MoneyMateData>;
    return normalizeData(parsed);
  } catch {
    return createEmptyData();
  }
}

export function normalizeData(parsed: Partial<MoneyMateData>): MoneyMateData {
  const fallback = createEmptyData();
  return {
    version: 1,
    transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    recurringExpenses: Array.isArray(parsed.recurringExpenses) ? parsed.recurringExpenses : [],
    savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : [],
    billSplits: Array.isArray(parsed.billSplits) ? parsed.billSplits : [],
    lendBorrow: Array.isArray(parsed.lendBorrow) ? parsed.lendBorrow : [],
    bankAccounts: Array.isArray(parsed.bankAccounts) ? parsed.bankAccounts : [],
    reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
    settings: {
      ...fallback.settings,
      ...(parsed.settings || {}),
      monthlyBudget:
        parsed.settings?.monthlyBudget && Number(parsed.settings.monthlyBudget) > 0
          ? Number(parsed.settings.monthlyBudget)
          : fallback.settings.monthlyBudget,
      theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light',
    },
  };
}

export function saveData(data: MoneyMateData): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Device storage is full. Try removing old receipt photos or exporting a backup.'
        : 'Unable to save data on this device.',
    };
  }
}

function getISOWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Automatically adds due recurring expenses (idempotent per month/week key).
 */
export function processRecurringExpenses(data: MoneyMateData): {
  data: MoneyMateData;
  addedCount: number;
} {
  const now = new Date();
  const todayISO = getTodayISO();
  const currentMonthKey = getCurrentMonthKey();
  const currentWeekKey = getISOWeekKey(now);
  const todayDay = now.getDate();

  const newTransactions: Transaction[] = [];
  let changed = false;

  const updatedRecurring = data.recurringExpenses.map((rec) => {
    if (!rec.active) return rec;
    if (rec.startDate > todayISO) return rec;

    if (rec.frequency === 'monthly') {
      if (todayDay >= Math.min(rec.dayOfMonth, 28) && rec.lastGeneratedKey !== currentMonthKey) {
        const dueDay = String(Math.min(rec.dayOfMonth, 28)).padStart(2, '0');
        newTransactions.push({
          id: generateId('tx_rec'),
          type: 'expense',
          amount: rec.amount,
          category: rec.category,
          title: rec.title,
          date: `${currentMonthKey}-${dueDay}`,
          paymentMode: rec.paymentMode,
          note: rec.note ? `${rec.note} (Auto-added)` : 'Recurring expense (Auto-added)',
          recurringId: rec.id,
          createdAt: Date.now(),
        });
        changed = true;
        return { ...rec, lastGeneratedKey: currentMonthKey };
      }
    } else if (rec.frequency === 'weekly') {
      if (rec.lastGeneratedKey !== currentWeekKey) {
        newTransactions.push({
          id: generateId('tx_rec'),
          type: 'expense',
          amount: rec.amount,
          category: rec.category,
          title: rec.title,
          date: todayISO,
          paymentMode: rec.paymentMode,
          note: rec.note ? `${rec.note} (Auto-added)` : 'Weekly recurring expense',
          recurringId: rec.id,
          createdAt: Date.now(),
        });
        changed = true;
        return { ...rec, lastGeneratedKey: currentWeekKey };
      }
    }

    return rec;
  });

  if (!changed) {
    return { data, addedCount: 0 };
  }

  return {
    data: {
      ...data,
      transactions: [...newTransactions, ...data.transactions],
      recurringExpenses: updatedRecurring,
    },
    addedCount: newTransactions.length,
  };
}
