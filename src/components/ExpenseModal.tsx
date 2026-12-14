import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { EXPENSE_PRESETS } from '../data/defaults';
import { useSafeModal } from '../hooks/useSafeModal';
import { TRANSLATIONS } from '../i18n';
import { ExpenseCategoryId, ExpenseItem, Language } from '../types';
import { parseDecimal, roundCents } from '../utils/calculations';
import { ExpenseCategoryIcon } from './ExpensesSection';

interface ExpenseModalProps {
  lang: Language;
  isOpen: boolean;
  editingExpense: ExpenseItem | null;
  onClose: () => void;
  onSave: (data: Omit<ExpenseItem, 'id'> & { id?: string }) => void;
  onDelete: (expenseId: string) => void;
}

const PRESET_ORDER: ExpenseCategoryId[] = [
  'utilities',
  'subscriptions',
  'telecom',
  'coffee',
  'transport',
  'household',
];

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  lang,
  isOpen,
  editingExpense,
  onClose,
  onSave,
  onDelete,
}) => {
  const t = TRANSLATIONS[lang];
  const { showBackdropHint, handleBackdropMouseDown, handleBackdropClick } = useSafeModal(
    isOpen,
    onClose
  );

  const [category, setCategory] = useState<ExpenseCategoryId>('utilities');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingExpense) {
      setCategory(editingExpense.category);
      const preset = EXPENSE_PRESETS[editingExpense.category];
      const localizedName =
        lang === 'en' && editingExpense.id.startsWith('exp-') && editingExpense.name === preset?.label
          ? t.expensePresets[editingExpense.category]
          : editingExpense.name;
      setName(localizedName);
      setAmount(String(roundCents(editingExpense.amount)));
    } else {
      const def = EXPENSE_PRESETS.utilities;
      setCategory('utilities');
      setName(t.expensePresets.utilities);
      setAmount(String(def.defaultAmount));
    }
  }, [isOpen, editingExpense, lang, t]);

  if (!isOpen) return null;

  const handleSelectPreset = (cat: ExpenseCategoryId) => {
    const preset = EXPENSE_PRESETS[cat];
    setCategory(cat);
    if (!editingExpense) {
      setName(t.expensePresets[cat]);
      setAmount(String(preset.defaultAmount));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const numAmount = parseDecimal(amount);

    if (!trimmedName) {
      setError(t.errExpenseName);
      return;
    }
    if (numAmount <= 0) {
      setError(t.errExpenseAmount);
      return;
    }

    onSave({
      id: editingExpense?.id,
      category,
      name: trimmedName,
      amount: roundCents(numAmount),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingExpense ? t.editExpenseTitle : t.addExpenseTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#161922] border border-white/12 p-5 pb-7 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-white/20 mx-auto mb-3" />

        {showBackdropHint && (
          <div className="mb-3 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-200 animate-pulse">
            {t.backdropHint}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white">
            {editingExpense ? t.editExpenseTitle : t.addExpenseTitle}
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

        {/* 6 Preset Templates */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-400 mb-2">{t.quickPresetsLabel}</div>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_ORDER.map((cat) => {
              const preset = EXPENSE_PRESETS[cat];
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleSelectPreset(cat)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer text-left ${
                    active
                      ? 'bg-white/12 border-white/35 text-white'
                      : 'bg-[#0F1117] border-white/8 text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-full shrink-0 flex items-center justify-center ${preset.iconBgClass} ${preset.iconColorClass}`}
                  >
                    <ExpenseCategoryIcon category={cat} className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{t.expensePresets[cat]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.expenseNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.expenseNamePlaceholder}
              className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.expenseAmountLabel}
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000.00"
              className="w-full rounded-xl bg-[#0F1117] border border-white/15 px-3.5 py-2.5 text-base font-extrabold text-white tabular-nums focus:outline-none focus:border-amber-400"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 font-extrabold text-sm shadow-lg hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
            >
              {editingExpense ? t.updateExpenseBtn : t.saveExpenseBtn}
            </button>

            {editingExpense && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingExpense.id);
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                {t.deleteExpenseBtn}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
