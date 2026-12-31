import React, { useMemo, useState } from 'react';
import {
  calculateCompoundInterest,
  calculateFD,
  calculateRD,
  calculateSimpleInterest,
} from '../../utils/calculations';
import { formatINR } from '../../utils/format';
import { DonutChart } from '../../components/DonutChart';

type CalcType = 'simple' | 'compound' | 'fd' | 'rd';

export const BankCalculators: React.FC = () => {
  const [calcType, setCalcType] = useState<CalcType>('fd');

  // Shared inputs
  const [amount, setAmount] = useState('50000');
  const [rate, setRate] = useState('7.1');
  const [tenure, setTenure] = useState('3');
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');
  const [compounding, setCompounding] = useState<number>(4); // quarterly default for Indian banks

  const numericAmount = Math.max(0, Number(amount) || 0);
  const numericRate = Math.max(0, Math.min(50, Number(rate) || 0));
  const numericTenure = Math.max(1, Number(tenure) || 1);
  const tenureYears = tenureUnit === 'years' ? numericTenure : numericTenure / 12;
  const tenureMonths = tenureUnit === 'years' ? Math.round(numericTenure * 12) : Math.round(numericTenure);

  const output = useMemo(() => {
    if (calcType === 'simple') {
      const r = calculateSimpleInterest(numericAmount, numericRate, tenureYears);
      return {
        investedLabel: 'Principal Amount',
        invested: r.principal,
        interest: r.interest,
        maturity: r.maturity,
        subtitle: `Simple interest over ${tenureYears.toFixed(1).replace(/\.0$/, '')} yrs at ${numericRate}% p.a.`,
      };
    }
    if (calcType === 'compound') {
      const r = calculateCompoundInterest(numericAmount, numericRate, tenureYears, compounding);
      return {
        investedLabel: 'Principal Amount',
        invested: r.principal,
        interest: r.interest,
        maturity: r.maturity,
        subtitle: `Compounded ${compounding === 1 ? 'yearly' : compounding === 2 ? 'half-yearly' : compounding === 4 ? 'quarterly' : 'monthly'} at ${numericRate}% p.a.`,
        breakdown: r.yearlyBreakdown,
      };
    }
    if (calcType === 'fd') {
      const r = calculateFD(numericAmount, numericRate, tenureMonths, compounding);
      return {
        investedLabel: 'FD Deposit',
        invested: r.principal,
        interest: r.interest,
        maturity: r.maturity,
        subtitle: `${tenureMonths} months · ${compounding === 4 ? 'Quarterly' : compounding === 1 ? 'Yearly' : compounding === 2 ? 'Half-yearly' : 'Monthly'} compounding`,
        breakdown: r.yearlyBreakdown,
      };
    }
    const r = calculateRD(numericAmount, numericRate, tenureMonths);
    return {
      investedLabel: 'Total Deposited',
      invested: r.totalDeposited,
      interest: r.interest,
      maturity: r.maturity,
      subtitle: `${formatINR(numericAmount)}/month for ${tenureMonths} months · Quarterly compounding`,
    };
  }, [calcType, numericAmount, numericRate, tenureYears, tenureMonths, compounding]);

  const handleSelectCalc = (next: CalcType) => {
    setCalcType(next);
    if (next === 'rd') {
      setAmount('5000');
      setTenure('24');
      setTenureUnit('months');
      setRate('7.0');
    } else if (next === 'fd') {
      setAmount('100000');
      setTenure('3');
      setTenureUnit('years');
      setRate('7.1');
      setCompounding(4);
    } else {
      setAmount('50000');
      setTenure('5');
      setTenureUnit('years');
      setRate('8.0');
    }
  };

  return (
    <div className="space-y-5">
      {/* Calculator Switcher */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'simple', label: 'Simple Interest' },
            { id: 'compound', label: 'Compound' },
            { id: 'fd', label: 'FD Maturity' },
            { id: 'rd', label: 'RD Maturity' },
          ] as Array<{ id: CalcType; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleSelectCalc(tab.id)}
            className={`flex-1 min-w-fit min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              calcType === tab.id
                ? 'bg-[#0B3B8C] dark:bg-[#1D63DC] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div>
            <label
              htmlFor="bc-amount"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {calcType === 'rd' ? 'Monthly Deposit (INR)' : calcType === 'fd' ? 'Deposit Amount (INR)' : 'Principal Amount (INR)'}
            </label>
            <input
              id="bc-amount"
              type="number"
              min="100"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-lg font-bold text-slate-900 dark:text-white tabular-nums outline-none focus:border-[#1D63DC]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="bc-rate"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Annual Rate (%)
              </label>
              <input
                id="bc-rate"
                type="number"
                min="0"
                max="40"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base font-bold text-slate-900 dark:text-white tabular-nums outline-none focus:border-[#1D63DC]"
              />
            </div>

            <div>
              <label
                htmlFor="bc-tenure"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Time Period
              </label>
              <div className="flex gap-2">
                <input
                  id="bc-tenure"
                  type="number"
                  min="1"
                  max={tenureUnit === 'years' ? 40 : 480}
                  value={tenure}
                  onChange={(e) => setTenure(e.target.value)}
                  className="w-full h-12 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base font-bold text-slate-900 dark:text-white tabular-nums outline-none focus:border-[#1D63DC]"
                />
                <select
                  value={tenureUnit}
                  onChange={(e) => setTenureUnit(e.target.value as 'years' | 'months')}
                  aria-label="Time period unit"
                  className="h-12 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none"
                >
                  <option value="years">Yrs</option>
                  <option value="months">Mos</option>
                </select>
              </div>
            </div>
          </div>

          {(calcType === 'compound' || calcType === 'fd') && (
            <div>
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Compounding Frequency
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Yearly', n: 1 },
                  { label: 'Half-Yearly', n: 2 },
                  { label: 'Quarterly', n: 4 },
                  { label: 'Monthly', n: 12 },
                ].map((opt) => (
                  <button
                    key={opt.n}
                    type="button"
                    onClick={() => setCompounding(opt.n)}
                    className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold border transition-colors ${
                      compounding === opt.n
                        ? 'bg-blue-50 dark:bg-blue-950/70 border-[#1D63DC] text-[#0B3B8C] dark:text-blue-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {calcType === 'fd'
              ? 'Most Indian banks compound Fixed Deposits quarterly. Calculations show pre-tax maturity value.'
              : calcType === 'rd'
              ? 'Indian bank Recurring Deposits compound interest quarterly on every monthly installment.'
              : calcType === 'compound'
              ? 'Interest is added back to the principal each compounding cycle.'
              : 'Simple interest is calculated only on the original principal amount.'}
          </p>
        </section>

        {/* Output */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
          <div className="rounded-2xl bg-[#0B3B8C] dark:bg-[#0F2A61] text-white p-5">
            <p className="text-xs font-medium text-blue-200">Estimated Maturity Value</p>
            <p className="mt-1 text-3xl sm:text-4xl font-extrabold tabular-nums">
              {formatINR(output.maturity)}
            </p>
            <p className="mt-1 text-xs text-blue-200">{output.subtitle}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{output.investedLabel}</p>
              <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {formatINR(output.invested)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Interest Earned</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{formatINR(output.interest)}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <DonutChart
              size={168}
              strokeWidth={24}
              centerLabel="Maturity"
              centerValue={formatINR(output.maturity)}
              slices={[
                { label: output.investedLabel, value: output.invested, color: '#0B3B8C' },
                { label: 'Interest Earned', value: output.interest, color: '#059669' },
              ]}
            />
          </div>
        </section>
      </div>

      {/* Yearly Growth Breakdown for Compound & FD */}
      {output.breakdown && output.breakdown.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Year-by-Year Growth
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/50 text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-3 px-4">Year</th>
                  <th className="py-3 px-4 text-right">Interest Earned</th>
                  <th className="py-3 px-4 text-right">Total Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm tabular-nums">
                {output.breakdown.map((row) => (
                  <tr key={row.year}>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      Year {row.year}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400">
                      +{formatINR(row.interestEarned)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                      {formatINR(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
