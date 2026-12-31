import { BankAccount, BillSplit } from '../types';

export interface AmortizationRow {
  month: number;
  openingBalance: number;
  emi: number;
  principal: number;
  interest: number;
  closingBalance: number;
}

export interface YearlyAmortizationRow {
  year: number;
  openingBalance: number;
  principal: number;
  interest: number;
  totalPayment: number;
  closingBalance: number;
}

export interface EMIResult {
  monthlyEMI: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  months: number;
  schedule: AmortizationRow[];
  yearlySchedule: YearlyAmortizationRow[];
}

export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): EMIResult {
  const P = Math.max(0, Number(principal) || 0);
  const n = Math.max(1, Math.round(Number(tenureMonths) || 1));
  const annualRate = Math.max(0, Number(annualRatePercent) || 0);
  const r = annualRate / 12 / 100;

  let monthlyEMI = 0;
  if (r === 0) {
    monthlyEMI = P / n;
  } else {
    const factor = Math.pow(1 + r, n);
    monthlyEMI = (P * r * factor) / (factor - 1);
  }

  const schedule: AmortizationRow[] = [];
  let balance = P;
  let totalInterest = 0;
  let totalPayment = 0;

  for (let m = 1; m <= n; m++) {
    const openingBalance = balance;
    const interest = r === 0 ? 0 : openingBalance * r;
    let principalPart = monthlyEMI - interest;
    let payment = monthlyEMI;

    if (m === n || principalPart > openingBalance) {
      principalPart = openingBalance;
      payment = principalPart + interest;
      balance = 0;
    } else {
      balance = openingBalance - principalPart;
    }

    totalInterest += interest;
    totalPayment += payment;

    schedule.push({
      month: m,
      openingBalance,
      emi: payment,
      principal: principalPart,
      interest,
      closingBalance: Math.max(0, balance),
    });
  }

  const yearlySchedule: YearlyAmortizationRow[] = [];
  for (let i = 0; i < schedule.length; i += 12) {
    const chunk = schedule.slice(i, i + 12);
    yearlySchedule.push({
      year: Math.floor(i / 12) + 1,
      openingBalance: chunk[0].openingBalance,
      principal: chunk.reduce((s, row) => s + row.principal, 0),
      interest: chunk.reduce((s, row) => s + row.interest, 0),
      totalPayment: chunk.reduce((s, row) => s + row.emi, 0),
      closingBalance: chunk[chunk.length - 1].closingBalance,
    });
  }

  return {
    monthlyEMI,
    totalInterest,
    totalPayment,
    principal: P,
    months: n,
    schedule,
    yearlySchedule,
  };
}

export function calculateSimpleInterest(
  principal: number,
  annualRatePercent: number,
  years: number
) {
  const P = Math.max(0, principal);
  const R = Math.max(0, annualRatePercent);
  const T = Math.max(0, years);
  const interest = (P * R * T) / 100;
  return {
    principal: P,
    interest,
    maturity: P + interest,
  };
}

export function calculateCompoundInterest(
  principal: number,
  annualRatePercent: number,
  years: number,
  compoundingPerYear = 4
) {
  const P = Math.max(0, principal);
  const r = Math.max(0, annualRatePercent) / 100;
  const n = Math.max(1, compoundingPerYear);
  const t = Math.max(0, years);
  const maturity = P * Math.pow(1 + r / n, n * t);
  const interest = maturity - P;

  const yearlyBreakdown: Array<{ year: number; balance: number; interestEarned: number }> = [];
  const wholeYears = Math.max(1, Math.ceil(t));
  for (let y = 1; y <= Math.min(wholeYears, 40); y++) {
    const elapsed = Math.min(y, t);
    const bal = P * Math.pow(1 + r / n, n * elapsed);
    yearlyBreakdown.push({
      year: y,
      balance: bal,
      interestEarned: bal - P,
    });
  }

  return {
    principal: P,
    interest,
    maturity,
    yearlyBreakdown,
  };
}

/**
 * Indian Bank Fixed Deposit (cumulative compounding; default quarterly n=4).
 */
export function calculateFD(
  deposit: number,
  annualRatePercent: number,
  tenureMonths: number,
  compoundingPerYear = 4
) {
  const years = Math.max(0, tenureMonths) / 12;
  return calculateCompoundInterest(deposit, annualRatePercent, years, compoundingPerYear);
}

/**
 * Indian Bank Recurring Deposit (exact quarterly compounding on each monthly installment).
 * Each installment deposited at start of month k earns interest for remaining (N - k + 1) months.
 */
export function calculateRD(
  monthlyDeposit: number,
  annualRatePercent: number,
  tenureMonths: number
) {
  const P = Math.max(0, monthlyDeposit);
  const nMonths = Math.max(1, Math.round(tenureMonths));
  const r = Math.max(0, annualRatePercent) / 100;
  const totalDeposited = P * nMonths;

  let maturity = 0;
  const quarterlyRate = r / 4;
  for (let k = 1; k <= nMonths; k++) {
    const monthsInvested = nMonths - k + 1;
    const quarters = monthsInvested / 3;
    maturity += P * Math.pow(1 + quarterlyRate, quarters);
  }

  const interest = Math.max(0, maturity - totalDeposited);
  return {
    monthlyDeposit: P,
    totalDeposited,
    interest,
    maturity,
    tenureMonths: nMonths,
  };
}

export interface SettlementTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export function calculateBillSettlements(split: BillSplit): SettlementTransfer[] {
  const netBalances = split.participants.map((p) => {
    const paid = p.id === split.paidById ? split.totalAmount : 0;
    const owed = p.share;
    // If a participant other than payer has marked settled, their debt is cleared.
    if (p.settled && p.id !== split.paidById) {
      return { id: p.id, name: p.name, balance: 0, rawBalance: paid - owed };
    }
    return { id: p.id, name: p.name, balance: paid - owed, rawBalance: paid - owed };
  });

  // Rebalance payer's remaining receivable based only on unsettled participants
  const payer = netBalances.find((b) => b.id === split.paidById);
  if (payer) {
    const unsettledDebtSum = netBalances
      .filter((b) => b.id !== split.paidById && b.balance < 0)
      .reduce((s, b) => s + Math.abs(b.balance), 0);
    payer.balance = unsettledDebtSum;
  }

  const debtors = netBalances
    .filter((b) => b.balance < -0.01)
    .map((b) => ({ ...b, remaining: Math.abs(b.balance) }));
  const creditors = netBalances
    .filter((b) => b.balance > 0.01)
    .map((b) => ({ ...b, remaining: b.balance }));

  const transfers: SettlementTransfer[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(debtors[i].remaining, creditors[j].remaining);
    if (amt > 0.01) {
      transfers.push({
        fromId: debtors[i].id,
        fromName: debtors[i].name,
        toId: creditors[j].id,
        toName: creditors[j].name,
        amount: Math.round(amt * 100) / 100,
      });
    }
    debtors[i].remaining -= amt;
    creditors[j].remaining -= amt;
    if (debtors[i].remaining <= 0.01) i++;
    if (creditors[j].remaining <= 0.01) j++;
  }

  return transfers;
}

export function getBankAccountBalance(account: BankAccount): number {
  return account.entries.reduce(
    (bal, entry) => (entry.type === 'deposit' ? bal + entry.amount : bal - entry.amount),
    account.openingBalance
  );
}
