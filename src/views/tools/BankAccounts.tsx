import React, { useState } from 'react';
import {
  Landmark,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BankAccount, BankAccountEntry } from '../../types';
import { getBankAccountBalance } from '../../utils/calculations';
import { formatINR, formatShortDate, generateId, getTodayISO } from '../../utils/format';

interface BankAccountsProps {
  accounts: BankAccount[];
  onAddAccount: (account: BankAccount) => void;
  onDeleteAccount: (account: BankAccount) => void;
  onAddEntry: (accountId: string, entry: BankAccountEntry) => void;
  onDeleteEntry: (accountId: string, entryId: string) => void;
}

export const BankAccounts: React.FC<BankAccountsProps> = ({
  accounts,
  onAddAccount,
  onDeleteAccount,
  onAddEntry,
  onDeleteEntry,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [nickname, setNickname] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [formError, setFormError] = useState('');

  const [entryModal, setEntryModal] = useState<{
    accountId: string;
    accountName: string;
    type: 'deposit' | 'withdrawal';
  } | null>(null);
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDate, setEntryDate] = useState(getTodayISO());
  const [entryNote, setEntryNote] = useState('');
  const [entryError, setEntryError] = useState('');

  const totalBalance = accounts.reduce((sum, acc) => sum + getBankAccountBalance(acc), 0);

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nickname.trim();
    const bal = Number(openingBalance || 0);
    if (!cleanName) {
      setFormError('Please enter a short nickname (for example, "Salary Savings").');
      return;
    }
    if (!Number.isFinite(bal) || bal < 0) {
      setFormError('Balance must be ₹0 or greater.');
      return;
    }

    onAddAccount({
      id: generateId('ba'),
      nickname: cleanName,
      openingBalance: Math.round(bal * 100) / 100,
      entries: [],
      createdAt: Date.now(),
    });
    setNickname('');
    setOpeningBalance('');
    setFormError('');
    setShowAddForm(false);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryModal) return;
    const amt = Number(entryAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setEntryError('Please enter an amount greater than ₹0.');
      return;
    }
    onAddEntry(entryModal.accountId, {
      id: generateId('be'),
      type: entryModal.type,
      amount: Math.round(amt * 100) / 100,
      date: entryDate || getTodayISO(),
      note: entryNote.trim() || undefined,
    });
    setEntryAmount('');
    setEntryNote('');
    setEntryDate(getTodayISO());
    setEntryError('');
    setEntryModal(null);
  };

  return (
    <div className="space-y-5">
      {/* Safety notice */}
      <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/70 px-4 py-3.5 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#0B3B8C] dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-[#0B3B8C] dark:text-blue-200 leading-relaxed">
          Manual tracking only: save just a nickname and balance. MoneyMate never asks for bank account numbers, card details, PINs, or OTPs.
        </p>
      </div>

      {/* Total Bank Balance Header */}
      <div className="rounded-3xl bg-[#0B3B8C] dark:bg-[#0F2A61] text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-200">Total Manual Bank Balance</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">{formatINR(totalBalance)}</p>
          <p className="mt-1 text-xs text-blue-200">
            Across {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="min-h-[46px] px-5 rounded-2xl bg-white text-[#0B3B8C] hover:bg-blue-50 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Account</span>
        </button>
      </div>

      {/* Add Account Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateAccount}
          className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 space-y-4 animate-mm-fade"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Add Bank Account (Nickname Only)
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Account Nickname
              </label>
              <input
                type="text"
                placeholder="e.g., Savings Account, Pocket Wallet"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setFormError('');
                }}
                maxLength={40}
                className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Current Balance (INR)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={openingBalance}
                onChange={(e) => {
                  setOpeningBalance(e.target.value);
                  setFormError('');
                }}
                className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
          </div>
          {formError && <p className="text-xs font-medium text-red-600 dark:text-red-400">{formError}</p>}
          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold transition-colors"
          >
            Save Account
          </button>
        </form>
      )}

      {/* Accounts Grid */}
      {accounts.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 flex items-center justify-center mb-3">
            <Landmark className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No bank accounts added yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add a nickname and starting balance to log deposits and withdrawals manually.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {accounts.map((acc) => {
            const bal = getBankAccountBalance(acc);
            const sortedEntries = [...acc.entries].sort((a, b) => b.date.localeCompare(a.date));
            return (
              <div
                key={acc.id}
                className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
              >
                <div className="p-5 flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {acc.nickname}
                    </h3>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B3B8C] dark:text-blue-300 tabular-nums">
                      {formatINR(bal)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Opening balance: {formatINR(acc.openingBalance)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAccount(acc)}
                    aria-label={`Delete ${acc.nickname}`}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="px-5 py-3 flex items-center gap-2.5 bg-slate-50/70 dark:bg-slate-900/40">
                  <button
                    type="button"
                    onClick={() => {
                      setEntryModal({ accountId: acc.id, accountName: acc.nickname, type: 'deposit' });
                      setEntryError('');
                    }}
                    className="flex-1 min-h-[42px] rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    <span>Deposit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEntryModal({ accountId: acc.id, accountName: acc.nickname, type: 'withdrawal' });
                      setEntryError('');
                    }}
                    className="flex-1 min-h-[42px] rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Withdraw</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-64 overflow-y-auto">
                  {sortedEntries.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                      No deposits or withdrawals recorded yet.
                    </p>
                  ) : (
                    sortedEntries.map((entry) => (
                      <div key={entry.id} className="px-5 py-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                            {entry.note || (entry.type === 'deposit' ? 'Deposit' : 'Withdrawal')}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {entry.type === 'deposit' ? 'Deposit' : 'Withdrawal'} · {formatShortDate(entry.date)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              entry.type === 'deposit'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {entry.type === 'deposit' ? '+' : '-'}
                            {formatINR(entry.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(acc.id, entry.id)}
                            aria-label="Remove entry"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Deposit / Withdrawal Modal */}
      {entryModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-sm animate-mm-fade"
          onClick={() => setEntryModal(null)}
        >
          <form
            onSubmit={handleSaveEntry}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-6 space-y-4 animate-mm-sheet"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {entryModal.type === 'deposit' ? 'Record Deposit' : 'Record Withdrawal'}
              </h3>
              <button
                type="button"
                onClick={() => setEntryModal(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Account: <span className="font-semibold text-slate-700 dark:text-slate-200">{entryModal.accountName}</span>
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Amount (INR)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                autoFocus
                placeholder="0"
                value={entryAmount}
                onChange={(e) => {
                  setEntryAmount(e.target.value);
                  setEntryError('');
                }}
                className="w-full h-14 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-2xl font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Note (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., ATM, Transfer"
                  value={entryNote}
                  onChange={(e) => setEntryNote(e.target.value)}
                  maxLength={50}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>
            {entryError && <p className="text-xs font-medium text-red-600">{entryError}</p>}
            <button
              type="submit"
              className={`w-full min-h-[48px] rounded-xl text-white text-sm font-semibold transition-colors ${
                entryModal.type === 'deposit'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              Save {entryModal.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
