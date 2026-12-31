import React from 'react';
import {
  Target,
  Repeat,
  Bell,
  TrendingUp,
  PieChart,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Moon,
  Sun,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AppSettings,
  MoneyMateData,
  MoreSubView,
  RecurringExpense,
  Reminder,
  SavingsGoal,
} from '../types';
import { formatINR } from '../utils/format';
import { RecurringExpensesView, SavingsGoalsView } from './more/SavingsAndRecurring';
import { InsightsView, RemindersView } from './more/RemindersAndInsights';
import { MonthlySummaryView, SecurityAndSettingsView } from './more/SummaryAndSecurity';

interface MoreViewProps {
  data: MoneyMateData;
  activeSubView: MoreSubView;
  onSelectSubView: (view: MoreSubView) => void;
  onAddGoal: (goal: SavingsGoal) => void;
  onAddContribution: (goalId: string, amount: number) => void;
  onDeleteGoal: (goal: SavingsGoal) => void;
  onAddRecurring: (item: RecurringExpense) => void;
  onToggleRecurring: (id: string) => void;
  onDeleteRecurring: (item: RecurringExpense) => void;
  onAddReminder: (r: Reminder) => void;
  onCompleteReminder: (id: string) => void;
  onDeleteReminder: (r: Reminder) => void;
  onMarkLendPaid: (id: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onLockNow: () => void;
  onRestoreBackup: (incoming: MoneyMateData) => void;
  onLoadSampleData: () => void;
  onRequestClearData: () => void;
  onNotify: (msg: string) => void;
}

const SUBVIEW_TITLES: Record<MoreSubView, { title: string; subtitle: string }> = {
  menu: { title: 'More', subtitle: 'Savings, reminders, insights, security, and backups' },
  savings: { title: 'Savings Goals', subtitle: 'Track progress toward your personal targets' },
  recurring: { title: 'Recurring Expenses', subtitle: 'Auto-add rent, bills, and subscriptions' },
  reminders: { title: 'Reminders', subtitle: 'Bills, EMIs, recharges, and repayments' },
  insights: { title: 'Spending Insights', subtitle: 'Month-over-month trends and alerts' },
  summary: { title: 'Monthly Summary', subtitle: 'Pie chart breakdown and CSV report' },
  security: { title: 'Security & Settings', subtitle: 'App lock, backup, restore, and theme' },
};

export const MoreView: React.FC<MoreViewProps> = ({
  data,
  activeSubView,
  onSelectSubView,
  onAddGoal,
  onAddContribution,
  onDeleteGoal,
  onAddRecurring,
  onToggleRecurring,
  onDeleteRecurring,
  onAddReminder,
  onCompleteReminder,
  onDeleteReminder,
  onMarkLendPaid,
  onUpdateSettings,
  onLockNow,
  onRestoreBackup,
  onLoadSampleData,
  onRequestClearData,
  onNotify,
}) => {
  const meta = SUBVIEW_TITLES[activeSubView];

  const menuCards: Array<{
    id: MoreSubView;
    title: string;
    desc: string;
    icon: React.ReactNode;
    stat: string;
  }> = [
    {
      id: 'savings',
      title: 'Savings Goals',
      desc: 'Set targets and track your saved progress',
      icon: <Target className="w-5 h-5" />,
      stat: `${data.savingsGoals.length} active`,
    },
    {
      id: 'recurring',
      title: 'Recurring Expenses',
      desc: 'Rent, Wi-Fi, and subscriptions added automatically',
      icon: <Repeat className="w-5 h-5" />,
      stat: `${data.recurringExpenses.filter((r) => r.active).length} active`,
    },
    {
      id: 'reminders',
      title: 'Reminders',
      desc: 'Bill, EMI, recharge, and repayment due dates',
      icon: <Bell className="w-5 h-5" />,
      stat: `${data.reminders.filter((r) => !r.completed).length} upcoming`,
    },
    {
      id: 'insights',
      title: 'Spending Insights',
      desc: 'Compare this month with last month automatically',
      icon: <TrendingUp className="w-5 h-5" />,
      stat: 'Live trends',
    },
    {
      id: 'summary',
      title: 'Monthly Summary',
      desc: 'Interactive pie chart and CSV export',
      icon: <PieChart className="w-5 h-5" />,
      stat: formatINR(data.settings.monthlyBudget) + ' budget',
    },
    {
      id: 'security',
      title: 'Security & Backup',
      desc: 'App PIN lock, fingerprint, JSON backup & restore',
      icon: <ShieldCheck className="w-5 h-5" />,
      stat: data.settings.pinEnabled ? 'PIN On' : 'PIN Off',
    },
  ];

  return (
    <div className="space-y-5 animate-mm-fade">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {activeSubView !== 'menu' && (
            <button
              type="button"
              onClick={() => onSelectSubView('menu')}
              aria-label="Back to More menu"
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:border-[#1D63DC] transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{meta.title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
          </div>
        </div>
      </div>

      {activeSubView === 'menu' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectSubView(card.id)}
                className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 hover:border-[#1D63DC] dark:hover:border-blue-500 p-5 text-left flex flex-col justify-between gap-4 transition-all active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 flex items-center justify-center shrink-0">
                    {card.icon}
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 mt-1" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {card.desc}
                  </p>
                  <p className="mt-2.5 text-xs font-semibold text-[#1D63DC] dark:text-blue-400">
                    {card.stat}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Quick Utility Row */}
          <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ theme: data.settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 transition-colors"
            >
              {data.settings.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Switch to Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#0B3B8C]" />
                  <span>Switch to Dark Mode</span>
                </>
              )}
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onLoadSampleData}
                className="min-h-[44px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Try Sample Data</span>
              </button>
              <button
                type="button"
                onClick={onRequestClearData}
                className="min-h-[44px] px-4 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>{data.settings.sampleDataLoaded ? 'Clear Sample Data' : 'Clear Data'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeSubView === 'savings' && (
        <SavingsGoalsView
          goals={data.savingsGoals}
          onAddGoal={onAddGoal}
          onAddContribution={onAddContribution}
          onDeleteGoal={onDeleteGoal}
        />
      )}

      {activeSubView === 'recurring' && (
        <RecurringExpensesView
          items={data.recurringExpenses}
          onAdd={onAddRecurring}
          onToggleActive={onToggleRecurring}
          onDelete={onDeleteRecurring}
        />
      )}

      {activeSubView === 'reminders' && (
        <RemindersView
          reminders={data.reminders}
          lendBorrow={data.lendBorrow}
          onAddReminder={onAddReminder}
          onCompleteReminder={onCompleteReminder}
          onDeleteReminder={onDeleteReminder}
          onMarkLendPaid={onMarkLendPaid}
        />
      )}

      {activeSubView === 'insights' && (
        <InsightsView
          transactions={data.transactions}
          monthlyBudget={data.settings.monthlyBudget}
        />
      )}

      {activeSubView === 'summary' && (
        <MonthlySummaryView data={data} onNotify={onNotify} />
      )}

      {activeSubView === 'security' && (
        <SecurityAndSettingsView
          data={data}
          onUpdateSettings={onUpdateSettings}
          onLockNow={onLockNow}
          onRestoreBackup={onRestoreBackup}
          onLoadSampleData={onLoadSampleData}
          onRequestClearData={onRequestClearData}
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
