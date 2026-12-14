import React, { useEffect, useState } from 'react';
import { CheckCircle2, Coins, RotateCcw, Trash2, X } from 'lucide-react';
import { DEBT_TEMPLATES } from '../data/defaults';
import { useSafeModal } from '../hooks/useSafeModal';
import { TRANSLATIONS } from '../i18n';
import { DebtItem, DebtType, Language } from '../types';
import {
  calculateAutoMandatoryPayment,
  formatUAHExact,
  parseDecimal,
  pluralizeMonths,
  roundCents,
} from '../utils/calculations';

interface DebtModalProps {
  lang: Language;
  isOpen: boolean;
  editingDebt: DebtItem | null;
  initialType?: DebtType;
  onClose: () => void;
  onSave: (debtData: Omit<DebtItem, 'id' | 'createdAt' | 'isClosed'> & { id?: string }) => void;
  onMarkClosed: (debtId: string) => void;
  onDelete: (debtId: string) => void;
}

export const DebtModal: React.FC<DebtModalProps> = ({
  lang,
  isOpen,
  editingDebt,
  initialType = 'credit_card',
  onClose,
  onSave,
  onMarkClosed,
  onDelete,
}) => {
  const t = TRANSLATIONS[lang];
  const { showBackdropHint, handleBackdropMouseDown, handleBackdropClick } = useSafeModal(
    isOpen,
    onClose
  );

  const [type, setType] = useState<DebtType>(initialType);
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [monthlyPayment, setMonthlyPayment] = useState('');
  const [mandatoryPayment, setMandatoryPayment] = useState('');
  const [isCustomMandatory, setIsCustomMandatory] = useState(false);
  const [billingDay, setBillingDay] = useState('');
  const [monthlyRate, setMonthlyRate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [quickPayAmount, setQuickPayAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setQuickPayAmount('');
    if (editingDebt) {
      setType(editingDebt.type);
      setName(editingDebt.name);
      setBalance(String(roundCents(editingDebt.balance)));
      setInitialBalance(String(roundCents(editingDebt.initialBalance || editingDebt.balance)));
      setMonthlyPayment(String(roundCents(editingDebt.monthlyPayment)));
      const rateVal = editingDebt.monthlyInterestRate ?? 0;
      setMonthlyRate(String(rateVal));
      const customFlag = Boolean(editingDebt.isCustomMandatoryPayment);
      setIsCustomMandatory(customFlag);
      if (editingDebt.type === 'credit_card') {
        const effectiveMand =
          customFlag && editingDebt.mandatoryPayment !== undefined
            ? roundCents(editingDebt.mandatoryPayment)
            : calculateAutoMandatoryPayment(editingDebt.balance, rateVal);
        setMandatoryPayment(String(effectiveMand));
      } else {
        setMandatoryPayment('');
      }
      setBillingDay(editingDebt.billingDay ? String(editingDebt.billingDay) : '');
      setTargetDate(editingDebt.targetDate ?? '');
    } else {
      const tpl = DEBT_TEMPLATES[initialType];
      setType(initialType);
      setName('');
      setBalance('');
      setInitialBalance('');
      setMonthlyPayment('');
      setMandatoryPayment('0');
      setIsCustomMandatory(false);
      setBillingDay('15');
      setMonthlyRate(String(tpl.defaultRate));
      setTargetDate('');
    }
  }, [isOpen, editingDebt, initialType]);

  if (!isOpen) return null;

  const typeText = t.debtTypes[type];
  const numericBalance = parseDecimal(balance);
  const numericPayment = parseDecimal(monthlyPayment);
  const numericRate = parseDecimal(monthlyRate);
  const autoMandatory = calculateAutoMandatoryPayment(numericBalance, numericRate);
  const numericMandatory =
    type === 'credit_card'
      ? isCustomMandatory
        ? parseDecimal(mandatoryPayment)
        : autoMandatory
      : 0;

  const estimatedMonthsWithoutCascade =
    numericBalance > 0 && numericPayment > 0 ? Math.ceil(numericBalance / numericPayment) : 0;

  const handleBalanceChange = (val: string) => {
    setBalance(val);
    if (type === 'credit_card' && !isCustomMandatory) {
      const b = parseDecimal(val);
      setMandatoryPayment(String(calculateAutoMandatoryPayment(b, numericRate)));
    }
  };

  const handleRateChange = (val: string) => {
    setMonthlyRate(val);
    if (type === 'credit_card' && !isCustomMandatory) {
      const r = parseDecimal(val);
      setMandatoryPayment(String(calculateAutoMandatoryPayment(numericBalance, r)));
    }
  };

  const handleMandatoryChange = (val: string) => {
    setIsCustomMandatory(true);
    setMandatoryPayment(val);
  };

  const handleResetMandatoryToAuto = () => {
    setIsCustomMandatory(false);
    setMandatoryPayment(String(autoMandatory));
  };

  const handleSelectType = (newType: DebtType) => {
    setType(newType);
    if (!editingDebt) {
      const defRate = DEBT_TEMPLATES[newType].defaultRate;
      setMonthlyRate(String(defRate));
      if (newType === 'credit_card') {
        setIsCustomMandatory(false);
        setMandatoryPayment(String(calculateAutoMandatoryPayment(numericBalance, defRate)));
      }
    }
  };

  const handleTargetDateChange = (val: string) => {
    setTargetDate(val);
    if (val && numericBalance > 0) {
      const [yStr, mStr] = val.split('-');
      const targetYear = Number(yStr);
      const targetMonth = Number(mStr) - 1;
      const now = new Date();
      const diffMonths = Math.max(
        1,
        (targetYear - now.getFullYear()) * 12 + (targetMonth - now.getMonth())
      );
      setMonthlyPayment(String(roundCents(numericBalance / diffMonths)));
    }
  };

  const handleApplyQuickPayment = () => {
    const pay = parseDecimal(quickPayAmount);
    if (pay <= 0) return;
    const prevBal = numericBalance;
    const nextBal = roundCents(Math.max(0, prevBal - pay));
    setBalance(String(nextBal));

    if (type === 'credit_card') {
      if (!isCustomMandatory) {
        setMandatoryPayment(String(calculateAutoMandatoryPayment(nextBal, numericRate)));
      } else if (prevBal > 0) {
        const scaled = roundCents(numericMandatory * (nextBal / prevBal));
        setMandatoryPayment(String(scaled));
      }
    }

    setQuickPayAmount('');
    if (nextBal === 0 && editingDebt) {
      onMarkClosed(editingDebt.id);
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(t.errDebtName);
      return;
    }
    if (numericBalance <= 0) {
      setError(t.errDebtBalance);
      return;
    }
    if (type !== 'credit_card' && numericPayment <= 0) {
      setError(t.errDebtPayment);
      return;
    }
    if (type === 'credit_card' && numericPayment <= 0 && numericMandatory <= 0) {
      setError(t.errCreditCardAmounts);
      return;
    }

    const parsedDay = billingDay ? Math.min(31, Math.max(1, Math.round(Number(billingDay)))) : undefined;
    const parsedInitial = Math.max(numericBalance, parseDecimal(initialBalance) || numericBalance);

    onSave({
      id: editingDebt?.id,
      type,
      name: trimmedName,
      balance: roundCents(numericBalance),
      initialBalance: roundCents(parsedInitial),
      monthlyPayment: roundCents(numericPayment),
      mandatoryPayment: type === 'credit_card' ? roundCents(numericMandatory) : undefined,
      isCustomMandatoryPayment: type === 'credit_card' ? isCustomMandatory : undefined,
      billingDay: parsedDay,
      monthlyInterestRate: numericRate,
      targetDate: targetDate || undefined,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingDebt ? t.editDebtTitle(editingDebt.name) : t.addDebtTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#161922] border border-white/12 p-5 pb-7 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-white/20 mx-auto mb-3" />

        {showBackdropHint && (
          <div className="mb-3 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-200 animate-pulse">
            {t.backdropHint}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white truncate">
            {editingDebt ? t.editDebtTitle(editingDebt.name) : t.addDebtTitle}
          </h2>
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

        {/* 4 Debt Template Selector */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {(['credit_card', 'installment', 'microloan', 'personal_loan'] as DebtType[]).map((tKey) => {
            const itemMeta = DEBT_TEMPLATES[tKey];
            const active = type === tKey;
            return (
              <button
                key={tKey}
                type="button"
                onClick={() => handleSelectType(tKey)}
                className={`rounded-xl px-2.5 py-2 text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  active
                    ? 'bg-white/12 text-white border-white/35'
                    : 'bg-[#0F1117] text-slate-400 border-white/8 hover:text-slate-200'
                }`}
              >
                <span aria-hidden="true">{itemMeta.emoji}</span>
                <span className="truncate">{t.debtTypes[tKey].shortLabel}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-xs text-slate-400">{typeText.description}</p>

        {/* Quick Payment Bar */}
        {editingDebt && (
          <div className="mt-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <Coins className="h-4 w-4" />
                {t.quickPayTitle}
              </span>
              <span className="text-xs text-slate-400 tabular-nums">
                {t.quickPayRemaining(formatUAHExact(numericBalance))}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                placeholder={t.quickPayPlaceholder}
                value={quickPayAmount}
                onChange={(e) => setQuickPayAmount(e.target.value)}
                className="flex-1 min-w-0 rounded-xl bg-[#0F1117] border border-white/15 px-3 py-2 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={handleApplyQuickPayment}
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-3.5 py-2.5 cursor-pointer whitespace-nowrap min-h-[40px]"
              >
                {t.quickPaySubmit}
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.debtNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.debtNamePlaceholders[type]}
              className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
            />
          </div>

          {type === 'credit_card' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {typeText.balanceLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={balance}
                    onChange={(e) => handleBalanceChange(e.target.value)}
                    placeholder="24000.00"
                    className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.monthlyRateLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    inputMode="decimal"
                    value={monthlyRate}
                    onChange={(e) => handleRateChange(e.target.value)}
                    placeholder="3.1"
                    className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#0F1117] border border-rose-500/25 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-rose-300">
                    {t.mandatoryPaymentLabel}
                  </label>
                  {isCustomMandatory ? (
                    <button
                      type="button"
                      onClick={handleResetMandatoryToAuto}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/8 hover:bg-white/14 px-2 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t.autoRateBtn(formatUAHExact(autoMandatory))}
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">
                      {t.autoRateLabel(numericRate)}
                    </span>
                  )}
                </div>

                <input
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  value={isCustomMandatory ? mandatoryPayment : String(autoMandatory)}
                  onChange={(e) => handleMandatoryChange(e.target.value)}
                  placeholder={String(autoMandatory)}
                  className="w-full rounded-xl bg-[#161922] border border-white/12 px-3.5 py-2 text-sm font-extrabold text-rose-200 tabular-nums focus:outline-none focus:border-rose-400"
                />
                <p className="text-[11px] text-slate-400 leading-relaxed">{t.mandatoryHint}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-emerald-300 mb-1.5">
                    {typeText.paymentLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={monthlyPayment}
                    onChange={(e) => setMonthlyPayment(e.target.value)}
                    placeholder="2700.00"
                    className="w-full rounded-xl bg-[#0F1117] border border-emerald-500/35 px-3.5 py-2.5 text-sm font-extrabold text-white tabular-nums focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.billingDayLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={billingDay}
                    onChange={(e) => setBillingDay(e.target.value)}
                    placeholder="25"
                    className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {typeText.balanceLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={balance}
                    onChange={(e) => handleBalanceChange(e.target.value)}
                    placeholder="10000.00"
                    className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {typeText.paymentLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={monthlyPayment}
                    onChange={(e) => setMonthlyPayment(e.target.value)}
                    placeholder="1500.00"
                    className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {type === 'personal_loan' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      {t.targetMonthLabel}
                    </label>
                    <input
                      type="month"
                      value={targetDate}
                      onChange={(e) => handleTargetDateChange(e.target.value)}
                      className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-blue-400"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      {t.billingDayLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={billingDay}
                      onChange={(e) => setBillingDay(e.target.value)}
                      placeholder="25"
                      className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t.monthlyRateLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    inputMode="decimal"
                    value={monthlyRate}
                    onChange={(e) => handleRateChange(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-bold text-white tabular-nums focus:outline-none focus:border-rose-400"
                  />
                </div>
              </div>
            </>
          )}

          {/* Live Payoff Preview */}
          {numericBalance > 0 && (
            <div className="rounded-xl bg-white/5 border border-white/8 px-3.5 py-2.5 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span>{t.estimatedNoCascade}</span>
                {estimatedMonthsWithoutCascade > 0 ? (
                  <span className="font-bold text-emerald-300 tabular-nums shrink-0">
                    {estimatedMonthsWithoutCascade}{' '}
                    {pluralizeMonths(estimatedMonthsWithoutCascade, lang)}
                  </span>
                ) : (
                  <span className="font-bold text-amber-300 shrink-0">
                    {t.specifyPlannedAmount}
                  </span>
                )}
              </div>
              {type === 'credit_card' && (
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>{t.totalThisMonthCreditCard}</span>
                  <span className="font-bold text-white tabular-nums shrink-0">
                    {formatUAHExact(numericPayment + numericMandatory)} {t.perMonth}
                  </span>
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-extrabold text-sm shadow-lg hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
            >
              {editingDebt ? t.saveChangesBtn : t.addToPlanBtn}
            </button>

            {editingDebt && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onMarkClosed(editingDebt.id);
                    onClose();
                  }}
                  className="min-h-[44px] rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {t.heroClosedBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(editingDebt.id);
                    onClose();
                  }}
                  className="min-h-[44px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  {t.deleteBtn}
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
