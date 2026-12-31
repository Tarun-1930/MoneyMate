import React, { useMemo, useState } from 'react';
import { BellPlus, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { calculateEMI } from '../../utils/calculations';
import { formatINR, offsetDateISO, generateId } from '../../utils/format';
import { DonutChart } from '../../components/DonutChart';
import { Reminder } from '../../types';

interface EMICalculatorProps {
  onAddReminder: (reminder: Reminder) => void;
}

export const EMICalculator: React.FC<EMICalculatorProps> = ({ onAddReminder }) => {
  const [loanAmount, setLoanAmount] = useState('500000');
  const [annualRate, setAnnualRate] = useState('9.5');
  const [tenureValue, setTenureValue] = useState('5');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
  const [scheduleMode, setScheduleMode] = useState<'yearly' | 'monthly'>('yearly');
  const [showFullTable, setShowFullTable] = useState(false);

  const principal = Math.max(0, Number(loanAmount) || 0);
  const rate = Math.max(0, Math.min(50, Number(annualRate) || 0));
  const rawTenure = Math.max(1, Number(tenureValue) || 1);
  const tenureMonths = tenureUnit === 'years' ? Math.round(rawTenure * 12) : Math.round(rawTenure);
  const safeMonths = Math.max(1, Math.min(480, tenureMonths));

  const result = useMemo(
    () => calculateEMI(principal, rate, safeMonths),
    [principal, rate, safeMonths]
  );

  const handleTenureUnitSwitch = (unit: 'years' | 'months') => {
    if (unit === tenureUnit) return;
    const current = Number(tenureValue) || 1;
    if (unit === 'months') {
      setTenureValue(String(Math.round(current * 12)));
    } else {
      setTenureValue(String(Math.max(1, Math.round((current / 12) * 10) / 10)));
    }
    setTenureUnit(unit);
  };

  const handleSaveReminder = () => {
    if (principal <= 0) return;
    onAddReminder({
      id: generateId('rem'),
      title: `Loan EMI (${formatINR(principal)})`,
      type: 'EMI',
      amount: Math.round(result.monthlyEMI),
      dueDate: offsetDateISO(30),
      frequency: 'monthly',
      completed: false,
      note: `${rate}% p.a. for ${safeMonths} months`,
    });
  };

  const visibleMonthly = showFullTable ? result.schedule : result.schedule.slice(0, 12);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs Card */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label htmlFor="emi-amount" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Loan Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  id="emi-amount"
                  type="number"
                  min="1000"
                  max="100000000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="w-36 h-10 pl-7 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-right text-sm font-bold text-[#0B3B8C] dark:text-blue-300 tabular-nums outline-none focus:border-[#1D63DC]"
                />
              </div>
            </div>
            <input
              type="range"
              min="10000"
              max="10000000"
              step="10000"
              value={Math.min(10000000, Math.max(10000, principal))}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="w-full mm-slider"
              aria-label="Loan amount slider"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>₹10k</span>
              <span>₹50L</span>
              <span>₹1Cr</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label htmlFor="emi-rate" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Annual Interest Rate
              </label>
              <div className="relative">
                <input
                  id="emi-rate"
                  type="number"
                  min="0"
                  max="40"
                  step="0.1"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(e.target.value)}
                  className="w-28 h-10 pl-3 pr-7 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-right text-sm font-bold text-[#0B3B8C] dark:text-blue-300 tabular-nums outline-none focus:border-[#1D63DC]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  %
                </span>
              </div>
            </div>
            <input
              type="range"
              min="1"
              max="24"
              step="0.1"
              value={Math.min(24, Math.max(1, rate))}
              onChange={(e) => setAnnualRate(e.target.value)}
              className="w-full mm-slider"
              aria-label="Annual interest rate slider"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>1%</span>
              <span>12%</span>
              <span>24%</span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="emi-tenure" className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Loan Tenure
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="emi-tenure"
                  type="number"
                  min="1"
                  max={tenureUnit === 'years' ? 40 : 480}
                  step={tenureUnit === 'years' ? 0.5 : 1}
                  value={tenureValue}
                  onChange={(e) => setTenureValue(e.target.value)}
                  className="w-20 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-right text-sm font-bold text-[#0B3B8C] dark:text-blue-300 tabular-nums outline-none focus:border-[#1D63DC]"
                />
                <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => handleTenureUnitSwitch('years')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      tenureUnit === 'years'
                        ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Yrs
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTenureUnitSwitch('months')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      tenureUnit === 'months'
                        ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Mos
                  </button>
                </div>
              </div>
            </div>
            <input
              type="range"
              min={tenureUnit === 'years' ? 1 : 6}
              max={tenureUnit === 'years' ? 30 : 360}
              step={1}
              value={
                tenureUnit === 'years'
                  ? Math.min(30, Math.max(1, Number(tenureValue) || 1))
                  : Math.min(360, Math.max(6, Number(tenureValue) || 6))
              }
              onChange={(e) => setTenureValue(e.target.value)}
              className="w-full mm-slider"
              aria-label="Loan tenure slider"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>{tenureUnit === 'years' ? '1 yr' : '6 mos'}</span>
              <span>{tenureUnit === 'years' ? '15 yrs' : '180 mos'}</span>
              <span>{tenureUnit === 'years' ? '30 yrs' : '360 mos'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveReminder}
            disabled={principal <= 0}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-[#0B3B8C] dark:text-blue-300 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <BellPlus className="w-4 h-4" />
            <span>Save Monthly EMI Reminder</span>
          </button>
        </section>

        {/* Results Card */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
          <div className="rounded-2xl bg-[#0B3B8C] dark:bg-[#0F2A61] text-white p-5">
            <p className="text-xs font-medium text-blue-200">Monthly EMI</p>
            <p className="mt-1 text-3xl sm:text-4xl font-extrabold tabular-nums">
              {formatINR(result.monthlyEMI)}
            </p>
            <p className="mt-1 text-xs text-blue-200 tabular-nums">
              for {safeMonths} {safeMonths === 1 ? 'month' : 'months'} at {rate}% p.a.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Principal</p>
              <p className="mt-0.5 text-sm sm:text-base font-bold text-slate-900 dark:text-white tabular-nums">
                {formatINR(result.principal)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Interest</p>
              <p className="mt-0.5 text-sm sm:text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {formatINR(result.totalInterest)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Payment</p>
              <p className="mt-0.5 text-sm sm:text-base font-bold text-slate-900 dark:text-white tabular-nums">
                {formatINR(result.totalPayment)}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <DonutChart
              size={168}
              strokeWidth={24}
              centerLabel="Total Payable"
              centerValue={formatINR(result.totalPayment)}
              slices={[
                { label: 'Principal Amount', value: result.principal, color: '#0B3B8C' },
                { label: 'Total Interest', value: result.totalInterest, color: '#D97706' },
              ]}
            />
          </div>
        </section>
      </div>

      {/* Repayment Schedule Table */}
      <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1D63DC] dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Repayment Schedule
            </h3>
          </div>
          <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setScheduleMode('yearly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                scheduleMode === 'yearly'
                  ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Yearly
            </button>
            <button
              type="button"
              onClick={() => setScheduleMode('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                scheduleMode === 'monthly'
                  ? 'bg-white dark:bg-[#0B1220] text-[#0B3B8C] dark:text-blue-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3 px-4">{scheduleMode === 'yearly' ? 'Year' : 'Month'}</th>
                <th className="py-3 px-4 text-right">Principal</th>
                <th className="py-3 px-4 text-right">Interest</th>
                <th className="py-3 px-4 text-right">Total Paid</th>
                <th className="py-3 px-4 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm tabular-nums">
              {scheduleMode === 'yearly'
                ? result.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        Year {row.year}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatINR(row.principal)}
                      </td>
                      <td className="py-3 px-4 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap">
                        {formatINR(row.interest)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {formatINR(row.totalPayment)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatINR(row.closingBalance)}
                      </td>
                    </tr>
                  ))
                : visibleMonthly.map((row) => (
                    <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        Month {row.month}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatINR(row.principal)}
                      </td>
                      <td className="py-3 px-4 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap">
                        {formatINR(row.interest)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {formatINR(row.emi)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatINR(row.closingBalance)}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {scheduleMode === 'monthly' && result.schedule.length > 12 && (
          <button
            type="button"
            onClick={() => setShowFullTable((v) => !v)}
            className="w-full py-3.5 text-sm font-semibold text-[#1D63DC] dark:text-blue-400 border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-center gap-1.5 transition-colors"
          >
            {showFullTable ? (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>Show first 12 months</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>Show all {result.schedule.length} months</span>
              </>
            )}
          </button>
        )}
      </section>
    </div>
  );
};
