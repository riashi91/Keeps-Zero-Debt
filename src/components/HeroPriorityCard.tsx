import React from 'react';
import { CheckCircle2, Plus, Sparkles } from 'lucide-react';
import { DEBT_TEMPLATES } from '../data/defaults';
import { TRANSLATIONS } from '../i18n';
import { Language, SimulatedDebtResult } from '../types';
import { formatUAH, getLocalizedDebtName, pluralizeMonths } from '../utils/calculations';

interface HeroPriorityCardProps {
  lang: Language;
  priorityDebt: SimulatedDebtResult | null;
  totalDebtCount: number;
  closedDebtCount: number;
  overallDebtFreeLabel: string;
  onSelectDebt: (debtId: string) => void;
  onQuickClose: (debtId: string) => void;
  onAddDebt: () => void;
}

export const HeroPriorityCard: React.FC<HeroPriorityCardProps> = ({
  lang,
  priorityDebt,
  totalDebtCount,
  closedDebtCount,
  overallDebtFreeLabel,
  onSelectDebt,
  onQuickClose,
  onAddDebt,
}) => {
  const t = TRANSLATIONS[lang];

  if (!priorityDebt) {
    return (
      <section
        aria-label={t.heroTitleNoDebts}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-5 sm:p-6 border border-white/15 shadow-[0_18px_48px_-14px_rgba(16,185,129,0.45)]"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-wide text-emerald-100">
              {totalDebtCount > 0 ? t.heroTitleNoDebts : t.heroTitleEmpty}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {totalDebtCount > 0 ? t.heroZeroDebts : t.heroEmptyList}
            </h2>
            <p className="text-sm text-white/85 max-w-md leading-relaxed">
              {totalDebtCount > 0 ? t.heroDescClosed(closedDebtCount) : t.heroDescEmpty}
            </p>
          </div>

          <div className="hidden sm:flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/15 border border-white/25 backdrop-blur-sm">
            <CheckCircle2 className="h-11 w-11 text-white" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onAddDebt}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-950 shadow-sm hover:bg-emerald-50 active:scale-[0.98] transition-all cursor-pointer min-h-[44px]"
          >
            <Plus className="h-4 w-4" />
            {t.heroAddDebt}
          </button>
        </div>
      </section>
    );
  }

  const {
    debt,
    recommendedMonthlyPayment,
    mandatoryPayment,
    monthsToPayoff,
    payoffDateLabel,
    progressPercent,
    willNeverPayOff,
  } = priorityDebt;
  const meta = DEBT_TEMPLATES[debt.type];
  const typeLabel = t.debtTypes[debt.type].shortLabel;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const displayRingPercent = progressPercent > 0 ? Math.max(8, progressPercent) : 12;
  const strokeDashoffset = circumference - (displayRingPercent / 100) * circumference;

  return (
    <section
      aria-label={t.heroYourGoal}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E11D48] via-[#F97316] to-[#7C3AED] p-4 sm:p-6 border border-white/15 shadow-[0_20px_50px_-14px_rgba(225,29,72,0.45)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-amber-300/20 blur-3xl"
      />

      <div className="relative flex items-center justify-between gap-2.5 sm:gap-5">
        {/* Left info block */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold tracking-wide uppercase text-white/90">
            <span aria-hidden="true">🔥</span>
            <span className="truncate">{t.heroBestFirst}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectDebt(debt.id)}
            className="mt-1.5 flex items-center gap-1.5 sm:gap-2 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-lg max-w-full"
          >
            <span className="text-lg sm:text-2xl shrink-0" aria-hidden="true">
              {meta.emoji}
            </span>
            <span className="text-base sm:text-2xl font-extrabold text-white tracking-tight truncate group-hover:underline decoration-white/60 underline-offset-4">
              {typeLabel} {getLocalizedDebtName(debt, lang)}
            </span>
          </button>

          <div className="mt-2">
            <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums leading-none">
              {formatUAH(debt.balance)}
            </div>
            <div className="mt-1 text-[11px] sm:text-xs font-medium text-white/80">
              {t.heroRemainingDebt}
              {progressPercent > 0 ? ` · ${t.heroPaidPercent(progressPercent)}` : ''}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectDebt(debt.id)}
              className="inline-flex items-center rounded-full bg-white/20 hover:bg-white/25 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-white tabular-nums transition-colors cursor-pointer text-left leading-snug"
            >
              <span>
                {debt.type === 'credit_card'
                  ? t.heroPlanLabel(
                      formatUAH(recommendedMonthlyPayment),
                      mandatoryPayment > 0 ? formatUAH(mandatoryPayment) : undefined
                    )
                  : t.heroRecommended(formatUAH(recommendedMonthlyPayment))}
              </span>
            </button>
          </div>
        </div>

        {/* Right circular progress ring */}
        <button
          type="button"
          onClick={() => onSelectDebt(debt.id)}
          title={t.editDebtTitle(debt.name)}
          className="relative flex h-24 w-24 sm:h-32 sm:w-32 shrink-0 items-center justify-center rounded-full cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 transition-transform active:scale-95"
        >
          <svg className="h-full w-full -rotate-90 drop-shadow-md" viewBox="0 0 104 104">
            <defs>
              <linearGradient id="heroRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="55%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#F43F5E" />
              </linearGradient>
            </defs>
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="rgba(15, 17, 23, 0.16)"
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="8"
            />
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="url(#heroRingGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-white leading-tight">
              {t.heroGoalLine1}
              <br />
              {t.heroGoalLine2}
            </span>
            {progressPercent > 0 && (
              <span className="mt-0.5 text-[10px] font-bold text-amber-200 tabular-nums">
                {progressPercent}%
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Bottom timeline pill + quick close action */}
      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-black/25 backdrop-blur-md border border-white/15 px-3 sm:px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-white min-w-0 flex-1 leading-snug">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            {willNeverPayOff
              ? debt.type === 'credit_card'
                ? t.heroCardZeroPlanWarning
                : t.heroInterestWarning
              : t.heroCloseIn(monthsToPayoff, pluralizeMonths(monthsToPayoff, lang), payoffDateLabel)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onQuickClose(debt.id)}
          className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {t.heroClosedBtn}
        </button>
      </div>

      {totalDebtCount > 1 && (
        <div className="relative mt-2.5 flex items-center justify-between text-[11px] font-medium text-white/80 px-1">
          <span>{t.heroAllDebtsClosedLabel}</span>
          <span className="font-bold text-white tabular-nums">{overallDebtFreeLabel}</span>
        </div>
      )}
    </section>
  );
};
