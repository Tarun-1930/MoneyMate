import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Lightbulb,
} from 'lucide-react';
import {
  LendBorrowEntry,
  Reminder,
  ReminderFrequency,
  ReminderType,
  Transaction,
} from '../../types';
import {
  formatINR,
  formatShortDate,
  generateId,
  getCurrentMonthKey,
  getDaysFromToday,
  getMonthKey,
  getPreviousMonthKey,
  offsetDateISO,
} from '../../utils/format';

interface RemindersViewProps {
  reminders: Reminder[];
  lendBorrow: LendBorrowEntry[];
  onAddReminder: (r: Reminder) => void;
  onCompleteReminder: (id: string) => void;
  onDeleteReminder: (r: Reminder) => void;
  onMarkLendPaid: (id: string) => void;
}

const REMINDER_TYPES: ReminderType[] = ['Bill', 'EMI', 'Recharge', 'Repayment', 'Other'];

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  lendBorrow,
  onAddReminder,
  onCompleteReminder,
  onDeleteReminder,
  onMarkLendPaid,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ReminderType>('Bill');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(offsetDateISO(3));
  const [frequency, setFrequency] = useState<ReminderFrequency>('monthly');
  const [error, setError] = useState('');

  const sortedReminders = useMemo(
    () =>
      [...reminders].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      }),
    [reminders]
  );

  const unpaidRepayments = useMemo(
    () =>
      lendBorrow
        .filter((l) => l.status === 'unpaid')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [lendBorrow]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a reminder title.');
      return;
    }
    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }
    const amt = amount.trim() ? Number(amount) : undefined;
    if (amt !== undefined && (!Number.isFinite(amt) || amt <= 0)) {
      setError('Amount should be greater than ₹0.');
      return;
    }

    onAddReminder({
      id: generateId('rem'),
      title: title.trim(),
      type,
      amount: amt,
      dueDate,
      frequency,
      completed: false,
    });
    setTitle('');
    setAmount('');
    setError('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#1D63DC] dark:text-blue-400" />
            <span>Add Due Date Reminder</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Title
            </label>
            <input
              type="text"
              placeholder="e.g., Electricity Bill, Phone Recharge"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              maxLength={50}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ReminderType)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                {REMINDER_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Amount (optional)
              </label>
              <input
                type="number"
                min="1"
                placeholder="₹0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold tabular-nums text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Repeat
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as ReminderFrequency)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                <option value="once">One time</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold transition-colors"
          >
            Save Reminder
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {/* Bill / EMI / Recharge Reminders */}
          <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Bills, EMIs & Recharges
              </h3>
            </div>
            {sortedReminders.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No reminders added yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {sortedReminders.map((r) => {
                  const days = getDaysFromToday(r.dueDate);
                  const overdue = !r.completed && days < 0;
                  const soon = !r.completed && days >= 0 && days <= 3;
                  return (
                    <div key={r.id} className="p-4 sm:px-5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold truncate ${
                            r.completed
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {r.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          <span>{r.type}</span>
                          <span className="mx-1.5">·</span>
                          <span
                            className={
                              overdue
                                ? 'text-red-600 dark:text-red-400 font-semibold'
                                : soon
                                ? 'text-amber-600 dark:text-amber-400 font-semibold'
                                : ''
                            }
                          >
                            {overdue
                              ? `Overdue (${formatShortDate(r.dueDate)})`
                              : days === 0 && !r.completed
                              ? 'Due today'
                              : `Due ${formatShortDate(r.dueDate)}`}
                          </span>
                          {r.frequency !== 'once' && (
                            <>
                              <span className="mx-1.5">·</span>
                              <span className="capitalize">{r.frequency}</span>
                            </>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {r.amount ? (
                          <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                            {formatINR(r.amount)}
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onCompleteReminder(r.id)}
                          aria-label={r.completed ? 'Undo done' : 'Mark paid'}
                          className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                            r.completed
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-blue-50 text-[#0B3B8C] hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{r.completed ? 'Done' : 'Paid'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteReminder(r)}
                          aria-label={`Delete ${r.title}`}
                          className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Auto-surfaced Lend & Borrow Repayments */}
          {unpaidRepayments.length > 0 && (
            <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Upcoming Repayments (From Lend & Borrow)
                </h3>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {unpaidRepayments.map((item) => {
                  const overdue = getDaysFromToday(item.dueDate) < 0;
                  return (
                    <div key={item.id} className="p-4 sm:px-5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {item.direction === 'lent' ? 'Collect from' : 'Pay'} {item.person}
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${
                            overdue
                              ? 'text-red-600 dark:text-red-400 font-semibold'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {overdue
                            ? `Overdue since ${formatShortDate(item.dueDate)}`
                            : `Due ${formatShortDate(item.dueDate)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                          {formatINR(item.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onMarkLendPaid(item.id)}
                          className="min-h-[36px] px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
                        >
                          Mark Paid
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

interface InsightsViewProps {
  transactions: Transaction[];
  monthlyBudget: number;
}

export const InsightsView: React.FC<InsightsViewProps> = ({ transactions, monthlyBudget }) => {
  const insights = useMemo(() => {
    const currentMonth = getCurrentMonthKey();
    const prevMonth = getPreviousMonthKey(currentMonth);

    const curCat: Record<string, number> = {};
    const prevCat: Record<string, number> = {};
    const modeCount: Record<string, number> = {};
    let curExpense = 0;
    let prevExpense = 0;
    let curIncome = 0;

    for (const tx of transactions) {
      const m = getMonthKey(tx.date);
      if (m === currentMonth) {
        modeCount[tx.paymentMode] = (modeCount[tx.paymentMode] || 0) + 1;
        if (tx.type === 'expense') {
          curExpense += tx.amount;
          curCat[tx.category] = (curCat[tx.category] || 0) + tx.amount;
        } else {
          curIncome += tx.amount;
        }
      } else if (m === prevMonth && tx.type === 'expense') {
        prevExpense += tx.amount;
        prevCat[tx.category] = (prevCat[tx.category] || 0) + tx.amount;
      }
    }

    const list: Array<{
      id: string;
      title: string;
      detail: string;
      tone: 'up' | 'down' | 'warn' | 'info';
    }> = [];

    // Budget insight
    if (monthlyBudget > 0 && curExpense > 0) {
      const pct = Math.round((curExpense / monthlyBudget) * 100);
      if (pct >= 80) {
        list.push({
          id: 'budget',
          title:
            pct >= 100
              ? `Monthly budget exceeded (${pct}%)`
              : `You have used ${pct}% of your monthly budget`,
          detail: `Spent ${formatINR(curExpense)} of your ${formatINR(monthlyBudget)} limit this month.`,
          tone: 'warn',
        });
      }
    }

    // Category comparisons
    const allCats = Array.from(new Set([...Object.keys(curCat), ...Object.keys(prevCat)]));
    const diffs = allCats
      .map((cat) => {
        const cur = curCat[cat] || 0;
        const prev = prevCat[cat] || 0;
        if (prev <= 0 || cur <= 0) return null;
        const pctChange = Math.round(((cur - prev) / prev) * 100);
        return { cat, cur, prev, pctChange };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && Math.abs(x.pctChange) >= 5)
      .sort((a, b) => Math.abs(b.pctChange) - Math.abs(a.pctChange));

    diffs.slice(0, 4).forEach((d) => {
      const isUp = d.pctChange > 0;
      list.push({
        id: `cat_${d.cat}`,
        title: `${d.cat} spending is ${isUp ? 'up' : 'down'} ${Math.abs(d.pctChange)}% this month`,
        detail: `${formatINR(d.cur)} this month vs ${formatINR(d.prev)} last month.`,
        tone: isUp ? 'up' : 'down',
      });
    });

    // Overall month comparison
    if (prevExpense > 0 && curExpense > 0) {
      const totalDiff = Math.round(((curExpense - prevExpense) / prevExpense) * 100);
      if (Math.abs(totalDiff) >= 3) {
        list.push({
          id: 'total_vs_prev',
          title: `Overall spending is ${totalDiff > 0 ? 'up' : 'down'} ${Math.abs(totalDiff)}% from last month`,
          detail: `${formatINR(curExpense)} spent so far compared to ${formatINR(prevExpense)} last month.`,
          tone: totalDiff > 0 ? 'up' : 'down',
        });
      }
    }

    // Top category
    const topCat = Object.entries(curCat).sort((a, b) => b[1] - a[1])[0];
    if (topCat && curExpense > 0) {
      const share = Math.round((topCat[1] / curExpense) * 100);
      list.push({
        id: 'top_cat',
        title: `Top spending category is ${topCat[0]}`,
        detail: `${formatINR(topCat[1])} (${share}% of your total expenses this month).`,
        tone: 'info',
      });
    }

    // Savings rate
    if (curIncome > 0) {
      const savings = curIncome - curExpense;
      const rate = Math.round((savings / curIncome) * 100);
      list.push({
        id: 'savings_rate',
        title:
          savings >= 0
            ? `You saved ${rate}% of your income this month`
            : `Spending is ${formatINR(Math.abs(savings))} above income this month`,
        detail: `Income: ${formatINR(curIncome)} · Expenses: ${formatINR(curExpense)}.`,
        tone: savings >= 0 ? 'down' : 'warn',
      });
    }

    // Most used payment mode
    const topMode = Object.entries(modeCount).sort((a, b) => b[1] - a[1])[0];
    const totalCount = Object.values(modeCount).reduce((s, n) => s + n, 0);
    if (topMode && totalCount > 0) {
      const pct = Math.round((topMode[1] / totalCount) * 100);
      list.push({
        id: 'top_mode',
        title: `${topMode[0]} is your most used payment mode`,
        detail: `Used in ${pct}% of your transactions (${topMode[1]} of ${totalCount}).`,
        tone: 'info',
      });
    }

    return list;
  }, [transactions, monthlyBudget]);

  return (
    <div className="space-y-4">
      {insights.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 flex items-center justify-center mb-3">
            <Lightbulb className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Not enough data for insights yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add expenses and income to unlock automatic spending comparisons.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((ins) => (
            <div
              key={ins.id}
              className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 flex items-start gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  ins.tone === 'warn'
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                    : ins.tone === 'up'
                    ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                    : ins.tone === 'down'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                    : 'bg-blue-50 text-[#0B3B8C] dark:bg-blue-950/60 dark:text-blue-300'
                }`}
              >
                {ins.tone === 'warn' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : ins.tone === 'up' ? (
                  <TrendingUp className="w-5 h-5" />
                ) : ins.tone === 'down' ? (
                  <TrendingDown className="w-5 h-5" />
                ) : (
                  <Lightbulb className="w-5 h-5" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {ins.title}
                </h4>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed tabular-nums">
                  {ins.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
