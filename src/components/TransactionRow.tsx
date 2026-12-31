import React from 'react';
import { Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import { Transaction } from '../types';
import { CATEGORY_BG_CLASSES, getCategoryIcon } from '../utils/categories';
import { formatINR, formatShortDate } from '../utils/format';

interface TransactionRowProps {
  tx: Transaction;
  onEdit?: (tx: Transaction) => void;
  onDelete?: (tx: Transaction) => void;
  onViewReceipt?: (dataUrl: string, title: string) => void;
  showActions?: boolean;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  tx,
  onEdit,
  onDelete,
  onViewReceipt,
  showActions = false,
}) => {
  const isExpense = tx.type === 'expense';

  return (
    <div className="group flex items-center gap-3.5 py-3.5 px-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
          CATEGORY_BG_CLASSES[tx.category] || CATEGORY_BG_CLASSES.Other
        }`}
      >
        {getCategoryIcon(tx.category, 'w-5 h-5')}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {tx.title || tx.category}
          </p>
          {tx.receiptDataUrl && onViewReceipt && (
            <button
              type="button"
              onClick={() => onViewReceipt(tx.receiptDataUrl!, tx.title)}
              title="View receipt photo"
              aria-label="View receipt photo"
              className="shrink-0 text-[#1D63DC] dark:text-blue-400 hover:underline inline-flex items-center"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
          <span>{tx.category}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{formatShortDate(tx.date)}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{tx.paymentMode}</span>
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right tabular-nums">
          <p
            className={`text-sm font-bold whitespace-nowrap ${
              isExpense
                ? 'text-red-600 dark:text-red-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isExpense ? '-' : '+'}
            {formatINR(tx.amount)}
          </p>
        </div>

        {showActions && (onEdit || onDelete) && (
          <div className="flex items-center gap-0.5 ml-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(tx)}
                aria-label={`Edit ${tx.title}`}
                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-[#1D63DC] hover:bg-blue-50 dark:hover:bg-blue-950/60 dark:hover:text-blue-300 transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(tx)}
                aria-label={`Delete ${tx.title}`}
                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 dark:hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
