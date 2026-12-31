import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Home,
  History,
  Calculator,
  LayoutGrid,
  Plus,
  Sun,
  Moon,
  Lock,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  AppSettings,
  BankAccount,
  BankAccountEntry,
  BillSplit,
  LendBorrowEntry,
  MainTab,
  MoneyMateData,
  MoreSubView,
  RecurringExpense,
  Reminder,
  SavingsGoal,
  ToolSubView,
  Transaction,
  TransactionType,
} from './types';
import { loadData, normalizeData, processRecurringExpenses, saveData } from './utils/storage';
import { buildSampleData, createEmptyData } from './data/sampleData';
import { shiftMonthKey } from './utils/format';
import { HomeView } from './views/HomeView';
import { HistoryView } from './views/HistoryView';
import { ToolsView } from './views/ToolsView';
import { MoreView } from './views/MoreView';
import { TransactionModal } from './components/TransactionModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { LockScreen } from './components/LockScreen';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export default function App() {
  const [data, setData] = useState<MoneyMateData>(() => {
    const loaded = loadData();
    const { data: withRecurring } = processRecurringExpenses(loaded);
    return withRecurring;
  });

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [activeTool, setActiveTool] = useState<ToolSubView>('emi');
  const [moreSubView, setMoreSubView] = useState<MoreSubView>('menu');

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txInitialType, setTxInitialType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [receiptViewer, setReceiptViewer] = useState<{ url: string; title: string } | null>(null);
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const loaded = loadData();
    return Boolean(loaded.settings.pinEnabled && loaded.settings.pinHash && loaded.settings.pinSalt);
  });

  const toastTimerRef = useRef<number | null>(null);
  const initialMountRef = useRef(true);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  // Sync dark class with theme setting
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  // Save data to localStorage whenever state updates
  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      const loaded = loadData();
      const processed = processRecurringExpenses(loaded);
      if (processed.addedCount > 0) {
        saveData(processed.data);
        notify(
          `Added ${processed.addedCount} due recurring ${
            processed.addedCount === 1 ? 'expense' : 'expenses'
          }.`
        );
      }
      return;
    }
    const result = saveData(data);
    if (!result.ok && result.error) {
      notify(result.error);
    }
  }, [data, notify]);

  // Handlers
  const openAddTransaction = (type: TransactionType) => {
    setEditingTx(null);
    setTxInitialType(type);
    setTxModalOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setTxInitialType(tx.type);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (tx: Transaction) => {
    setData((prev) => {
      const exists = prev.transactions.some((item) => item.id === tx.id);
      const transactions = exists
        ? prev.transactions.map((item) => (item.id === tx.id ? tx : item))
        : [tx, ...prev.transactions];
      return { ...prev, transactions };
    });
    notify(editingTx ? 'Transaction updated.' : `${tx.type === 'expense' ? 'Expense' : 'Income'} saved.`);
    setEditingTx(null);
  };

  const requestDeleteTransaction = (tx: Transaction) => {
    setConfirmState({
      title: 'Delete transaction?',
      message: `Remove "${tx.title}" (${tx.type === 'expense' ? '-' : '+'}₹${tx.amount.toLocaleString('en-IN')}) from your records?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((item) => item.id !== tx.id),
        }));
        setConfirmState(null);
        notify('Transaction deleted.');
      },
    });
  };

  const handleUpdateBudget = (monthlyBudget: number) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, monthlyBudget },
    }));
    notify(`Monthly budget set to ₹${monthlyBudget.toLocaleString('en-IN')}.`);
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  // Bank Accounts
  const handleAddBankAccount = (account: BankAccount) => {
    setData((prev) => ({ ...prev, bankAccounts: [...prev.bankAccounts, account] }));
    notify(`Added "${account.nickname}".`);
  };

  const requestDeleteBankAccount = (account: BankAccount) => {
    setConfirmState({
      title: 'Delete bank account?',
      message: `Remove "${account.nickname}" and its manual deposit/withdrawal log from MoneyMate?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          bankAccounts: prev.bankAccounts.filter((a) => a.id !== account.id),
        }));
        setConfirmState(null);
        notify('Bank account removed.');
      },
    });
  };

  const handleAddBankEntry = (accountId: string, entry: BankAccountEntry) => {
    setData((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((acc) =>
        acc.id === accountId ? { ...acc, entries: [entry, ...acc.entries] } : acc
      ),
    }));
    notify(`${entry.type === 'deposit' ? 'Deposit' : 'Withdrawal'} recorded.`);
  };

  const handleDeleteBankEntry = (accountId: string, entryId: string) => {
    setData((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((acc) =>
        acc.id === accountId
          ? { ...acc, entries: acc.entries.filter((e) => e.id !== entryId) }
          : acc
      ),
    }));
    notify('Entry removed.');
  };

  // Splits
  const handleAddSplit = (split: BillSplit) => {
    setData((prev) => ({ ...prev, billSplits: [split, ...prev.billSplits] }));
    notify(`Saved split for "${split.title}".`);
  };

  const handleToggleSplitSettle = (splitId: string, participantId: string) => {
    setData((prev) => ({
      ...prev,
      billSplits: prev.billSplits.map((sp) =>
        sp.id === splitId
          ? {
              ...sp,
              participants: sp.participants.map((p) =>
                p.id === participantId ? { ...p, settled: !p.settled } : p
              ),
            }
          : sp
      ),
    }));
  };

  const requestDeleteSplit = (split: BillSplit) => {
    setConfirmState({
      title: 'Delete bill split?',
      message: `Remove "${split.title}" from your split history?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          billSplits: prev.billSplits.filter((s) => s.id !== split.id),
        }));
        setConfirmState(null);
        notify('Split bill deleted.');
      },
    });
  };

  // Lend & Borrow
  const handleAddLendBorrow = (entry: LendBorrowEntry) => {
    setData((prev) => ({ ...prev, lendBorrow: [entry, ...prev.lendBorrow] }));
    notify(`Saved ${entry.direction} record for ${entry.person}.`);
  };

  const handleToggleLendPaid = (id: string) => {
    setData((prev) => ({
      ...prev,
      lendBorrow: prev.lendBorrow.map((e) =>
        e.id === id ? { ...e, status: e.status === 'paid' ? 'unpaid' : 'paid' } : e
      ),
    }));
    notify('Repayment status updated.');
  };

  const requestDeleteLendBorrow = (entry: LendBorrowEntry) => {
    setConfirmState({
      title: 'Delete record?',
      message: `Remove the record with ${entry.person} (₹${entry.amount.toLocaleString('en-IN')})?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          lendBorrow: prev.lendBorrow.filter((e) => e.id !== entry.id),
        }));
        setConfirmState(null);
        notify('Record deleted.');
      },
    });
  };

  // Savings Goals
  const handleAddGoal = (goal: SavingsGoal) => {
    setData((prev) => ({ ...prev, savingsGoals: [goal, ...prev.savingsGoals] }));
    notify(`Created savings goal "${goal.name}".`);
  };

  const handleAddGoalContribution = (goalId: string, amount: number) => {
    setData((prev) => ({
      ...prev,
      savingsGoals: prev.savingsGoals.map((g) =>
        g.id === goalId ? { ...g, savedAmount: g.savedAmount + amount } : g
      ),
    }));
    notify(`Added ₹${amount.toLocaleString('en-IN')} to your goal.`);
  };

  const requestDeleteGoal = (goal: SavingsGoal) => {
    setConfirmState({
      title: 'Delete savings goal?',
      message: `Remove "${goal.name}"?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          savingsGoals: prev.savingsGoals.filter((g) => g.id !== goal.id),
        }));
        setConfirmState(null);
        notify('Savings goal deleted.');
      },
    });
  };

  // Recurring Expenses
  const handleAddRecurring = (item: RecurringExpense) => {
    setData((prev) => {
      const updated: MoneyMateData = {
        ...prev,
        recurringExpenses: [item, ...prev.recurringExpenses],
      };
      const processed = processRecurringExpenses(updated);
      return processed.data;
    });
    notify(`Scheduled recurring expense "${item.title}".`);
  };

  const handleToggleRecurring = (id: string) => {
    setData((prev) => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.map((r) =>
        r.id === id ? { ...r, active: !r.active } : r
      ),
    }));
    notify('Recurring schedule updated.');
  };

  const requestDeleteRecurring = (item: RecurringExpense) => {
    setConfirmState({
      title: 'Delete recurring expense?',
      message: `Stop automatically adding "${item.title}"? Past transactions will remain.`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          recurringExpenses: prev.recurringExpenses.filter((r) => r.id !== item.id),
        }));
        setConfirmState(null);
        notify('Recurring expense removed.');
      },
    });
  };

  // Reminders
  const handleAddReminder = (r: Reminder) => {
    setData((prev) => ({ ...prev, reminders: [r, ...prev.reminders] }));
    notify(`Reminder saved: "${r.title}".`);
  };

  const handleCompleteReminder = (id: string) => {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => {
        if (r.id !== id) return r;
        // If recurring reminder is marked paid, advance due date to next cycle automatically
        if (!r.completed && r.frequency !== 'once') {
          const monthShift =
            r.frequency === 'monthly' ? 1 : r.frequency === 'quarterly' ? 3 : 12;
          const nextMonthKey = shiftMonthKey(r.dueDate.slice(0, 7), monthShift);
          const day = r.dueDate.slice(8, 10);
          return { ...r, dueDate: `${nextMonthKey}-${day}` };
        }
        return { ...r, completed: !r.completed };
      }),
    }));
    notify('Reminder updated.');
  };

  const requestDeleteReminder = (r: Reminder) => {
    setConfirmState({
      title: 'Delete reminder?',
      message: `Remove reminder "${r.title}"?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setData((prev) => ({
          ...prev,
          reminders: prev.reminders.filter((item) => item.id !== r.id),
        }));
        setConfirmState(null);
        notify('Reminder deleted.');
      },
    });
  };

  // Sample Data & Restore
  const handleLoadSampleData = () => {
    const sample = buildSampleData();
    sample.settings.theme = data.settings.theme;
    sample.settings.pinEnabled = data.settings.pinEnabled;
    sample.settings.pinHash = data.settings.pinHash;
    sample.settings.pinSalt = data.settings.pinSalt;
    sample.settings.biometricEnabled = data.settings.biometricEnabled;
    sample.settings.biometricCredentialId = data.settings.biometricCredentialId;
    setData(sample);
    notify('Sample data loaded! Explore your dashboard, charts, and tools.');
  };

  const requestClearData = () => {
    setConfirmState({
      title: data.settings.sampleDataLoaded ? 'Clear sample data?' : 'Clear all data?',
      message: 'This removes all transactions, goals, accounts, splits, and reminders saved on this device. Consider downloading a backup first.',
      confirmLabel: 'Clear Everything',
      onConfirm: () => {
        const empty = createEmptyData(data.settings.theme);
        setData(empty);
        setConfirmState(null);
        notify('All data cleared. You have a fresh start.');
      },
    });
  };

  const handleRestoreBackup = (incoming: MoneyMateData) => {
    setConfirmState({
      title: 'Restore backup?',
      message: 'Restoring this file will replace your current MoneyMate records on this device.',
      confirmLabel: 'Restore',
      onConfirm: () => {
        const clean = normalizeData(incoming);
        setData(clean);
        setConfirmState(null);
        notify('Backup restored successfully.');
      },
    });
  };

  // Navigation helpers
  const goToTool = (tool: ToolSubView) => {
    setActiveTool(tool);
    setActiveTab('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToMore = (sub: MoreSubView) => {
    setMoreSubView(sub);
    setActiveTab('more');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToTab = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab === 'more') setMoreSubView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: MainTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'history', label: 'History', icon: <History className="w-5 h-5" /> },
    { id: 'tools', label: 'Tools', icon: <Calculator className="w-5 h-5" /> },
    { id: 'more', label: 'More', icon: <LayoutGrid className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
      {/* Optional App Lock Screen */}
      {isLocked && (
        <LockScreen
          pinSalt={data.settings.pinSalt}
          pinHash={data.settings.pinHash}
          biometricEnabled={data.settings.biometricEnabled}
          biometricCredentialId={data.settings.biometricCredentialId}
          onUnlock={() => setIsLocked(false)}
        />
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 z-30">
        <div className="px-6 py-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0B3B8C] dark:bg-[#1D63DC] text-white flex items-center justify-center font-display font-extrabold text-base shrink-0">
            ₹
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight text-[#0B3B8C] dark:text-white whitespace-nowrap">
            MoneyMate
          </span>
        </div>

        <div className="px-4 mb-5">
          <button
            type="button"
            onClick={() => openAddTransaction('expense')}
            className="w-full min-h-[48px] rounded-2xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] dark:hover:bg-[#1751B8] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Transaction</span>
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToTab(item.id)}
                className={`w-full min-h-[46px] px-4 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-blue-50 text-[#0B3B8C] dark:bg-blue-950/70 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              handleUpdateSettings({ theme: data.settings.theme === 'dark' ? 'light' : 'dark' })
            }
            className="flex-1 min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors"
          >
            {data.settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#0B3B8C]" />
                <span>Dark</span>
              </>
            )}
          </button>
          {data.settings.pinEnabled && (
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              aria-label="Lock app"
              title="Lock app"
              className="min-w-[42px] min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Compact Top App Bar (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goToTab('home')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-[#0B3B8C] dark:bg-[#1D63DC] text-white flex items-center justify-center font-display font-extrabold text-sm">
            ₹
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0B3B8C] dark:text-white">
            MoneyMate
          </span>
        </button>

        <div className="flex items-center gap-1">
          {data.settings.pinEnabled && (
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              aria-label="Lock app"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
            >
              <Lock className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              handleUpdateSettings({ theme: data.settings.theme === 'dark' ? 'light' : 'dark' })
            }
            aria-label="Toggle dark mode"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
          >
            {data.settings.theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-[#0B3B8C]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:pl-64 pb-28 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
          {activeTab === 'home' && (
            <HomeView
              data={data}
              onQuickAdd={openAddTransaction}
              onEditTx={openEditTransaction}
              onDeleteTx={requestDeleteTransaction}
              onViewReceipt={(url, title) => setReceiptViewer({ url, title })}
              onNavigateTab={goToTab}
              onOpenTool={goToTool}
              onOpenMore={goToMore}
              onLoadSampleData={handleLoadSampleData}
              onUpdateBudget={handleUpdateBudget}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              transactions={data.transactions}
              onEditTx={openEditTransaction}
              onDeleteTx={requestDeleteTransaction}
              onViewReceipt={(url, title) => setReceiptViewer({ url, title })}
              onOpenSummary={() => goToMore('summary')}
              onNotify={notify}
            />
          )}

          {activeTab === 'tools' && (
            <ToolsView
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              bankAccounts={data.bankAccounts}
              billSplits={data.billSplits}
              lendBorrow={data.lendBorrow}
              onAddReminder={handleAddReminder}
              onAddBankAccount={handleAddBankAccount}
              onDeleteBankAccount={requestDeleteBankAccount}
              onAddBankEntry={handleAddBankEntry}
              onDeleteBankEntry={handleDeleteBankEntry}
              onAddSplit={handleAddSplit}
              onToggleSettle={handleToggleSplitSettle}
              onDeleteSplit={requestDeleteSplit}
              onAddLendBorrow={handleAddLendBorrow}
              onToggleLendPaid={handleToggleLendPaid}
              onDeleteLendBorrow={requestDeleteLendBorrow}
            />
          )}

          {activeTab === 'more' && (
            <MoreView
              data={data}
              activeSubView={moreSubView}
              onSelectSubView={setMoreSubView}
              onAddGoal={handleAddGoal}
              onAddContribution={handleAddGoalContribution}
              onDeleteGoal={requestDeleteGoal}
              onAddRecurring={handleAddRecurring}
              onToggleRecurring={handleToggleRecurring}
              onDeleteRecurring={requestDeleteRecurring}
              onAddReminder={handleAddReminder}
              onCompleteReminder={handleCompleteReminder}
              onDeleteReminder={requestDeleteReminder}
              onMarkLendPaid={handleToggleLendPaid}
              onUpdateSettings={handleUpdateSettings}
              onLockNow={() => setIsLocked(true)}
              onRestoreBackup={handleRestoreBackup}
              onLoadSampleData={handleLoadSampleData}
              onRequestClearData={requestClearData}
              onNotify={notify}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar with Central Floating "+" Button */}
      <nav
        aria-label="Bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {navItems.slice(0, 2).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[#0B3B8C] dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-semibold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Central Floating "+" Button */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => openAddTransaction('expense')}
              aria-label="Add expense or income"
              className="w-13 h-13 -mt-5 rounded-full bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] dark:hover:bg-[#1751B8] text-white shadow-lg shadow-blue-950/25 flex items-center justify-center active:scale-95 transition-transform border-4 border-[#F4F6FA] dark:border-[#0B1220]"
            >
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>

          {navItems.slice(2, 4).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[#0B3B8C] dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-semibold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add/Edit Transaction Modal */}
      <TransactionModal
        open={txModalOpen}
        initialType={txInitialType}
        editingTransaction={editingTx}
        onSave={handleSaveTransaction}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
      />

      {/* Receipt Photo Viewer Modal */}
      {receiptViewer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-mm-fade"
          onClick={() => setReceiptViewer(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111A2E] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                Receipt: {receiptViewer.title}
              </h3>
              <button
                type="button"
                onClick={() => setReceiptViewer(null)}
                aria-label="Close receipt viewer"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-slate-100 dark:bg-slate-950">
              <img
                src={receiptViewer.url}
                alt={`Receipt for ${receiptViewer.title}`}
                className="max-h-[70vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#0A2558] dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 max-w-[92vw] animate-mm-sheet"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
