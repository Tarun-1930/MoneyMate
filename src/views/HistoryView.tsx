import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  SlidersHorizontal,
  X,
  PieChart,
} from 'lucide-react';
import {
  PaymentMode,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_MODES,
} from '../utils/categories';
import {
  csvEscape,
  formatINR,
  getCurrentMonthKey,
  getMonthKey,
  getTodayISO,
  getWeekStartISO,
} from '../utils/format';
import { TransactionRow } from '../components/TransactionRow';

interface HistoryViewProps {
  transactions: Transaction[];
  onEditTx: (tx: Transaction) => void;
  onDeleteTx: (tx: Transaction) => void;
  onViewReceipt: (url: string, title: string) => void;
  onOpenSummary: () => void;
  onNotify: (msg: string) => void;
}

type DatePreset = 'all' | 'today' | 'week' | 'month' | 'custom';

export const HistoryView: React.FC<HistoryViewProps> = ({
  transactions,
  onEditTx,
  onDeleteTx,
  onViewReceipt,
  onOpenSummary,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TransactionCategory>('all');
  const [modeFilter, setModeFilter] = useState<'all' | PaymentMode>('all');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const allCategories = useMemo(
    () => Array.from(new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const today = getTodayISO();
    const weekStart = getWeekStartISO();
    const monthKey = getCurrentMonthKey();

    return transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (modeFilter !== 'all' && tx.paymentMode !== modeFilter) return false;

        if (datePreset === 'today' && tx.date !== today) return false;
        if (datePreset === 'week' && (tx.date < weekStart || tx.date > today)) return false;
        if (datePreset === 'month' && getMonthKey(tx.date) !== monthKey) return false;
        if (datePreset === 'custom') {
          if (customFrom && tx.date < customFrom) return false;
          if (customTo && tx.date > customTo) return false;
        }

        if (q) {
          const hay = `${tx.title} ${tx.category} ${tx.note || ''} ${tx.paymentMode}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)));
  }, [transactions, query, typeFilter, categoryFilter, modeFilter, datePreset, customFrom, customTo]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filtered]);

  const activeFilterCount =
    (typeFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (modeFilter !== 'all' ? 1 : 0) +
    (datePreset !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setModeFilter('all');
    setDatePreset('all');
    setCustomFrom('');
    setCustomTo('');
  };

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      onNotify('No transactions to export.');
      return;
    }
    const headers = ['Date', 'Type', 'Title', 'Category', 'Payment Mode', 'Amount (INR)', 'Note'];
    const rows = filtered.map((tx) =>
      [
        csvEscape(tx.date),
        csvEscape(tx.type),
        csvEscape(tx.title),
        csvEscape(tx.category),
        csvEscape(tx.paymentMode),
        csvEscape(tx.type === 'expense' ? -tx.amount : tx.amount),
        csvEscape(tx.note || ''),
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneymate-transactions-${getTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${filtered.length} transactions as CSV.`);
  };

  return (
    <div className="space-y-5 animate-mm-fade">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search, filter, edit, and export your records
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSummary}
            className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#1D63DC] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <PieChart className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
            <span>Monthly Chart</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] dark:hover:bg-[#1751B8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Search + Filter Controls */}
      <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food, rent, UPI, note..."
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:border-[#1D63DC] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-50 dark:bg-blue-950/60 border-[#1D63DC] text-[#0B3B8C] dark:text-blue-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>
        </div>

        {/* Date Preset Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'All Dates' },
              { id: 'today', label: 'Today' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
              { id: 'custom', label: 'Custom' },
            ] as Array<{ id: DatePreset; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDatePreset(item.id)}
              className={`shrink-0 min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                datePreset === item.id
                  ? 'bg-[#0B3B8C] dark:bg-[#1D63DC] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {datePreset === 'custom' && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">From</label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">To</label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>
        )}

        {showFilters && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                <option value="all">All Types</option>
                <option value="expense">Expenses Only</option>
                <option value="income">Income Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | TransactionCategory)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                <option value="all">All Categories</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Payment Mode
              </label>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'all' | PaymentMode)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
              >
                <option value="all">All Modes</option>
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Income</p>
          <p className="mt-1 text-sm sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            +{formatINR(totals.income)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Expenses</p>
          <p className="mt-1 text-sm sm:text-lg font-bold text-red-600 dark:text-red-400 tabular-nums">
            -{formatINR(totals.expense)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Net</p>
          <p className="mt-1 text-sm sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
            {formatINR(totals.net)}
          </p>
        </div>
      </div>

      {/* Transactions List */}
      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </span>
          {(activeFilterCount > 0 || query) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#1D63DC] dark:text-blue-400 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No matching records found
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try changing your search text or clearing filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filtered.map((tx) => (
              <TransactionRow
                key={tx.id}
                tx={tx}
                onEdit={onEditTx}
                onDelete={onDeleteTx}
                onViewReceipt={onViewReceipt}
                showActions
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
