import { TRANSLATIONS } from '../i18n';
import {
  DebtItem,
  ExpenseItem,
  Language,
  PayoffSimulationSummary,
  PayoffStrategy,
  SimulatedDebtResult,
} from '../types';

export function roundCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100) / 100;
}

export function parseDecimal(raw: string): number {
  const normalized = raw.replace(',', '.').trim();
  const num = Number(normalized);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return roundCents(num);
}

/**
 * Start-screen formatter: displays whole hryvnias rounded UP (e.g. 100.01 -> 101 ₴).
 * Uses roundCents first to avoid floating-point artifacts (e.g. 100.0000000001 -> 100 ₴).
 */
export function formatUAH(amount: number): string {
  const ceiled = Math.ceil(roundCents(amount));
  const formatted = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 0,
  })
    .format(ceiled)
    .replace(/\u00A0/g, ' ');
  return `${formatted} ₴`;
}

/**
 * Detail/modal formatter: preserves kopecks (2 decimal places) when present.
 */
export function formatUAHExact(amount: number): string {
  const exact = roundCents(amount);
  const hasDecimals = Math.round(exact * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })
    .format(exact)
    .replace(/\u00A0/g, ' ');
  return `${formatted} ₴`;
}

export function getLocalizedDebtName(debt: Pick<DebtItem, 'id' | 'name'>, lang: Language): string {
  if (lang === 'en') {
    if (debt.id === 'demo-friend' && debt.name === 'Куму (без %)') return 'Friend (0%)';
    if (debt.id === 'demo-micro' && debt.name === 'ШвидкоГроші') return 'QuickLoan';
  }
  return debt.name;
}

export function pluralizeMonths(months: number, lang: Language = 'uk'): string {
  if (lang === 'en') {
    return Math.abs(months) === 1 ? 'month' : 'months';
  }
  const n = Math.abs(months) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return 'місяців';
  if (n1 > 1 && n1 < 5) return 'місяці';
  if (n1 === 1) return 'місяць';
  return 'місяців';
}

export function getFutureMonthInfo(
  monthsFromNow: number,
  lang: Language = 'uk',
  baseDate: Date = new Date()
): {
  monthName: string;
  year: number;
  fullLabel: string;
} {
  const safeMonths = Math.max(0, Math.round(monthsFromNow));
  const target = new Date(baseDate.getFullYear(), baseDate.getMonth() + safeMonths, 1);
  const monthName = TRANSLATIONS[lang].months[target.getMonth()];
  const year = target.getFullYear();
  const isDifferentYear = year !== baseDate.getFullYear();
  return {
    monthName,
    year,
    fullLabel: isDifferentYear ? `${monthName} ${year}` : monthName,
  };
}

/**
 * Calculates the auto mandatory payment for a credit card based on balance and monthly rate (to 2 decimals).
 */
export function calculateAutoMandatoryPayment(balance: number, monthlyRate: number = 0): number {
  return roundCents((Math.max(0, balance) * Math.max(0, monthlyRate)) / 100);
}

/**
 * Returns the effective current mandatory payment for a credit card (user override has priority).
 * For non-credit-card debts, returns 0 because their payment directly goes toward payoff.
 */
export function getEffectiveMandatoryPayment(debt: DebtItem): number {
  if (debt.type !== 'credit_card') return 0;
  if (debt.isCustomMandatoryPayment && debt.mandatoryPayment !== undefined) {
    return roundCents(Math.max(0, debt.mandatoryPayment));
  }
  return calculateAutoMandatoryPayment(debt.balance, debt.monthlyInterestRate ?? 0);
}

/**
 * Returns monthly fee/interest burden used for Avalanche prioritization.
 */
export function getMonthlyInterestFee(debt: DebtItem): number {
  if (debt.type === 'credit_card') {
    const mandatory = getEffectiveMandatoryPayment(debt);
    const rateFee = calculateAutoMandatoryPayment(debt.balance, debt.monthlyInterestRate ?? 0);
    return Math.max(mandatory, rateFee);
  }
  const rate = Math.max(0, debt.monthlyInterestRate ?? 0);
  return roundCents((debt.balance * rate) / 100);
}

export function sortDebtsByStrategy(debts: DebtItem[], strategy: PayoffStrategy): DebtItem[] {
  const active = debts.filter((d) => !d.isClosed && d.balance > 0);
  return [...active].sort((a, b) => {
    if (strategy === 'snowball') {
      if (a.balance !== b.balance) return a.balance - b.balance;
      return b.monthlyPayment - a.monthlyPayment;
    } else {
      const feeA = getMonthlyInterestFee(a);
      const feeB = getMonthlyInterestFee(b);
      if (feeB !== feeA) return feeB - feeA;

      const rateA = a.monthlyInterestRate ?? 0;
      const rateB = b.monthlyInterestRate ?? 0;
      if (rateB !== rateA) return rateB - rateA;

      if (b.monthlyPayment !== a.monthlyPayment) return b.monthlyPayment - a.monthlyPayment;
      return b.balance - a.balance;
    }
  });
}

export function simulatePayoffPlan(
  debts: DebtItem[],
  expenses: ExpenseItem[],
  strategy: PayoffStrategy,
  extraMonthlyBudget: number,
  lang: Language = 'uk',
  now: Date = new Date()
): PayoffSimulationSummary {
  const t = TRANSLATIONS[lang];
  const totalMandatoryExpenses = roundCents(
    expenses.reduce((sum, e) => sum + Math.max(0, e.amount), 0)
  );
  const activeDebts = sortDebtsByStrategy(debts, strategy);
  const extra = roundCents(Math.max(0, extraMonthlyBudget));

  if (activeDebts.length === 0) {
    return {
      orderedDebts: [],
      priorityDebt: null,
      totalDebtBalance: 0,
      totalInitialDebtBalance: roundCents(
        debts.reduce((s, d) => s + Math.max(d.initialBalance, d.balance), 0)
      ),
      totalMinimumDebtPayments: 0,
      totalDebtMonthlyWithExtra: extra,
      totalMandatoryExpenses,
      totalMonthlyMinimum: roundCents(totalMandatoryExpenses + extra),
      overallMonthsToDebtFree: 0,
      overallDebtFreeDateLabel: t.alreadyDebtFree,
      totalEstimatedInterest: 0,
    };
  }

  const totalDebtBalance = roundCents(activeDebts.reduce((s, d) => s + d.balance, 0));
  const totalInitialDebtBalance = roundCents(
    activeDebts.reduce((s, d) => s + Math.max(d.initialBalance || d.balance, d.balance), 0)
  );

  const totalPlannedDebtPayments = roundCents(
    activeDebts.reduce((s, d) => s + Math.max(0, d.monthlyPayment), 0)
  );
  const totalCurrentCardMandatory = roundCents(
    activeDebts.reduce((s, d) => s + getEffectiveMandatoryPayment(d), 0)
  );
  const totalMinimumDebtPayments = roundCents(
    totalPlannedDebtPayments + totalCurrentCardMandatory
  );

  const principalCascadePool = roundCents(totalPlannedDebtPayments + extra);

  const MAX_MONTHS = 240;
  const simBalances = new Map<string, number>();
  const paidOffMonth = new Map<string, number>();
  const neverPaidFlags = new Map<string, boolean>();
  let totalInterestAccrued = 0;

  for (const d of activeDebts) {
    simBalances.set(d.id, d.balance);
  }

  for (let month = 1; month <= MAX_MONTHS; month++) {
    const remaining = activeDebts.filter((d) => (simBalances.get(d.id) ?? 0) > 0.009);
    if (remaining.length === 0) break;

    for (const d of remaining) {
      const bal = simBalances.get(d.id) ?? 0;
      if (bal <= 0) continue;

      if (d.type === 'credit_card') {
        const initialMand = getEffectiveMandatoryPayment(d);
        const ratio = d.balance > 0 ? bal / d.balance : 0;
        const scaledMand = initialMand * ratio;
        totalInterestAccrued += scaledMand;
      } else {
        const rate = Math.max(0, d.monthlyInterestRate ?? 0);
        if (rate > 0) {
          const interest = (bal * rate) / 100;
          totalInterestAccrued += interest;
          simBalances.set(d.id, bal + interest);
        }
      }
    }

    let availablePool = principalCascadePool;
    for (const d of remaining) {
      const bal = simBalances.get(d.id) ?? 0;
      if (bal <= 0) continue;
      const plannedPay = Math.min(bal, Math.max(0, d.monthlyPayment), availablePool);
      simBalances.set(d.id, bal - plannedPay);
      availablePool -= plannedPay;
      if (bal - plannedPay <= 0.009 && !paidOffMonth.has(d.id)) {
        simBalances.set(d.id, 0);
        paidOffMonth.set(d.id, month);
      }
    }

    if (availablePool > 0.009) {
      const currentRemaining = activeDebts
        .filter((d) => (simBalances.get(d.id) ?? 0) > 0.009)
        .map((d) => ({ ...d, balance: simBalances.get(d.id) ?? 0 }));

      const prioritized = sortDebtsByStrategy(currentRemaining, strategy);
      for (const target of prioritized) {
        if (availablePool <= 0.009) break;
        const bal = simBalances.get(target.id) ?? 0;
        if (bal <= 0) continue;
        const extraPay = Math.min(bal, availablePool);
        simBalances.set(target.id, bal - extraPay);
        availablePool -= extraPay;
        if (bal - extraPay <= 0.009 && !paidOffMonth.has(target.id)) {
          simBalances.set(target.id, 0);
          paidOffMonth.set(target.id, month);
        }
      }
    }
  }

  for (const d of activeDebts) {
    if (!paidOffMonth.has(d.id)) {
      neverPaidFlags.set(d.id, true);
      paidOffMonth.set(d.id, MAX_MONTHS);
    }
  }

  const orderedDebts: SimulatedDebtResult[] = activeDebts.map((debt, index) => {
    const months = paidOffMonth.get(debt.id) ?? MAX_MONTHS;
    const future = getFutureMonthInfo(months, lang, now);
    const baseInitial = Math.max(debt.initialBalance || debt.balance, debt.balance, 0.01);
    const paidRatio = Math.max(
      0,
      Math.min(100, Math.round(((baseInitial - debt.balance) / baseInitial) * 100))
    );

    const recommendedMonthlyPayment = roundCents(
      index === 0 ? debt.monthlyPayment + extra : debt.monthlyPayment
    );
    const mandatoryPayment = getEffectiveMandatoryPayment(debt);

    return {
      debt,
      priorityRank: index + 1,
      recommendedMonthlyPayment,
      mandatoryPayment,
      totalMonthlyOutflow: roundCents(recommendedMonthlyPayment + mandatoryPayment),
      monthlyInterestAmount: getMonthlyInterestFee(debt),
      monthsToPayoff: months,
      payoffDateLabel: future.fullLabel,
      payoffMonthName: future.monthName,
      progressPercent: paidRatio,
      willNeverPayOff: neverPaidFlags.get(debt.id) ?? false,
    };
  });

  const overallMonthsToDebtFree = orderedDebts.reduce(
    (max, item) => Math.max(max, item.monthsToPayoff),
    0
  );
  const overallFuture = getFutureMonthInfo(overallMonthsToDebtFree, lang, now);
  const totalDebtMonthlyWithExtra = roundCents(totalMinimumDebtPayments + extra);

  return {
    orderedDebts,
    priorityDebt: orderedDebts[0] ?? null,
    totalDebtBalance,
    totalInitialDebtBalance,
    totalMinimumDebtPayments,
    totalDebtMonthlyWithExtra,
    totalMandatoryExpenses,
    totalMonthlyMinimum: roundCents(totalDebtMonthlyWithExtra + totalMandatoryExpenses),
    overallMonthsToDebtFree,
    overallDebtFreeDateLabel:
      overallMonthsToDebtFree >= MAX_MONTHS ? t.over20Years : overallFuture.fullLabel,
    totalEstimatedInterest: roundCents(totalInterestAccrued),
  };
}
