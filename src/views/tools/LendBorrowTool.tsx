import React, { useMemo, useState } from 'react';
import { Trash2, CheckCircle2, Clock } from 'lucide-react';
import { LendBorrowEntry } from '../../types';
import {
  formatINR,
  formatShortDate,
  generateId,
  getDaysFromToday,
  getTodayISO,
  offsetDateISO,
} from '../../utils/format';

interface LendBorrowToolProps {
  entries: LendBorrowEntry[];
  onAdd: (entry: LendBorrowEntry) => void;
  onTogglePaid: (id: string) => void;
  onDelete: (entry: LendBorrowEntry) => void;
}

export const LendBorrowTool: React.FC<LendBorrowToolProps> = ({
  entries,
  onAdd,
  onTogglePaid,
  onDelete,
}) => {
  const [direction, setDirection] = useState<'lent' | 'borrowed'>('lent');
  const [person, setPerson] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(offsetDateISO(7));
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [error, setError] = useState('');

  const summary = useMemo(() => {
    let lentUnpaid = 0;
    let borrowedUnpaid = 0;
    for (const e of entries) {
      if (e.status === 'unpaid') {
        if (e.direction === 'lent') lentUnpaid += e.amount;
        else borrowedUnpaid += e.amount;
      }
    }
    return { lentUnpaid, borrowedUnpaid };
  }, [entries]);

  const filtered = useMemo(
    () =>
      entries
        .filter((e) => (filter === 'all' ? true : e.status === filter))
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'unpaid' ? -1 : 1;
          return a.dueDate.localeCompare(b.dueDate);
        }),
    [entries, filter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!person.trim()) {
      setError('Please enter the person’s name.');
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      setError('Please enter an amount greater than ₹0.');
      return;
    }
    if (!dueDate) {
      setError('Please choose a due date.');
      return;
    }

    onAdd({
      id: generateId('lb'),
      direction,
      person: person.trim(),
      amount: Math.round(num * 100) / 100,
      date: getTodayISO(),
      dueDate,
      status: 'unpaid',
      note: note.trim() || undefined,
    });
    setPerson('');
    setAmount('');
    setNote('');
    setDueDate(offsetDateISO(7));
    setError('');
  };

  return (
    <div className="space-y-5">
      {/* Totals */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            To Collect (Lent)
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatINR(summary.lentUnpaid)}
          </p>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            To Repay (Borrowed)
          </p>
          <p className="mt-1 text-2xl font-extrabold text-red-600 dark:text-red-400 tabular-nums">
            {formatINR(summary.borrowedUnpaid)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Record Lend or Borrow
          </h3>

          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setDirection('lent')}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                direction === 'lent'
                  ? 'bg-white dark:bg-[#0B1220] text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              I Lent
            </button>
            <button
              type="button"
              onClick={() => setDirection('borrowed')}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                direction === 'borrowed'
                  ? 'bg-white dark:bg-[#0B1220] text-red-600 dark:text-red-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              I Borrowed
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Person Name
            </label>
            <input
              type="text"
              placeholder="e.g., Rahul, Sister, Flatmate"
              value={person}
              onChange={(e) => {
                setPerson(e.target.value);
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
                step="0.01"
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Note (optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Ticket booking"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={80}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold transition-colors"
          >
            Save Record
          </button>
        </form>

        {/* List */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Records</h3>
            <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['all', 'unpaid', 'paid'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    filter === tab
                      ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No records to show
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Keep track of money you lend or borrow with due date reminders.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((item) => {
                const daysLeft = getDaysFromToday(item.dueDate);
                const overdue = item.status === 'unpaid' && daysLeft < 0;
                return (
                  <div key={item.id} className="p-4 sm:px-5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {item.person}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{item.direction === 'lent' ? 'You lent' : 'You borrowed'}</span>
                        <span className="mx-1.5">·</span>
                        <span className={overdue ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>
                          {overdue
                            ? `Overdue (${formatShortDate(item.dueDate)})`
                            : `Due ${formatShortDate(item.dueDate)}`}
                        </span>
                        {item.note && (
                          <>
                            <span className="mx-1.5">·</span>
                            <span>{item.note}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          item.status === 'paid'
                            ? 'text-slate-400 line-through'
                            : item.direction === 'lent'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {formatINR(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onTogglePaid(item.id)}
                        className={`min-h-[36px] px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                          item.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#0B3B8C] dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {item.status === 'paid' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{item.status === 'paid' ? 'Paid' : 'Unpaid'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete record for ${item.person}`}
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
      </div>
    </div>
  );
};
