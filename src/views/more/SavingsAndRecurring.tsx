import React, { useState } from 'react';
import {
  Target,
  Plus,
  Trash2,
  Repeat,
  CheckCircle2,
  Pause,
  Play,
} from 'lucide-react';
import {
  ExpenseCategory,
  PaymentMode,
  RecurringExpense,
  SavingsGoal,
} from '../../types';
import { EXPENSE_CATEGORIES, PAYMENT_MODES } from '../../utils/categories';
import {
  formatINR,
  formatShortDate,
  generateId,
  getTodayISO,
} from '../../utils/format';

interface SavingsGoalsViewProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: SavingsGoal) => void;
  onAddContribution: (goalId: string, amount: number) => void;
  onDeleteGoal: (goal: SavingsGoal) => void;
}

export const SavingsGoalsView: React.FC<SavingsGoalsViewProps> = ({
  goals,
  onAddGoal,
  onAddContribution,
  onDeleteGoal,
}) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState('');
  const [addingToId, setAddingToId] = useState<string | null>(null);
  const [contributionDraft, setContributionDraft] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount);
    const saved = Number(savedAmount || 0);
    if (!name.trim()) {
      setError('Please enter a goal name.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setError('Target amount must be greater than ₹0.');
      return;
    }
    if (!Number.isFinite(saved) || saved < 0) {
      setError('Saved amount cannot be negative.');
      return;
    }

    onAddGoal({
      id: generateId('goal'),
      name: name.trim(),
      targetAmount: Math.round(target),
      savedAmount: Math.round(saved),
      targetDate: targetDate || undefined,
      createdAt: Date.now(),
    });
    setName('');
    setTargetAmount('');
    setSavedAmount('');
    setTargetDate('');
    setError('');
  };

  const handleContribute = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const val = Number(contributionDraft);
    if (!Number.isFinite(val) || val <= 0) return;
    onAddContribution(goalId, Math.round(val));
    setContributionDraft('');
    setAddingToId(null);
  };

  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-[#0B3B8C] dark:bg-[#0F2A61] text-white p-6">
        <p className="text-xs font-medium text-blue-200">Total Saved Towards Goals</p>
        <p className="mt-1 text-3xl font-extrabold tabular-nums">
          {formatINR(totalSaved)}
          <span className="ml-2 text-base font-medium text-blue-200">
            / {formatINR(totalTarget)}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-[#1D63DC] dark:text-blue-400" />
            <span>New Savings Goal</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Goal Name
            </label>
            <input
              type="text"
              placeholder="e.g., Emergency Fund, New Bike"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              maxLength={45}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Target (INR)
              </label>
              <input
                type="number"
                min="1"
                placeholder="50000"
                value={targetAmount}
                onChange={(e) => {
                  setTargetAmount(e.target.value);
                  setError('');
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Already Saved
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={savedAmount}
                onChange={(e) => setSavedAmount(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Target Date (optional)
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold transition-colors"
          >
            Create Goal
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {goals.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No savings goals yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Set a target and track your progress every week.
              </p>
            </div>
          ) : (
            goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.savedAmount / Math.max(1, goal.targetAmount)) * 100));
              const done = goal.savedAmount >= goal.targetAmount;
              const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
              return (
                <div
                  key={goal.id}
                  className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{goal.name}</span>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {done
                          ? 'Goal reached!'
                          : `${formatINR(remaining)} left to go`}
                        {goal.targetDate && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span>By {formatShortDate(goal.targetDate)}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal)}
                      aria-label={`Delete ${goal.name}`}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        done ? 'bg-emerald-500' : 'bg-[#1D63DC]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatINR(goal.savedAmount)} saved
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {pct}% of {formatINR(goal.targetAmount)}
                    </span>
                  </div>

                  {addingToId === goal.id ? (
                    <form
                      onSubmit={(e) => handleContribute(e, goal.id)}
                      className="flex items-center gap-2 pt-1"
                    >
                      <input
                        type="number"
                        min="1"
                        autoFocus
                        placeholder="Amount ₹"
                        value={contributionDraft}
                        onChange={(e) => setContributionDraft(e.target.value)}
                        className="flex-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold tabular-nums text-slate-900 dark:text-white outline-none"
                      />
                      <button
                        type="submit"
                        className="h-10 px-4 rounded-xl bg-[#1D63DC] text-white text-xs font-semibold"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingToId(null)}
                        className="h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAddingToId(goal.id);
                        setContributionDraft('');
                      }}
                      className="min-h-[40px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Money</span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

interface RecurringExpensesViewProps {
  items: RecurringExpense[];
  onAdd: (item: RecurringExpense) => void;
  onToggleActive: (id: string) => void;
  onDelete: (item: RecurringExpense) => void;
}

export const RecurringExpensesView: React.FC<RecurringExpensesViewProps> = ({
  items,
  onAdd,
  onToggleActive,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Bills');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [frequency, setFrequency] = useState<'monthly' | 'weekly'>('monthly');
  const [dayOfMonth, setDayOfMonth] = useState('1');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim()) {
      setError('Please enter a title (e.g., Rent, Wi-Fi, Music plan).');
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      setError('Please enter an amount greater than ₹0.');
      return;
    }
    const day = Math.min(28, Math.max(1, Number(dayOfMonth) || 1));
    onAdd({
      id: generateId('rec'),
      title: title.trim(),
      amount: Math.round(num * 100) / 100,
      category,
      paymentMode,
      frequency,
      dayOfMonth: day,
      startDate: getTodayISO(),
      active: true,
    });
    setTitle('');
    setAmount('');
    setError('');
  };

  const monthlyTotal = items
    .filter((i) => i.active)
    .reduce((sum, i) => sum + (i.frequency === 'monthly' ? i.amount : i.amount * 4), 0);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Estimated Monthly Recurring
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {formatINR(monthlyTotal)}
          </p>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 flex items-center justify-center">
          <Repeat className="w-5 h-5" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Add Auto-Recurring Expense
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            MoneyMate adds these expenses automatically when due, without duplicates.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Title
            </label>
            <input
              type="text"
              placeholder="e.g., House Rent, Broadband, Gym"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              maxLength={45}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Amount (INR)
              </label>
              <input
                type="number"
                min="1"
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as 'monthly' | 'weekly')}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {frequency === 'monthly' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Day of Month (1–28)
              </label>
              <input
                type="number"
                min="1"
                max="28"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold tabular-nums text-slate-900 dark:text-white outline-none"
              />
            </div>
          )}

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold transition-colors"
          >
            Save Recurring Expense
          </button>
        </form>

        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Scheduled Expenses ({items.length})
            </h3>
          </div>
          {items.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No recurring expenses set up
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add rent, Wi-Fi, or subscriptions so they are tracked automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {items.map((item) => (
                <div key={item.id} className="p-4 sm:px-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold truncate ${
                        item.active
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 line-through'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.category} · {item.frequency === 'monthly' ? `Monthly on day ${item.dayOfMonth}` : 'Weekly'} · {item.paymentMode}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">
                      -{formatINR(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleActive(item.id)}
                      aria-label={item.active ? `Pause ${item.title}` : `Resume ${item.title}`}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#1D63DC]"
                    >
                      {item.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      aria-label={`Delete ${item.title}`}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
