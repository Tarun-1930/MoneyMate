import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Fingerprint,
  Moon,
  Sun,
  Upload,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppSettings, ExpenseCategory, MoneyMateData } from '../../types';
import { CATEGORY_COLORS } from '../../utils/categories';
import {
  csvEscape,
  formatINR,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  getTodayISO,
  shiftMonthKey,
} from '../../utils/format';
import { DonutChart } from '../../components/DonutChart';
import {
  generateSalt,
  hashPin,
  isBiometricSupported,
  registerBiometric,
} from '../../utils/security';

interface MonthlySummaryViewProps {
  data: MoneyMateData;
  onNotify: (msg: string) => void;
}

export const MonthlySummaryView: React.FC<MonthlySummaryViewProps> = ({ data, onNotify }) => {
  const [monthKey, setMonthKey] = useState(getCurrentMonthKey());

  const stats = useMemo(() => {
    const monthTxs = data.transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
    let income = 0;
    let expense = 0;
    const catTotals: Record<string, number> = {};

    for (const tx of monthTxs) {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expense += tx.amount;
        catTotals[tx.category] = (catTotals[tx.category] || 0) + tx.amount;
      }
    }

    const slices = Object.entries(catTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, value]) => ({
        label: cat,
        value,
        color: CATEGORY_COLORS[cat as ExpenseCategory] || '#64748B',
      }));

    return { monthTxs, income, expense, savings: income - expense, slices };
  }, [data.transactions, monthKey]);

  const handleExportMonthCSV = () => {
    if (stats.monthTxs.length === 0) {
      onNotify('No transactions in this month to export.');
      return;
    }
    const headers = ['Date', 'Type', 'Title', 'Category', 'Payment Mode', 'Amount (INR)', 'Note'];
    const rows = stats.monthTxs.map((tx) =>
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
    a.download = `moneymate-${monthKey}-summary.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${formatMonthLabel(monthKey)} CSV summary.`);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMonthKey((m) => shiftMonthKey(m, -1))}
          aria-label="Previous month"
          className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {formatMonthLabel(monthKey)}
        </h3>
        <button
          type="button"
          onClick={() => setMonthKey((m) => shiftMonthKey(m, 1))}
          aria-label="Next month"
          className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Income</p>
          <p className="mt-1 text-base sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            +{formatINR(stats.income)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Expenses</p>
          <p className="mt-1 text-base sm:text-xl font-bold text-red-600 dark:text-red-400 tabular-nums">
            -{formatINR(stats.expense)}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Saved</p>
          <p className="mt-1 text-base sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatINR(stats.savings)}
          </p>
        </div>
      </div>

      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Spending by Category
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stats.monthTxs.length} transactions in {formatMonthLabel(monthKey)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportMonthCSV}
            className="min-h-[42px] px-4 rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>

        <DonutChart
          size={210}
          strokeWidth={32}
          centerLabel="Total Spent"
          centerValue={formatINR(stats.expense)}
          slices={stats.slices}
        />
      </section>
    </div>
  );
};

interface SecurityAndSettingsViewProps {
  data: MoneyMateData;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onLockNow: () => void;
  onRestoreBackup: (incoming: MoneyMateData) => void;
  onLoadSampleData: () => void;
  onRequestClearData: () => void;
  onNotify: (msg: string) => void;
}

export const SecurityAndSettingsView: React.FC<SecurityAndSettingsViewProps> = ({
  data,
  onUpdateSettings,
  onLockNow,
  onRestoreBackup,
  onLoadSampleData,
  onRequestClearData,
  onNotify,
}) => {
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [bioSupported, setBioSupported] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(data.settings.monthlyBudget));
  const restoreRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isBiometricSupported().then(setBioSupported);
  }, []);

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setPinError('PIN must be exactly 4 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('PINs do not match.');
      return;
    }
    const salt = generateSalt();
    const hash = await hashPin(newPin, salt);
    onUpdateSettings({
      pinSalt: salt,
      pinHash: hash,
      pinEnabled: true,
    });
    setNewPin('');
    setConfirmPin('');
    setPinError('');
    onNotify('4-digit app lock PIN enabled.');
  };

  const handleDisablePin = () => {
    onUpdateSettings({
      pinEnabled: false,
      pinHash: undefined,
      pinSalt: undefined,
      biometricEnabled: false,
      biometricCredentialId: undefined,
    });
    onNotify('App lock turned off.');
  };

  const handleToggleBiometric = async () => {
    if (!data.settings.pinEnabled) {
      onNotify('Set a 4-digit app PIN first before enabling fingerprint unlock.');
      return;
    }
    if (data.settings.biometricEnabled) {
      onUpdateSettings({ biometricEnabled: false, biometricCredentialId: undefined });
      onNotify('Fingerprint unlock disabled.');
      return;
    }
    const credId = await registerBiometric();
    if (credId) {
      onUpdateSettings({ biometricEnabled: true, biometricCredentialId: credId });
      onNotify('Fingerprint unlock enabled on this device.');
    } else {
      onNotify('Fingerprint setup was cancelled or is not supported in this browser.');
    }
  };

  const handleBackupDownload = () => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneymate-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup file downloaded.');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions)) {
          onNotify('Invalid backup file format.');
          return;
        }
        onRestoreBackup(parsed as MoneyMateData);
      } catch {
        onNotify('Could not read backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(budgetDraft);
    if (!Number.isFinite(num) || num < 100) {
      onNotify('Budget must be at least ₹100.');
      return;
    }
    onUpdateSettings({ monthlyBudget: Math.round(num) });
    onNotify(`Monthly budget updated to ${formatINR(num)}.`);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Appearance & Budget */}
      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Appearance</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between light and dark mode
            </p>
          </div>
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
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#0B3B8C]" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSaveBudget} className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Monthly Spending Budget (INR)
            </label>
            <input
              type="number"
              min="100"
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold"
          >
            Update Budget
          </button>
        </form>
      </section>

      {/* App Lock Security */}
      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
              <span>App Lock (Separate App PIN)</span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Protect MoneyMate with its own 4-digit PIN. Never use your bank or UPI PIN.
            </p>
          </div>
          {data.settings.pinEnabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="min-h-[40px] px-3.5 rounded-xl bg-blue-50 text-[#0B3B8C] dark:bg-blue-950/60 dark:text-blue-300 text-xs font-semibold whitespace-nowrap"
            >
              Lock Now
            </button>
          )}
        </div>

        {data.settings.pinEnabled ? (
          <div className="space-y-3">
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                <span>App PIN is turned on</span>
              </span>
              <button
                type="button"
                onClick={handleDisablePin}
                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
              >
                Turn Off
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
                  <span>Fingerprint / Biometric Unlock</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {bioSupported
                    ? 'Available on this device'
                    : 'Not supported on this browser — PIN unlock works everywhere'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleBiometric}
                disabled={!bioSupported && !data.settings.biometricEnabled}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
                  data.settings.biometricEnabled
                    ? 'bg-[#1D63DC] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {data.settings.biometricEnabled ? 'Enabled' : 'Enable'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSetPin} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="4-digit PIN"
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError('');
                }}
                className="h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tracking-widest text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="Confirm PIN"
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError('');
                }}
                className="h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold tracking-widest text-slate-900 dark:text-white outline-none focus:border-[#1D63DC]"
              />
            </div>
            {pinError && <p className="text-xs font-medium text-red-600">{pinError}</p>}
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold"
            >
              Enable App Lock
            </button>
          </form>
        )}
      </section>

      {/* Backup & Restore */}
      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Backup & Restore Data
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            All records stay strictly on this device. Download a backup JSON anytime to keep your data safe.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleBackupDownload}
            className="min-h-[44px] px-4 rounded-xl bg-[#0B3B8C] hover:bg-[#092F72] dark:bg-[#1D63DC] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Backup</span>
          </button>
          <input
            ref={restoreRef}
            type="file"
            accept=".json,application/json"
            onChange={handleRestoreFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => restoreRef.current?.click()}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Restore Backup</span>
          </button>
        </div>
      </section>

      {/* Sample Data / Clear Data */}
      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Sample Data & Reset
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {data.settings.sampleDataLoaded
              ? 'Sample data is currently loaded. You can clear it anytime to start fresh.'
              : 'Load realistic Indian sample records to explore charts, insights, and tools.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onLoadSampleData}
            className="min-h-[44px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 text-[#0B3B8C] dark:text-blue-300 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Try Sample Data</span>
          </button>
          <button
            type="button"
            onClick={onRequestClearData}
            className="min-h-[44px] px-4 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>{data.settings.sampleDataLoaded ? 'Clear Sample Data' : 'Clear All Data'}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
