export type DebtType = 'credit_card' | 'installment' | 'microloan' | 'personal_loan';

export type PayoffStrategy = 'snowball' | 'avalanche';

export type ExpenseCategoryId =
  | 'utilities'
  | 'subscriptions'
  | 'telecom'
  | 'coffee'
  | 'transport'
  | 'household';

export interface DebtItem {
  id: string;
  type: DebtType;
  name: string;
  balance: number; // Current remaining balance in UAH
  initialBalance: number; // Starting balance for progress tracking
  monthlyPayment: number; // Planned monthly payoff (for credit card: principal payoff; for others: fixed/desired payment)
  mandatoryPayment?: number; // For credit cards: mandatory monthly interest/minimum payment (doesn't reduce principal)
  isCustomMandatoryPayment?: boolean; // True when user manually overrides the auto-calculated mandatory payment
  billingDay?: number; // Day of month (1-31)
  monthlyInterestRate?: number; // Monthly % rate (used for auto-calculating mandatory payment & Avalanche sorting)
  targetDate?: string; // Optional target payoff date (YYYY-MM) for personal loans
  isClosed: boolean;
  closedAt?: string;
  createdAt: string;
}

export interface ExpenseItem {
  id: string;
  category: ExpenseCategoryId;
  name: string;
  amount: number; // Monthly amount in UAH
}

export type Language = 'uk' | 'en';

export interface TrackerState {
  debts: DebtItem[];
  expenses: ExpenseItem[];
  strategy: PayoffStrategy;
  extraMonthlyBudget: number;
  isDemoData: boolean;
  lang: Language;
}

export interface SimulatedDebtResult {
  debt: DebtItem;
  priorityRank: number;
  recommendedMonthlyPayment: number; // Planned payoff + extra (for #1)
  mandatoryPayment: number; // Ongoing mandatory/interest fee for credit card (0 for other types)
  totalMonthlyOutflow: number; // recommendedMonthlyPayment + mandatoryPayment
  monthlyInterestAmount: number;
  monthsToPayoff: number;
  payoffDateLabel: string; // e.g., "Липень" or "Липень 2027"
  payoffMonthName: string; // e.g., "Липень"
  progressPercent: number; // 0-100 paid so far
  willNeverPayOff: boolean;
}

export interface PayoffSimulationSummary {
  orderedDebts: SimulatedDebtResult[];
  priorityDebt: SimulatedDebtResult | null;
  totalDebtBalance: number;
  totalInitialDebtBalance: number;
  totalMinimumDebtPayments: number;
  totalDebtMonthlyWithExtra: number;
  totalMandatoryExpenses: number;
  totalMonthlyMinimum: number;
  overallMonthsToDebtFree: number;
  overallDebtFreeDateLabel: string;
  totalEstimatedInterest: number;
}
