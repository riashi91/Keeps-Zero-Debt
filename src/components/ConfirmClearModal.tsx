import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useSafeModal } from '../hooks/useSafeModal';
import { TRANSLATIONS } from '../i18n';
import { Language } from '../types';

interface ConfirmClearModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmClearModal: React.FC<ConfirmClearModalProps> = ({
  lang,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const t = TRANSLATIONS[lang];
  const { showBackdropHint, handleBackdropMouseDown, handleBackdropClick } = useSafeModal(
    isOpen,
    onClose
  );

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.confirmClearTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#161922] border border-white/12 p-5 pb-7 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-white/20 mx-auto" />

        {showBackdropHint && (
          <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-200 animate-pulse">
            {t.backdropHint}
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="h-11 w-11 shrink-0 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AlertTriangle className="h-5 w-5" />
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

        <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
          {t.confirmClearTitle}
        </h2>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-2xl bg-white/8 hover:bg-white/14 border border-white/12 text-sm font-bold text-slate-200 transition-colors cursor-pointer"
          >
            {t.confirmClearCancel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="min-h-[46px] rounded-2xl bg-rose-600 hover:bg-rose-500 text-sm font-extrabold text-white shadow-lg transition-colors cursor-pointer"
          >
            {t.confirmClearConfirm}
          </button>
        </div>
      </div>
    </div>
  );
};
