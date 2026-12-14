import React, { useState } from 'react';
import { CheckCircle2, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEBT_TEMPLATES } from '../data/defaults';
import { TRANSLATIONS } from '../i18n';
import { DebtItem, DebtType, Language, SimulatedDebtResult } from '../types';
import { formatUAH, getLocalizedDebtName, parseDecimal } from '../utils/calculations';

interface DebtCardsGridProps {
  lang: Language;
  orderedDebts: SimulatedDebtResult[];
  closedDebts: DebtItem[];
  extraMonthlyBudget: number;
  onChangeExtraBudget: (amount: number) => void;
  onSelectDebt: (debtId: string) => void;
  onAddDebt: (preselectedType?: DebtType) => void;
  onReopenDebt: (debtId: string) => void;
}

const QUICK_EXTRA_OPTIONS = [0, 500, 1000, 2000, 5000];

export const DebtCardsGrid: React.FC<DebtCardsGridProps> = ({
  lang,
  orderedDebts,
  closedDebts,
  extraMonthlyBudget,
  onChangeExtraBudget,
  onSelectDebt,
  onAddDebt,
  onReopenDebt,
}) => {
  const t = TRANSLATIONS[lang];
  const [showExtraEditor, setShowExtraEditor] = useState(extraMonthlyBudget > 0);
  const [extraInput, setExtraInput] = useState(
    extraMonthlyBudget ? String(extraMonthlyBudget) : ''
  );
  const [showClosedList, setShowClosedList] = useState(false);

  const handleExtraInputChange = (raw: string) => {
    setExtraInput(raw);
    onChangeExtraBudget(parseDecimal(raw));
  };

  const handleQuickExtraSelect = (amt: number) => {
    setExtraInput(amt === 0 ? '' : String(amt));
    onChangeExtraBudget(amt);
  };

  return (
    <section aria-label={t.debtsSectionTitle} className="space-y-3.5">
      {/* Section Header + Extra Capacity Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">
          {t.debtsSectionTitle} ·{' '}
          <span className="text-slate-200 tabular-nums">{orderedDebts.length}</span>
        </h2>

        <button
          type="button"
          onClick={() => setShowExtraEditor((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
            extraMonthlyBudget > 0
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/20'
              : 'bg-[#181B23] text-slate-300 border-white/10 hover:border-white/20 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>
            {extraMonthlyBudget > 0
              ? t.extraBudgetChipActive(formatUAH(extraMonthlyBudget))
              : t.extraBudgetChipIdle}
          </span>
        </button>
      </div>

      {/* Expandable Extra Monthly Budget Control */}
      {showExtraEditor && (
        <div className="rounded-2xl bg-[#181B23] border border-emerald-500/25 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-white">{t.extraBudgetTitle}</div>
              <div className="text-[11px] text-slate-400">{t.extraBudgetHint}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                aria-label={t.extraBudgetTitle}
                value={extraInput}
                placeholder="0"
                onChange={(e) => handleExtraInputChange(e.target.value)}
                className="w-24 rounded-xl bg-[#0F1117] border border-white/15 px-2.5 py-1.5 text-right text-sm font-bold text-emerald-300 tabular-nums focus:outline-none focus:border-emerald-400"
              />
              <span className="text-xs font-bold text-slate-400">₴</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_EXTRA_OPTIONS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleQuickExtraSelect(amt)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                  extraMonthlyBudget === amt
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-[#0F1117] text-slate-300 hover:bg-white/10 border border-white/8'
                }`}
              >
                {amt === 0 ? t.extraBudgetNoExtra : `+${formatUAH(amt)}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2-Column Debt Grid */}
      {orderedDebts.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {orderedDebts.map((item) => {
            const {
              debt,
              priorityRank,
              recommendedMonthlyPayment,
              mandatoryPayment,
              monthsToPayoff,
              willNeverPayOff,
            } = item;
            const meta = DEBT_TEMPLATES[debt.type];
            const typeText = t.debtTypes[debt.type];
            const isTop = priorityRank === 1;

            return (
              <button
                key={debt.id}
                type="button"
                onClick={() => onSelectDebt(debt.id)}
                className={`group relative flex flex-col justify-between rounded-2xl bg-[#181B23] p-3 sm:p-4 border text-left transition-all duration-150 hover:bg-[#1E222D] active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${meta.borderGlowClass}`}
              >
                <div>
                  {/* Type Badge */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9.5px] sm:text-[10px] font-extrabold tracking-wide uppercase whitespace-nowrap ${meta.badgeClass}`}
                    >
                      {typeText.shortLabel}
                    </span>
                    {debt.billingDay && (
                      <span className="text-[10px] font-medium text-slate-500 tabular-nums shrink-0">
                        {debt.billingDay}
                        {t.dayOfMonthSuffix}
                      </span>
                    )}
                  </div>

                  {/* Debt Title */}
                  <div className="mt-2.5 flex items-center gap-1.5 min-w-0">
                    <span className="text-sm shrink-0" aria-hidden="true">
                      {meta.emoji}
                    </span>
                    <span className="text-sm font-bold text-slate-100 truncate group-hover:text-white">
                      {getLocalizedDebtName(debt, lang)}
                    </span>
                  </div>

                  {/* Balance */}
                  <div className="mt-1.5 text-lg sm:text-2xl font-extrabold text-white tracking-tight tabular-nums leading-tight">
                    {formatUAH(debt.balance)}
                  </div>
                </div>

                {/* Bottom Payment Info */}
                <div className="mt-3 space-y-1">
                  <div
                    className={`inline-flex flex-wrap items-center gap-x-1 rounded-lg px-2 py-1 text-[11px] font-semibold tabular-nums leading-snug ${
                      isTop
                        ? 'bg-rose-500/15 text-rose-200 border border-rose-500/25'
                        : 'bg-white/6 text-slate-300 border border-white/8'
                    }`}
                  >
                    <span>
                      {isTop ? `${t.priorityBadge} · ` : ''}
                      {debt.type === 'credit_card'
                        ? `${t.planPrefix} ${formatUAH(recommendedMonthlyPayment)}`
                        : `${formatUAH(recommendedMonthlyPayment)} ${t.perMonth}`}
                      {!isTop && debt.type === 'installment' && !willNeverPayOff
                        ? ` · ${monthsToPayoff} ${t.monthsShort}`
                        : ''}
                    </span>
                  </div>
                  {debt.type === 'credit_card' && mandatoryPayment > 0 && (
                    <div className="text-[10px] font-medium text-slate-400 tabular-nums leading-snug px-0.5">
                      + {formatUAH(mandatoryPayment)} {t.mandatoryShort}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Add Debt Action Card + 4 Quick Template Chips */}
      <div className="rounded-2xl bg-[#181B23] border border-white/10 p-3 text-center space-y-2.5">
        <button
          type="button"
          onClick={() => onAddDebt()}
          className="w-full min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center gap-2 text-sm font-bold text-white transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4 text-slate-300" />
          <span>{t.addDebtBtn}</span>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {(['credit_card', 'installment', 'microloan', 'personal_loan'] as DebtType[]).map((type) => {
            const tpl = DEBT_TEMPLATES[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => onAddDebt(type)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F1117] hover:bg-white/10 border border-white/8 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <span aria-hidden="true">{tpl.emoji}</span>
                <span>{t.debtTypes[type].shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Closed Debts Accordion */}
      {closedDebts.length > 0 && (
        <div className="rounded-2xl bg-[#141720] border border-emerald-500/20 px-3.5 py-2.5">
          <button
            type="button"
            onClick={() => setShowClosedList((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-semibold text-emerald-300 cursor-pointer py-1"
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {t.closedDebtsTitle(closedDebts.length)}
            </span>
            <span className="text-slate-400">{showClosedList ? t.hide : t.show}</span>
          </button>

          {showClosedList && (
            <div className="mt-2 space-y-1.5 border-t border-white/8 pt-2">
              {closedDebts.map((d) => {
                const tpl = DEBT_TEMPLATES[d.type];
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-2 text-xs text-slate-300 py-1"
                  >
                    <span className="truncate">
                      {tpl.emoji} {d.name} ({formatUAH(d.initialBalance || d.balance)})
                    </span>
                    <button
                      type="button"
                      onClick={() => onReopenDebt(d.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/6 hover:bg-white/12 px-2 py-1 text-[11px] font-medium text-slate-300 cursor-pointer shrink-0"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t.restore}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
