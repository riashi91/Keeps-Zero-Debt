import React from 'react';
import { Car, Coffee, Home, Package, Play, Plus, Wifi } from 'lucide-react';
import { EXPENSE_PRESETS } from '../data/defaults';
import { TRANSLATIONS } from '../i18n';
import { ExpenseCategoryId, ExpenseItem, Language } from '../types';
import { formatUAH } from '../utils/calculations';

interface ExpensesSectionProps {
  lang: Language;
  expenses: ExpenseItem[];
  totalExpenses: number;
  onSelectExpense: (expenseId: string) => void;
  onAddExpense: () => void;
}

export const ExpenseCategoryIcon: React.FC<{ category: ExpenseCategoryId; className?: string }> = ({
  category,
  className = 'h-4 w-4',
}) => {
  switch (category) {
    case 'utilities':
      return <Home className={className} />;
    case 'subscriptions':
      return <Play className={className} />;
    case 'telecom':
      return <Wifi className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'transport':
      return <Car className={className} />;
    case 'household':
    default:
      return <Package className={className} />;
  }
};

export const ExpensesSection: React.FC<ExpensesSectionProps> = ({
  lang,
  expenses,
  totalExpenses,
  onSelectExpense,
  onAddExpense,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <section aria-label={t.expensesSectionTitle} className="space-y-3">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">
          {t.expensesSectionTitle}
        </h2>
        <span className="text-xs font-bold text-amber-300 tabular-nums">
          {formatUAH(totalExpenses)} {t.perMonth}
        </span>
      </div>

      {expenses.length > 0 ? (
        <div className="rounded-2xl bg-[#181B23]/70 border border-white/8 divide-y divide-white/6 overflow-hidden">
          {expenses.map((item) => {
            const preset = EXPENSE_PRESETS[item.category] ?? EXPENSE_PRESETS.household;
            // If it's a default demo item matching the Ukrainian preset label, translate smoothly on EN
            const displayName =
              lang === 'en' && item.id.startsWith('exp-') && item.name === preset.label
                ? t.expensePresets[item.category]
                : item.name;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectExpense(item.id)}
                className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] active:bg-white/[0.06] transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/30"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center ${preset.iconBgClass} ${preset.iconColorClass}`}
                  >
                    <ExpenseCategoryIcon category={item.category} className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-100 truncate">
                    {displayName}
                  </span>
                </div>

                <span className="text-sm sm:text-base font-extrabold text-white tabular-nums shrink-0">
                  {formatUAH(item.amount)}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#181B23]/60 border border-dashed border-white/12 p-5 text-center">
          <p className="text-sm text-slate-400">{t.expensesEmpty}</p>
        </div>
      )}

      <button
        type="button"
        onClick={onAddExpense}
        className="w-full min-h-[46px] rounded-2xl bg-[#181B23] hover:bg-[#1E222D] border border-white/10 flex items-center justify-center gap-2 text-sm font-bold text-slate-100 transition-colors cursor-pointer active:scale-[0.99]"
      >
        <Plus className="h-4 w-4 text-slate-300" />
        <span>{t.addExpenseBtn}</span>
      </button>
    </section>
  );
};
