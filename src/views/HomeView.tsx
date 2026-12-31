import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calculator,
  Users,
  AlertTriangle,
  ChevronRight,
  Landmark,
  Bell,
  Target,
  Sparkles,
  Wallet,
  TrendingUp,
} from 'lucide-react';
import {
  MainTab,
  MoneyMateData,
  MoreSubView,
  ToolSubView,
  Transaction,
  TransactionType,
} from '../types';
import {
  formatINR,
  formatShortDate,
  getCurrentMonthKey,
  getDaysFromToday,
  getMonthKey,
  getTodayISO,
  getWeekStartISO,
} from '../utils/format';
import { getBankAccountBalance } from '../utils/calculations';
import { TransactionRow } from '../components/TransactionRow';

interface HomeViewProps {
  data: MoneyMateData;
  onQuickAdd: (type: TransactionType) => void;
  onEditTx: (tx: Transaction) => void;
  onDeleteTx: (tx: Transaction) => void;
  onViewReceipt: (url: string, title: string) => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenTool: (tool: ToolSubView) => void;
  onOpenMore: (view: MoreSubView) => void;
  onLoadSampleData: () => void;
  onUpdateBudget: (newBudget: number) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  data,
  onQuickAdd,
  onEditTx,
  onDeleteTx,
  onViewReceipt,
  onNavigateTab,
  onOpenTool,
  onOpenMore,
  onLoadSampleData,
  onUpdateBudget,
}) => {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(data.settings.monthlyBudget));

  const todayISO = getTodayISO();
  const weekStartISO = getWeekStartISO();
  const currentMonthKey = getCurrentMonthKey();

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let todaySpend = 0;
    let weekSpend = 0;
    let monthSpend = 0;
    let monthIncome = 0;

    for (const tx of data.transactions) {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
        if (getMonthKey(tx.date) === currentMonthKey) {
          monthIncome += tx.amount;
        }
      } else {
        totalExpense += tx.amount;
        if (tx.date === todayISO) {
          todaySpend += tx.amount;
        }
        if (tx.date >= weekStartISO && tx.date <= todayISO) {
          weekSpend += tx.amount;
        }
        if (getMonthKey(tx.date) === currentMonthKey) {
          monthSpend += tx.amount;
        }
      }
    }

    const totalBankBalance = data.bankAccounts.reduce(
      (sum, acc) => sum + getBankAccountBalance(acc),
      0
    );

    const netBalance = totalIncome - totalExpense;
    const monthSavings = monthIncome - monthSpend;
    const budget = Math.max(1, data.settings.monthlyBudget);
    const budgetPct = Math.round((monthSpend / budget) * 100);

    return {
      netBalance,
      totalIncome,
      totalExpense,
      todaySpend,
      weekSpend,
      monthSpend,
      monthIncome,
      monthSavings,
      totalBankBalance,
      budgetPct,
    };
  }, [data.transactions, data.bankAccounts, data.settings.monthlyBudget, todayISO, weekStartISO, currentMonthKey]);

  const recentTransactions = useMemo(
    () =>
      [...data.transactions]
        .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)))
        .slice(0, 6),
    [data.transactions]
  );

  const upcomingDueCount = useMemo(() => {
    const activeReminders = data.reminders.filter(
      (r) => !r.completed && getDaysFromToday(r.dueDate) <= 7
    ).length;
    const unpaidLendDue = data.lendBorrow.filter(
      (l) => l.status === 'unpaid' && getDaysFromToday(l.dueDate) <= 7
    ).length;
    return activeReminders + unpaidLendDue;
  }, [data.reminders, data.lendBorrow]);

  const nextDueItem = useMemo(() => {
    const items = [
      ...data.reminders
        .filter((r) => !r.completed)
        .map((r) => ({ id: r.id, title: r.title, dueDate: r.dueDate, amount: r.amount })),
      ...data.lendBorrow
        .filter((l) => l.status === 'unpaid')
        .map((l) => ({
          id: l.id,
          title: `${l.direction === 'lent' ? 'Collect from' : 'Pay'} ${l.person}`,
          dueDate: l.dueDate,
          amount: l.amount,
        })),
    ].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return items[0] || null;
  }, [data.reminders, data.lendBorrow]);

  const hasAnyData =
    data.transactions.length > 0 ||
    data.bankAccounts.length > 0 ||
    data.savingsGoals.length > 0 ||
    data.reminders.length > 0;

  const isBudgetWarning = stats.budgetPct >= 80 && stats.budgetPct < 100;
  const isBudgetExceeded = stats.budgetPct >= 100;

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(budgetDraft);
    if (Number.isFinite(val) && val >= 100) {
      onUpdateBudget(Math.round(val));
      setEditingBudget(false);
    }
  };

  return (
    <div className="space-y-6 animate-mm-fade">
      {/* Empty state welcoming first-time users */}
      {!hasAnyData && (
        <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="max-w-lg">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Welcome to MoneyMate
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Track daily expenses, income, monthly budgets, EMIs, and bank deposits — all saved privately on this device. Start fresh or explore with sample data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="min-h-[46px] px-5 rounded-2xl bg-[#1D63DC] hover:bg-[#1751B8] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Try Sample Data</span>
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd('expense')}
              className="min-h-[46px] px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Add First Expense
            </button>
          </div>
        </div>
      )}

      {/* Main Hero Grid: Balance Card + Spending & Budget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Balance Card (Focal Anchor) */}
        <section className="lg:col-span-7 rounded-3xl bg-[#0B3B8C] dark:bg-[#0F2A61] text-white p-6 sm:p-7 shadow-lg shadow-blue-950/15 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-blue-100">Net Balance</p>
                <p className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                  {formatINR(stats.netBalance)}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white/12 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5 text-blue-100" />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5 border-t border-white/15">
              <div>
                <p className="text-xs text-blue-200">This Month Income</p>
                <p className="mt-1 text-base sm:text-lg font-bold text-emerald-300 tabular-nums">
                  +{formatINR(stats.monthIncome)}
                </p>
              </div>
              <div>
                <p className="text-xs text-blue-200">This Month Spent</p>
                <p className="mt-1 text-base sm:text-lg font-bold text-rose-200 tabular-nums">
                  -{formatINR(stats.monthSpend)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs text-blue-200">Monthly Savings</p>
                <p className="mt-1 text-base sm:text-lg font-bold text-white tabular-nums">
                  {formatINR(stats.monthSavings)}
                </p>
              </div>
            </div>

            {data.bankAccounts.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenTool('banks')}
                className="mt-5 w-full flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/16 transition-colors text-left"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-blue-100">
                  <Landmark className="w-4 h-4" />
                  <span>{data.bankAccounts.length} Bank {data.bankAccounts.length === 1 ? 'Account' : 'Accounts'}</span>
                </span>
                <span className="text-sm font-bold tabular-nums flex items-center gap-1">
                  {formatINR(stats.totalBankBalance)}
                  <ChevronRight className="w-4 h-4 text-blue-200" />
                </span>
              </button>
            )}
          </div>
        </section>

        {/* Today's Spending & Monthly Budget */}
        <section className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Today</p>
                <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatINR(stats.todaySpend)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Week</p>
                <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatINR(stats.weekSpend)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Month</p>
                <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {formatINR(stats.monthSpend)}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Monthly Budget
                </span>
                {!editingBudget ? (
                  <button
                    type="button"
                    onClick={() => {
                      setBudgetDraft(String(data.settings.monthlyBudget));
                      setEditingBudget(true);
                    }}
                    className="text-xs font-semibold text-[#1D63DC] dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    Edit ({formatINR(data.settings.monthlyBudget)})
                  </button>
                ) : (
                  <form onSubmit={handleSaveBudget} className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="100"
                      value={budgetDraft}
                      onChange={(e) => setBudgetDraft(e.target.value)}
                      className="w-24 h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
                      aria-label="Monthly budget in INR"
                    />
                    <button
                      type="submit"
                      className="h-8 px-2.5 rounded-lg bg-[#1D63DC] text-white text-xs font-semibold"
                    >
                      Save
                    </button>
                  </form>
                )}
              </div>

              <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isBudgetExceeded
                      ? 'bg-red-500'
                      : isBudgetWarning
                      ? 'bg-amber-500'
                      : 'bg-[#1D63DC]'
                  }`}
                  style={{ width: `${Math.min(stats.budgetPct, 100)}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>{stats.budgetPct}% used</span>
                <span>
                  {stats.monthSpend <= data.settings.monthlyBudget
                    ? `${formatINR(data.settings.monthlyBudget - stats.monthSpend)} left`
                    : `${formatINR(stats.monthSpend - data.settings.monthlyBudget)} over budget`}
                </span>
              </div>
            </div>
          </div>

          {(isBudgetWarning || isBudgetExceeded) && (
            <div
              className={`mt-4 flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-medium ${
                isBudgetExceeded
                  ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                  : 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
              }`}
              role="alert"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {isBudgetExceeded
                  ? `Budget exceeded! You have spent ${stats.budgetPct}% of your monthly budget.`
                  : `Warning: You have used ${stats.budgetPct}% of your monthly budget.`}
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Quick Actions */}
      <section aria-label="Quick actions">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onQuickAdd('expense')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 hover:border-[#1D63DC] dark:hover:border-blue-500 flex items-center gap-3 transition-all active:scale-[0.98] text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Add Expense
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickAdd('income')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 hover:border-[#1D63DC] dark:hover:border-blue-500 flex items-center gap-3 transition-all active:scale-[0.98] text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Add Income
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTool('emi')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 hover:border-[#1D63DC] dark:hover:border-blue-500 flex items-center gap-3 transition-all active:scale-[0.98] text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B3B8C] dark:bg-blue-950/60 dark:text-blue-300 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              EMI Calculator
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTool('split')}
            className="min-h-[68px] p-4 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 hover:border-[#1D63DC] dark:hover:border-blue-500 flex items-center gap-3 transition-all active:scale-[0.98] text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Split Bill
            </span>
          </button>
        </div>
      </section>

      {/* Secondary Row: Recent Transactions + Reminders/Savings Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Transactions */}
        <section className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('history')}
              className="text-xs font-semibold text-[#1D63DC] dark:text-blue-400 hover:underline inline-flex items-center gap-0.5 whitespace-nowrap"
            >
              <span>View all</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No transactions yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Tap "Add Expense" or the "+" button to record your first entry.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentTransactions.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  tx={tx}
                  onEdit={onEditTx}
                  onDelete={onDeleteTx}
                  onViewReceipt={onViewReceipt}
                />
              ))}
            </div>
          )}
        </section>

        {/* Highlights Stack: Upcoming Reminders, Savings Goals & Insights */}
        <div className="lg:col-span-4 space-y-4">
          {/* Reminders Snapshot */}
          <button
            type="button"
            onClick={() => onOpenMore('reminders')}
            className="w-full rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 text-left hover:border-[#1D63DC] dark:hover:border-blue-500 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Bell className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
                <span>Upcoming Due Dates</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
            {nextDueItem ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {nextDueItem.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{formatShortDate(nextDueItem.dueDate)}</span>
                  {nextDueItem.amount ? (
                    <>
                      <span className="mx-1.5">·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {formatINR(nextDueItem.amount)}
                      </span>
                    </>
                  ) : null}
                  {upcomingDueCount > 1 && (
                    <>
                      <span className="mx-1.5">·</span>
                      <span>{upcomingDueCount} due soon</span>
                    </>
                  )}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                No upcoming bills or repayments. Tap to add a reminder.
              </p>
            )}
          </button>

          {/* Savings Goals Snapshot */}
          <button
            type="button"
            onClick={() => onOpenMore('savings')}
            className="w-full rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 text-left hover:border-[#1D63DC] dark:hover:border-blue-500 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Target className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
                <span>Savings Goals</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
            {data.savingsGoals.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {data.savingsGoals.slice(0, 2).map((goal) => {
                  const pct = Math.min(
                    100,
                    Math.round((goal.savedAmount / Math.max(1, goal.targetAmount)) * 100)
                  );
                  return (
                    <div key={goal.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300 truncate pr-2">
                          {goal.name}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1D63DC]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Set a savings goal for a phone, trip, or emergency fund.
              </p>
            )}
          </button>

          {/* Insights Shortcut */}
          <button
            type="button"
            onClick={() => onOpenMore('insights')}
            className="w-full rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 text-left hover:border-[#1D63DC] dark:hover:border-blue-500 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <TrendingUp className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
                <span>Insights & Summary</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              See monthly category trends, pie chart breakdown, and export CSV reports.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
