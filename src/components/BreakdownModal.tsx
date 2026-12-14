import React from 'react';
import { Calendar, TrendingDown, X } from 'lucide-react';
import { DEBT_TEMPLATES } from '../data/defaults';
import { useSafeModal } from '../hooks/useSafeModal';
import { TRANSLATIONS } from '../i18n';
import { Language, PayoffSimulationSummary, PayoffStrategy } from '../types';
import { formatUAHExact, getLocalizedDebtName, pluralizeMonths } from '../utils/calculations';

interface BreakdownModalProps {
  lang: Language;
  isOpen: boolean;
  summary: PayoffSimulationSummary;
  strategy: PayoffStrategy;
  extraMonthlyBudget: number;
  onClose: () => void;
}

export const BreakdownModal: React.FC<BreakdownModalProps> = ({
  lang,
  isOpen,
  summary,
  strategy,
  extraMonthlyBudget,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const { showBackdropHint, handleBackdropMouseDown, handleBackdropClick } = useSafeModal(
    isOpen,
    onClose
  );

  if (!isOpen) return null;

  const debtShare =
    summary.totalMonthlyMinimum > 0
      ? Math.round((summary.totalDebtMonthlyWithExtra / summary.totalMonthlyMinimum) * 100)
      : 0;
  const expenseShare = 100 - debtShare;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.breakdownTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#161922] border border-white/12 p-5 pb-7 sm:p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-white/20 mx-auto" />

        {showBackdropHint && (
          <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-200 animate-pulse">
            {t.backdropHint}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">{t.breakdownTitle}</h2>
            <p className="text-xs text-slate-400">
              {t.breakdownStrategy}{' '}
              {strategy === 'snowball' ? `${t.strategySnowball} ❄️` : `${t.strategyAvalanche} ⚡`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center cursor-pointer transition-all ${
              showBackdropHint
                ? 'bg-rose-500 text-white ring-2 ring-rose-300'
                : 'bg-white/6 hover:bg-white/14 text-slate-300'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#0F1117] border border-white/8 p-3.5">
            <div className="text-[11px] font-semibold text-slate-400">{t.totalDebtKpi}</div>
            <div className="mt-1 text-xl font-extrabold text-white tabular-nums">
              {formatUAHExact(summary.totalDebtBalance)}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0F1117] border border-white/8 p-3.5">
            <div className="text-[11px] font-semibold text-slate-400">{t.debtFreeKpi}</div>
            <div className="mt-1 text-xl font-extrabold text-emerald-400 tabular-nums">
              {summary.overallDebtFreeDateLabel}
            </div>
            {summary.overallMonthsToDebtFree > 0 && (
              <div className="text-[11px] text-slate-400 tabular-nums">
                {t.inMonths(
                  summary.overallMonthsToDebtFree,
                  pluralizeMonths(summary.overallMonthsToDebtFree, lang)
                )}
              </div>
            )}
          </div>
        </div>

        {/* Budget Split Bar */}
        <div className="rounded-2xl bg-[#0F1117] border border-white/8 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-rose-400 tabular-nums">
              {t.forDebtsSplit}: {debtShare}% ({formatUAHExact(summary.totalDebtMonthlyWithExtra)})
            </span>
            <span className="text-amber-300 tabular-nums">
              {t.expensesSplit}: {expenseShare}% ({formatUAHExact(summary.totalMandatoryExpenses)})
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-orange-500 transition-all duration-300"
              style={{ width: `${debtShare}%` }}
            />
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${expenseShare}%` }}
            />
          </div>
          {extraMonthlyBudget > 0 && (
            <p className="text-[11px] text-emerald-300">
              {t.extraIncludedNote(formatUAHExact(extraMonthlyBudget))}
            </p>
          )}
        </div>

        {/* Ordered Payoff Schedule */}
        {summary.orderedDebts.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {t.payoffQueueTitle}
              </span>
              {summary.totalEstimatedInterest > 0 && (
                <span className="flex items-center gap-1 text-[11px] font-medium normal-case text-slate-400 tabular-nums">
                  <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
                  {t.estimatedInterestTotal(formatUAHExact(summary.totalEstimatedInterest))}
                </span>
              )}
            </div>

            <div className="divide-y divide-white/8 rounded-2xl bg-[#0F1117] border border-white/8 overflow-hidden">
              {summary.orderedDebts.map((item) => {
                const tpl = DEBT_TEMPLATES[item.debt.type];
                return (
                  <div
                    key={item.debt.id}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-extrabold text-white tabular-nums">
                          {item.priorityRank}
                        </span>
                        <span className="text-sm font-bold text-white truncate">
                          {tpl.emoji} {getLocalizedDebtName(item.debt, lang)}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-400 tabular-nums">
                        {t.remainingPrefix} {formatUAHExact(item.debt.balance)} ·{' '}
                        {item.debt.type === 'credit_card'
                          ? `${t.planWord} ${formatUAHExact(
                              item.recommendedMonthlyPayment
                            )} + ${t.minWord} ${formatUAHExact(item.mandatoryPayment)}${t.perMonth}`
                          : `${t.paymentWord} ${formatUAHExact(item.recommendedMonthlyPayment)}${
                              t.perMonth
                            }`}
                        {item.debt.billingDay
                          ? ` · ${item.debt.billingDay}${t.daySuffixFull}`
                          : ''}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-extrabold text-emerald-400">
                        {item.willNeverPayOff ? t.insufficientFunds : item.payoffDateLabel}
                      </div>
                      {!item.willNeverPayOff && (
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {item.monthsToPayoff} {pluralizeMonths(item.monthsToPayoff, lang)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
