import React from 'react';
import { ArrowRight, Instagram } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import { Language } from '../types';
import { formatUAH } from '../utils/calculations';

interface MonthlySummaryCardProps {
  lang: Language;
  totalDebtPayments: number;
  extraMonthlyBudget: number;
  totalMandatoryExpenses: number;
  totalMonthlyMinimum: number;
  onOpenBreakdown: () => void;
  onOpenShare: () => void;
}

export const MonthlySummaryCard: React.FC<MonthlySummaryCardProps> = ({
  lang,
  totalDebtPayments,
  extraMonthlyBudget,
  totalMandatoryExpenses,
  totalMonthlyMinimum,
  onOpenBreakdown,
  onOpenShare,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <section
      aria-label={t.monthlyBudgetTitle}
      className="rounded-3xl bg-[#161922] border border-white/10 p-4 sm:p-5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]"
    >
      <h2 className="text-center text-xs font-bold tracking-wider uppercase text-slate-400">
        {t.monthlyBudgetTitle}
      </h2>

      {/* Two-Column Summary */}
      <div className="mt-3.5 grid grid-cols-2 divide-x divide-white/10">
        <div className="pr-3 text-center">
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-400 tabular-nums tracking-tight">
            {formatUAH(totalDebtPayments)}
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-400">
            {t.forDebtsLabel}
            {extraMonthlyBudget > 0 ? ` (+${formatUAH(extraMonthlyBudget)})` : ''}
          </div>
        </div>

        <div className="pl-3 text-center">
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-300 tabular-nums tracking-tight">
            {formatUAH(totalMandatoryExpenses)}
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-400">
            {t.mandatoryExpensesLabel}
          </div>
        </div>
      </div>

      {/* Emerald-to-Amber Action Bar */}
      <div className="mt-4">
        <button
          type="button"
          onClick={onOpenBreakdown}
          className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#D97706] px-4 py-3 flex items-center justify-center gap-2 text-sm sm:text-base font-extrabold text-slate-950 shadow-[0_10px_28px_-8px_rgba(16,185,129,0.5)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
        >
          <span className="tabular-nums">{formatUAH(totalMonthlyMinimum)}</span>
          <span aria-hidden="true">·</span>
          <span>{t.totalMinimumLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>

        {/* Share to Instagram Pill */}
        <div className="mt-2.5 flex justify-center">
          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex items-center gap-2 rounded-full bg-[#222736] hover:bg-[#2B3144] border border-white/12 px-4 py-2 text-xs font-bold text-slate-100 shadow-sm active:scale-[0.98] transition-all cursor-pointer min-h-[40px]"
          >
            <Instagram className="h-3.5 w-3.5 text-rose-400" />
            <span>{t.shareInstagram}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
