import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Send, Sparkles, Trash2 } from 'lucide-react';
import { BreakdownModal } from './components/BreakdownModal';
import { ConfirmClearModal } from './components/ConfirmClearModal';
import { DebtCardsGrid } from './components/DebtCardsGrid';
import { DebtModal } from './components/DebtModal';
import { ExpenseModal } from './components/ExpenseModal';
import { ExpensesSection } from './components/ExpensesSection';
import { HeroPriorityCard } from './components/HeroPriorityCard';
import { MonthlySummaryCard } from './components/MonthlySummaryCard';
import { ShareModal } from './components/ShareModal';
import { StrategySwitcher } from './components/StrategySwitcher';
import { EMPTY_STATE, INITIAL_DEMO_STATE } from './data/defaults';
import { TRANSLATIONS } from './i18n';
import {
  DebtItem,
  DebtType,
  ExpenseItem,
  Language,
  PayoffStrategy,
  TrackerState,
} from './types';
import { roundCents, simulatePayoffPlan } from './utils/calculations';

const STORAGE_KEY = 'priority_payoff_tracker_v1';
const APP_ICON_URL = './icon.png';

// Replace these URLs with your actual Telegram contact and Monobank jar links
const TELEGRAM_FEEDBACK_URL = 'https://t.me/keeps_finance';
const MONOBANK_JAR_URL = 'https://send.monobank.ua/jar/8WDrWKQTTy';

function loadInitialState(): TrackerState {
  if (typeof window === 'undefined') return INITIAL_DEMO_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Load sample data ONLY on the very first visit when localStorage has no saved state
    if (raw === null) return INITIAL_DEMO_STATE;
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    if (!Array.isArray(parsed.debts) || !Array.isArray(parsed.expenses)) {
      return EMPTY_STATE;
    }
    return {
      debts: parsed.debts,
      expenses: parsed.expenses,
      strategy: parsed.strategy === 'snowball' ? 'snowball' : 'avalanche',
      extraMonthlyBudget: roundCents(Math.max(0, Number(parsed.extraMonthlyBudget) || 0)),
      isDemoData: Boolean(parsed.isDemoData),
      lang: parsed.lang === 'en' ? 'en' : 'uk',
    };
  } catch {
    return EMPTY_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<TrackerState>(loadInitialState);
  const lang = state.lang;
  const t = TRANSLATIONS[lang];

  // Modals state
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null);
  const [newDebtInitialType, setNewDebtInitialType] = useState<DebtType>('credit_card');

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);

  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  // Subtle celebration toast
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);

  // Persist to localStorage & sync document language
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = state.lang;
    }
  }, [state]);

  const showToast = (message: string) => {
    setCelebrationMsg(message);
    window.setTimeout(() => {
      setCelebrationMsg((curr) => (curr === message ? null : curr));
    }, 3800);
  };

  const simulation = useMemo(
    () =>
      simulatePayoffPlan(
        state.debts,
        state.expenses,
        state.strategy,
        state.extraMonthlyBudget,
        lang
      ),
    [state.debts, state.expenses, state.strategy, state.extraMonthlyBudget, lang]
  );

  const closedDebts = useMemo(
    () => state.debts.filter((d) => d.isClosed || d.balance <= 0),
    [state.debts]
  );

  const editingDebt = useMemo(
    () => state.debts.find((d) => d.id === editingDebtId) ?? null,
    [state.debts, editingDebtId]
  );

  const editingExpense = useMemo(
    () => state.expenses.find((e) => e.id === editingExpenseId) ?? null,
    [state.expenses, editingExpenseId]
  );

  const hasAnyData =
    state.debts.length > 0 || state.expenses.length > 0 || state.extraMonthlyBudget > 0;

  // Handlers
  const handleLangChange = (nextLang: Language) => {
    setState((prev) => ({ ...prev, lang: nextLang }));
  };

  const handleStrategyChange = (strategy: PayoffStrategy) => {
    setState((prev) => ({ ...prev, strategy }));
  };

  const handleExtraBudgetChange = (amount: number) => {
    setState((prev) => ({ ...prev, extraMonthlyBudget: roundCents(Math.max(0, amount)) }));
  };

  const handleOpenAddDebt = (type: DebtType = 'credit_card') => {
    setEditingDebtId(null);
    setNewDebtInitialType(type);
    setDebtModalOpen(true);
  };

  const handleOpenEditDebt = (debtId: string) => {
    setEditingDebtId(debtId);
    setDebtModalOpen(true);
  };

  const handleSaveDebt = (
    debtData: Omit<DebtItem, 'id' | 'createdAt' | 'isClosed'> & { id?: string }
  ) => {
    setState((prev) => {
      if (debtData.id) {
        const existing = prev.debts.find((d) => d.id === debtData.id);
        const updatedItem: DebtItem = {
          ...(existing ?? {
            id: debtData.id,
            createdAt: new Date().toISOString(),
            isClosed: false,
          }),
          ...debtData,
          isClosed: debtData.balance <= 0,
        };
        // If still on sample data, auto-clear all other sample debts & expenses on first edit
        if (prev.isDemoData) {
          return {
            ...prev,
            isDemoData: false,
            debts: [updatedItem],
            expenses: [],
          };
        }
        return {
          ...prev,
          isDemoData: false,
          debts: prev.debts.map((d) => (d.id === debtData.id ? updatedItem : d)),
        };
      }

      const created: DebtItem = {
        ...debtData,
        id: `debt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isClosed: false,
        createdAt: new Date().toISOString(),
      };
      // If still on sample data, auto-clear sample debts & expenses when adding first real debt
      if (prev.isDemoData) {
        return {
          ...prev,
          isDemoData: false,
          debts: [created],
          expenses: [],
        };
      }
      return {
        ...prev,
        isDemoData: false,
        debts: [...prev.debts, created],
      };
    });
  };

  const handleMarkDebtClosed = (debtId: string) => {
    const target = state.debts.find((d) => d.id === debtId);
    setState((prev) => {
      if (prev.isDemoData) {
        return {
          ...prev,
          isDemoData: false,
          debts: [],
          expenses: [],
        };
      }
      return {
        ...prev,
        isDemoData: false,
        debts: prev.debts.map((d) =>
          d.id === debtId
            ? { ...d, isClosed: true, balance: 0, closedAt: new Date().toISOString() }
            : d
        ),
      };
    });
    if (target) {
      showToast(t.toastDebtClosed(target.name));
    }
  };

  const handleReopenDebt = (debtId: string) => {
    setState((prev) => ({
      ...prev,
      isDemoData: false,
      debts: prev.debts.map((d) =>
        d.id === debtId
          ? {
              ...d,
              isClosed: false,
              balance: d.balance > 0 ? d.balance : d.initialBalance || 1000,
              closedAt: undefined,
            }
          : d
      ),
    }));
  };

  const handleDeleteDebt = (debtId: string) => {
    setState((prev) => {
      // Deleting a sample item to start own list clears remaining sample items
      if (prev.isDemoData) {
        return {
          ...prev,
          isDemoData: false,
          debts: [],
          expenses: [],
        };
      }
      return {
        ...prev,
        isDemoData: false,
        debts: prev.debts.filter((d) => d.id !== debtId),
      };
    });
  };

  const handleOpenAddExpense = () => {
    setEditingExpenseId(null);
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expenseId: string) => {
    setEditingExpenseId(expenseId);
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = (data: Omit<ExpenseItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (data.id) {
        const updatedItem: ExpenseItem = {
          id: data.id,
          category: data.category,
          name: data.name,
          amount: data.amount,
        };
        // If still on sample data, auto-clear all other sample debts & expenses on first edit
        if (prev.isDemoData) {
          return {
            ...prev,
            isDemoData: false,
            debts: [],
            expenses: [updatedItem],
          };
        }
        return {
          ...prev,
          isDemoData: false,
          expenses: prev.expenses.map((e) => (e.id === data.id ? updatedItem : e)),
        };
      }

      const created: ExpenseItem = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: data.category,
        name: data.name,
        amount: data.amount,
      };
      // If still on sample data, auto-clear sample debts & expenses when adding first real expense
      if (prev.isDemoData) {
        return {
          ...prev,
          isDemoData: false,
          debts: [],
          expenses: [created],
        };
      }
      return {
        ...prev,
        isDemoData: false,
        expenses: [...prev.expenses, created],
      };
    });
  };

  const handleDeleteExpense = (expenseId: string) => {
    setState((prev) => {
      // Deleting a sample item to start own list clears remaining sample items
      if (prev.isDemoData) {
        return {
          ...prev,
          isDemoData: false,
          debts: [],
          expenses: [],
        };
      }
      return {
        ...prev,
        isDemoData: false,
        expenses: prev.expenses.filter((e) => e.id !== expenseId),
      };
    });
  };

  const handleConfirmClearAll = () => {
    setState((prev) => ({
      ...EMPTY_STATE,
      strategy: prev.strategy,
      lang: prev.lang,
    }));
    showToast(t.toastCleared);
  };

  return (
    <div className="min-h-screen bg-[#0F1117] text-slate-100">
      {/* Subtle Celebration Toast */}
      {celebrationMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#1C2230]/95 backdrop-blur-md border border-emerald-400/40 px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-bold text-white"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{celebrationMsg}</span>
        </div>
      )}

      <div className="mx-auto w-full max-w-6xl px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-10">
        {/* Compact Brand Header */}
        <header className="flex items-center justify-between gap-2.5 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <img
              src={APP_ICON_URL}
              alt="Keeps: Zero Debt"
              referrerPolicy="no-referrer"
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl shrink-0 object-cover border border-white/10 shadow-md"
            />
            <div className="min-w-0">
              <h1 className="text-base sm:text-2xl font-extrabold tracking-tight text-white truncate leading-tight">
                {t.appName}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher UA / EN */}
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-xl bg-[#181B23] border border-white/10 p-0.5 min-h-[40px]"
            >
              <button
                type="button"
                onClick={() => handleLangChange('uk')}
                className={`rounded-lg px-2 sm:px-2.5 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  lang === 'uk'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                UA
              </button>
              <button
                type="button"
                onClick={() => handleLangChange('en')}
                className={`rounded-lg px-2 sm:px-2.5 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
            </div>

            {hasAnyData && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                aria-label={t.clearDataBtn}
                title={t.clearDataBtn}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#181B23] hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/35 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-300 hover:text-rose-200 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.clearDataBtn}</span>
              </button>
            )}
          </div>
        </header>

        {/* Responsive Main Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Left / Primary Column */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <HeroPriorityCard
              lang={lang}
              priorityDebt={simulation.priorityDebt}
              totalDebtCount={simulation.orderedDebts.length + closedDebts.length}
              closedDebtCount={closedDebts.length}
              overallDebtFreeLabel={simulation.overallDebtFreeDateLabel}
              onSelectDebt={handleOpenEditDebt}
              onQuickClose={handleMarkDebtClosed}
              onAddDebt={() => handleOpenAddDebt('credit_card')}
            />

            <StrategySwitcher
              lang={lang}
              strategy={state.strategy}
              onChange={handleStrategyChange}
            />

            <DebtCardsGrid
              lang={lang}
              orderedDebts={simulation.orderedDebts}
              closedDebts={closedDebts}
              extraMonthlyBudget={state.extraMonthlyBudget}
              onChangeExtraBudget={handleExtraBudgetChange}
              onSelectDebt={handleOpenEditDebt}
              onAddDebt={handleOpenAddDebt}
              onReopenDebt={handleReopenDebt}
            />
          </div>

          {/* Right / Secondary Column */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6 lg:sticky lg:top-6">
            <ExpensesSection
              lang={lang}
              expenses={state.expenses}
              totalExpenses={simulation.totalMandatoryExpenses}
              onSelectExpense={handleOpenEditExpense}
              onAddExpense={handleOpenAddExpense}
            />

            <MonthlySummaryCard
              lang={lang}
              totalDebtPayments={simulation.totalDebtMonthlyWithExtra}
              extraMonthlyBudget={state.extraMonthlyBudget}
              totalMandatoryExpenses={simulation.totalMandatoryExpenses}
              totalMonthlyMinimum={simulation.totalMonthlyMinimum}
              onOpenBreakdown={() => setBreakdownOpen(true)}
              onOpenShare={() => setShareOpen(true)}
            />
          </div>
        </main>

        {/* Clean, Unobtrusive Footer */}
        <footer className="mt-8 sm:mt-10 pt-5 border-t border-white/6 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={TELEGRAM_FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#181B23] hover:bg-[#1E222D] border border-white/10 hover:border-sky-400/35 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors min-h-[40px]"
          >
            <Send className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span>{t.footerTelegram}</span>
          </a>

          <a
            href={MONOBANK_JAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#181B23] hover:bg-[#1E222D] border border-white/10 hover:border-rose-400/35 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors min-h-[40px]"
          >
            <Heart className="h-3.5 w-3.5 text-rose-400 shrink-0" />
            <span>{t.footerSupport}</span>
          </a>
        </footer>
      </div>

      {/* Modals / Bottom Sheets */}
      <DebtModal
        lang={lang}
        isOpen={debtModalOpen}
        editingDebt={editingDebt}
        initialType={newDebtInitialType}
        onClose={() => setDebtModalOpen(false)}
        onSave={handleSaveDebt}
        onMarkClosed={handleMarkDebtClosed}
        onDelete={handleDeleteDebt}
      />

      <ExpenseModal
        lang={lang}
        isOpen={expenseModalOpen}
        editingExpense={editingExpense}
        onClose={() => setExpenseModalOpen(false)}
        onSave={handleSaveExpense}
        onDelete={handleDeleteExpense}
      />

      <BreakdownModal
        lang={lang}
        isOpen={breakdownOpen}
        summary={simulation}
        strategy={state.strategy}
        extraMonthlyBudget={state.extraMonthlyBudget}
        onClose={() => setBreakdownOpen(false)}
      />

      <ShareModal
        lang={lang}
        isOpen={shareOpen}
        summary={simulation}
        strategy={state.strategy}
        onClose={() => setShareOpen(false)}
      />

      <ConfirmClearModal
        lang={lang}
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={handleConfirmClearAll}
      />
    </div>
  );
}
