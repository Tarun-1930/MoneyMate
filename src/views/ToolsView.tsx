import React from 'react';
import { Calculator, Percent, Landmark, Users, HandCoins } from 'lucide-react';
import {
  BankAccount,
  BankAccountEntry,
  BillSplit,
  LendBorrowEntry,
  Reminder,
  ToolSubView,
} from '../types';
import { EMICalculator } from './tools/EMICalculator';
import { BankCalculators } from './tools/BankCalculators';
import { BankAccounts } from './tools/BankAccounts';
import { SplitBillTool } from './tools/SplitBillTool';
import { LendBorrowTool } from './tools/LendBorrowTool';

interface ToolsViewProps {
  activeTool: ToolSubView;
  onSelectTool: (tool: ToolSubView) => void;
  bankAccounts: BankAccount[];
  billSplits: BillSplit[];
  lendBorrow: LendBorrowEntry[];
  onAddReminder: (reminder: Reminder) => void;
  onAddBankAccount: (account: BankAccount) => void;
  onDeleteBankAccount: (account: BankAccount) => void;
  onAddBankEntry: (accountId: string, entry: BankAccountEntry) => void;
  onDeleteBankEntry: (accountId: string, entryId: string) => void;
  onAddSplit: (split: BillSplit) => void;
  onToggleSettle: (splitId: string, participantId: string) => void;
  onDeleteSplit: (split: BillSplit) => void;
  onAddLendBorrow: (entry: LendBorrowEntry) => void;
  onToggleLendPaid: (id: string) => void;
  onDeleteLendBorrow: (entry: LendBorrowEntry) => void;
}

const TOOL_TABS: Array<{ id: ToolSubView; label: string; icon: React.ReactNode }> = [
  { id: 'emi', label: 'EMI', icon: <Calculator className="w-4 h-4" /> },
  { id: 'calculators', label: 'FD / RD / SI', icon: <Percent className="w-4 h-4" /> },
  { id: 'banks', label: 'Bank Accounts', icon: <Landmark className="w-4 h-4" /> },
  { id: 'split', label: 'Split Bill', icon: <Users className="w-4 h-4" /> },
  { id: 'lend', label: 'Lend & Borrow', icon: <HandCoins className="w-4 h-4" /> },
];

export const ToolsView: React.FC<ToolsViewProps> = ({
  activeTool,
  onSelectTool,
  bankAccounts,
  billSplits,
  lendBorrow,
  onAddReminder,
  onAddBankAccount,
  onDeleteBankAccount,
  onAddBankEntry,
  onDeleteBankEntry,
  onAddSplit,
  onToggleSettle,
  onDeleteSplit,
  onAddLendBorrow,
  onToggleLendPaid,
  onDeleteLendBorrow,
}) => {
  return (
    <div className="space-y-5 animate-mm-fade">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tools</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Bank calculators, manual accounts, bill splitting, and repayments
        </p>
      </div>

      {/* Interactive Tool Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {TOOL_TABS.map((tab) => {
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTool(tab.id)}
              className={`shrink-0 min-h-[44px] px-4 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 border transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#0B3B8C] dark:bg-[#1D63DC] border-[#0B3B8C] dark:border-[#1D63DC] text-white shadow-sm'
                  : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#1D63DC]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTool === 'emi' && <EMICalculator onAddReminder={onAddReminder} />}
      {activeTool === 'calculators' && <BankCalculators />}
      {activeTool === 'banks' && (
        <BankAccounts
          accounts={bankAccounts}
          onAddAccount={onAddBankAccount}
          onDeleteAccount={onDeleteBankAccount}
          onAddEntry={onAddBankEntry}
          onDeleteEntry={onDeleteBankEntry}
        />
      )}
      {activeTool === 'split' && (
        <SplitBillTool
          splits={billSplits}
          onAddSplit={onAddSplit}
          onToggleSettle={onToggleSettle}
          onDeleteSplit={onDeleteSplit}
        />
      )}
      {activeTool === 'lend' && (
        <LendBorrowTool
          entries={lendBorrow}
          onAdd={onAddLendBorrow}
          onTogglePaid={onToggleLendPaid}
          onDelete={onDeleteLendBorrow}
        />
      )}
    </div>
  );
};
