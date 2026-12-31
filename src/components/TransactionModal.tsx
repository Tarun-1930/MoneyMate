import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, Trash2, Check, IndianRupee } from 'lucide-react';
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
  getCategoryIcon,
} from '../utils/categories';
import { generateId, getTodayISO } from '../utils/format';
import { compressReceiptImage } from '../utils/security';

interface TransactionModalProps {
  open: boolean;
  initialType?: TransactionType;
  editingTransaction?: Transaction | null;
  onSave: (tx: Transaction) => void;
  onClose: () => void;
}

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000];

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  initialType = 'expense',
  editingTransaction,
  onSave,
  onClose,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [note, setNote] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [processingImg, setProcessingImg] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setTitle(editingTransaction.title);
      setDate(editingTransaction.date);
      setPaymentMode(editingTransaction.paymentMode);
      setNote(editingTransaction.note || '');
      setReceiptDataUrl(editingTransaction.receiptDataUrl);
    } else {
      setType(initialType);
      setAmount('');
      setCategory(initialType === 'expense' ? 'Food' : 'Pocket Money');
      setTitle('');
      setDate(getTodayISO());
      setPaymentMode('UPI');
      setNote('');
      setReceiptDataUrl(undefined);
    }
    setError('');
  }, [open, initialType, editingTransaction]);

  if (!open) return null;

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const validList: string[] =
      nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!validList.includes(category)) {
      setCategory(nextType === 'expense' ? 'Food' : 'Pocket Money');
    }
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please pick a valid image file for the receipt.');
      return;
    }
    setProcessingImg(true);
    setError('');
    try {
      const compressed = await compressReceiptImage(file, 850, 0.65);
      setReceiptDataUrl(compressed);
    } catch {
      setError('Could not process that photo. Try another image.');
    } finally {
      setProcessingImg(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!amount.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than ₹0.');
      return;
    }
    if (numericAmount > 100000000) {
      setError('Amount looks too large. Please double check.');
      return;
    }
    if (!date) {
      setError('Please choose a date.');
      return;
    }

    const tx: Transaction = {
      id: editingTransaction ? editingTransaction.id : generateId('tx'),
      type,
      amount: Math.round(numericAmount * 100) / 100,
      category,
      title: title.trim() || category,
      date,
      paymentMode,
      note: note.trim() || undefined,
      receiptDataUrl: type === 'expense' ? receiptDataUrl : undefined,
      recurringId: editingTransaction?.recurringId,
      createdAt: editingTransaction ? editingTransaction.createdAt : Date.now(),
    };

    onSave(tx);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-sm animate-mm-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden animate-mm-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <h2
            id="tx-modal-title"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            {editingTransaction
              ? `Edit ${type === 'expense' ? 'Expense' : 'Income'}`
              : `Add ${type === 'expense' ? 'Expense' : 'Income'}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4 space-y-5 flex-1">
          {/* Type Switch */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-white dark:bg-[#0B1220] text-red-600 dark:text-red-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all ${
                type === 'income'
                  ? 'bg-white dark:bg-[#0B1220] text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Income
            </button>
          </div>

          {/* Large Amount Input */}
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Amount (INR)
            </label>
            <div className="relative flex items-center">
              <IndianRupee className="absolute left-4 w-6 h-6 text-slate-400 pointer-events-none" />
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                autoFocus
                className="w-full h-16 pl-12 pr-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 focus:border-[#1D63DC] dark:focus:border-blue-500 bg-slate-50 dark:bg-slate-900/60 text-3xl font-bold text-slate-900 dark:text-white tabular-nums outline-none transition-colors"
              />
            </div>
            {/* Quick amount chips */}
            <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(String(val))}
                  className="shrink-0 min-h-[36px] px-3.5 rounded-xl text-xs font-semibold bg-blue-50 text-[#0B3B8C] hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 transition-colors tabular-nums"
                >
                  ₹{val}
                </button>
              ))}
            </div>
          </div>

          {/* Category Grid */}
          <div>
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Category
            </span>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[60px] px-2 py-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                      selected
                        ? 'bg-[#0B3B8C] dark:bg-[#1D63DC] border-[#0B3B8C] dark:border-[#1D63DC] text-white shadow-sm'
                        : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {getCategoryIcon(cat, 'w-5 h-5')}
                    <span className="text-xs font-medium leading-none whitespace-nowrap">
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title / Name */}
          <div>
            <label
              htmlFor="tx-title"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Description (optional)
            </label>
            <input
              id="tx-title"
              type="text"
              placeholder={type === 'expense' ? 'e.g., Lunch, Auto fare, Book' : 'e.g., Monthly salary, Pocket money'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={60}
              className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white focus:border-[#1D63DC] outline-none"
            />
          </div>

          {/* Date & Payment Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-12 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white focus:border-[#1D63DC] outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Payment Mode
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {PAYMENT_MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`h-12 rounded-xl text-xs font-semibold border transition-colors ${
                      paymentMode === mode
                        ? 'bg-blue-50 dark:bg-blue-950/70 border-[#1D63DC] text-[#0B3B8C] dark:text-blue-300'
                        : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="tx-note"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Note (optional)
            </label>
            <textarea
              id="tx-note"
              rows={2}
              placeholder="Add any extra details"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white focus:border-[#1D63DC] outline-none resize-none"
            />
          </div>

          {/* Optional Receipt Photo for Expenses */}
          {type === 'expense' && (
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Receipt Photo (optional)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleReceiptChange}
                className="hidden"
              />
              {receiptDataUrl ? (
                <div className="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
                  <img
                    src={receiptDataUrl}
                    alt="Receipt preview"
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Receipt attached
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Saved privately on this device
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptDataUrl(undefined)}
                    aria-label="Remove receipt"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={processingImg}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#1D63DC] text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>{processingImg ? 'Processing photo...' : 'Attach receipt photo'}</span>
                </button>
              )}
            </div>
          )}

          {error && (
            <p className="text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 rounded-xl">
              {error}
            </p>
          )}

          <div className="pt-1 pb-safe">
            <button
              type="submit"
              className="w-full min-h-[52px] rounded-2xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] dark:hover:bg-[#1751B8] text-white text-base font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/15 active:scale-[0.99] transition-all"
            >
              <Check className="w-5 h-5" />
              <span>
                {editingTransaction
                  ? 'Save Changes'
                  : type === 'expense'
                  ? 'Save Expense'
                  : 'Save Income'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
