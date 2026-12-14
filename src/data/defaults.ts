import { DebtItem, DebtType, ExpenseCategoryId, ExpenseItem, TrackerState } from '../types';

export interface DebtTemplateMeta {
  type: DebtType;
  label: string;
  shortLabel: string;
  emoji: string;
  badgeClass: string;
  borderGlowClass: string;
  dotColor: string;
  paymentLabel: string;
  balanceLabel: string;
  defaultRate: number;
  description: string;
}

export const DEBT_TEMPLATES: Record<DebtType, DebtTemplateMeta> = {
  credit_card: {
    type: 'credit_card',
    label: 'Кредитка',
    shortLabel: 'Кредитка',
    emoji: '💳',
    badgeClass: 'bg-rose-500 text-white',
    borderGlowClass: 'border-rose-500/40 shadow-[0_0_24px_-10px_rgba(244,63,94,0.35)]',
    dotColor: '#F43F5E',
    paymentLabel: 'Планова сума для закриття (₴/міс)',
    balanceLabel: 'Поточний борг (₴)',
    defaultRate: 3.1,
    description: 'Обов’язковий платіж утримує картку без штрафів, а планова сума реально зменшує борг',
  },
  installment: {
    type: 'installment',
    label: 'Оплата частинами',
    shortLabel: 'Оплата частинами',
    emoji: '📱',
    badgeClass: 'bg-amber-400 text-slate-950',
    borderGlowClass: 'border-amber-400/40 shadow-[0_0_24px_-10px_rgba(251,191,36,0.3)]',
    dotColor: '#FBBF24',
    paymentLabel: 'Фіксований платіж (₴/міс)',
    balanceLabel: 'Залишок до виплати (₴)',
    defaultRate: 0,
    description: 'Автоматично порахує кількість місяців',
  },
  microloan: {
    type: 'microloan',
    label: 'Мікрокредит',
    shortLabel: 'Мікрокредит',
    emoji: '⚡',
    badgeClass: 'bg-purple-600 text-white',
    borderGlowClass: 'border-purple-500/40 shadow-[0_0_24px_-10px_rgba(168,85,247,0.35)]',
    dotColor: '#A855F7',
    paymentLabel: 'Фіксований платіж (₴/міс)',
    balanceLabel: 'Загальна сума боргу (₴)',
    defaultRate: 8,
    description: 'Високе щомісячне навантаження — варто гасити швидко',
  },
  personal_loan: {
    type: 'personal_loan',
    label: 'Особиста позика',
    shortLabel: 'Позика',
    emoji: '🤝',
    badgeClass: 'bg-blue-600 text-white',
    borderGlowClass: 'border-blue-500/40 shadow-[0_0_24px_-10px_rgba(59,130,246,0.35)]',
    dotColor: '#3B82F6',
    paymentLabel: 'Бажаний платіж (₴/міс)',
    balanceLabel: 'Сума позики (₴)',
    defaultRate: 0,
    description: 'Борг друзям, родичам або безвідсоткова позика',
  },
};

export interface ExpensePresetMeta {
  category: ExpenseCategoryId;
  label: string;
  defaultAmount: number;
  iconBgClass: string;
  iconColorClass: string;
}

export const EXPENSE_PRESETS: Record<ExpenseCategoryId, ExpensePresetMeta> = {
  utilities: {
    category: 'utilities',
    label: 'Комуналка',
    defaultAmount: 2100,
    iconBgClass: 'bg-rose-500/15 border border-rose-500/25',
    iconColorClass: 'text-rose-400',
  },
  subscriptions: {
    category: 'subscriptions',
    label: 'Підписки',
    defaultAmount: 420,
    iconBgClass: 'bg-purple-500/15 border border-purple-500/25',
    iconColorClass: 'text-purple-400',
  },
  telecom: {
    category: 'telecom',
    label: "Зв'язок & Інтернет",
    defaultAmount: 350,
    iconBgClass: 'bg-sky-500/15 border border-sky-500/25',
    iconColorClass: 'text-sky-400',
  },
  coffee: {
    category: 'coffee',
    label: 'Дрібниці & Кава',
    defaultAmount: 1200,
    iconBgClass: 'bg-amber-500/15 border border-amber-500/25',
    iconColorClass: 'text-amber-400',
  },
  transport: {
    category: 'transport',
    label: 'Транспорт',
    defaultAmount: 900,
    iconBgClass: 'bg-emerald-500/15 border border-emerald-500/25',
    iconColorClass: 'text-emerald-400',
  },
  household: {
    category: 'household',
    label: 'Побут / Інше',
    defaultAmount: 1500,
    iconBgClass: 'bg-slate-500/15 border border-slate-500/25',
    iconColorClass: 'text-slate-300',
  },
};

export const DEMO_DEBTS: DebtItem[] = [
  {
    id: 'demo-monobank',
    type: 'credit_card',
    name: 'Monobank',
    balance: 24000,
    initialBalance: 32000,
    monthlyPayment: 2700,
    mandatoryPayment: 744,
    isCustomMandatoryPayment: false,
    billingDay: 25,
    monthlyInterestRate: 3.1,
    isClosed: false,
    createdAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 'demo-iphone',
    type: 'installment',
    name: 'iPhone 15',
    balance: 6800,
    initialBalance: 13600,
    monthlyPayment: 1700,
    billingDay: 12,
    monthlyInterestRate: 0,
    isClosed: false,
    createdAt: '2026-08-12T10:00:00.000Z',
  },
  {
    id: 'demo-micro',
    type: 'microloan',
    name: 'ШвидкоГроші',
    balance: 8500,
    initialBalance: 10000,
    monthlyPayment: 2200,
    billingDay: 18,
    monthlyInterestRate: 6.5,
    isClosed: false,
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'demo-friend',
    type: 'personal_loan',
    name: 'Куму (без %)',
    balance: 5000,
    initialBalance: 7000,
    monthlyPayment: 1000,
    billingDay: 5,
    monthlyInterestRate: 0,
    isClosed: false,
    createdAt: '2026-09-05T10:00:00.000Z',
  },
];

export const DEMO_EXPENSES: ExpenseItem[] = [
  {
    id: 'exp-utilities',
    category: 'utilities',
    name: 'Комуналка',
    amount: 2100,
  },
  {
    id: 'exp-subscriptions',
    category: 'subscriptions',
    name: 'Підписки',
    amount: 420,
  },
  {
    id: 'exp-telecom',
    category: 'telecom',
    name: "Зв'язок & Інтернет",
    amount: 350,
  },
  {
    id: 'exp-coffee',
    category: 'coffee',
    name: 'Дрібниці & Кава',
    amount: 1200,
  },
];

export const INITIAL_DEMO_STATE: TrackerState = {
  debts: DEMO_DEBTS,
  expenses: DEMO_EXPENSES,
  strategy: 'avalanche',
  extraMonthlyBudget: 0,
  isDemoData: true,
  lang: 'uk',
};

export const EMPTY_STATE: TrackerState = {
  debts: [],
  expenses: [],
  strategy: 'avalanche',
  extraMonthlyBudget: 0,
  isDemoData: false,
  lang: 'uk',
};
