import React, { useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { DEBT_TEMPLATES } from '../data/defaults';
import { useSafeModal } from '../hooks/useSafeModal';
import { TRANSLATIONS } from '../i18n';
import { Language, PayoffSimulationSummary, PayoffStrategy } from '../types';
import { formatUAH, getLocalizedDebtName, pluralizeMonths } from '../utils/calculations';

interface ShareModalProps {
  lang: Language;
  isOpen: boolean;
  summary: PayoffSimulationSummary;
  strategy: PayoffStrategy;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  lang,
  isOpen,
  summary,
  strategy,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const { showBackdropHint, handleBackdropMouseDown, handleBackdropClick } = useSafeModal(
    isOpen,
    onClose
  );
  const [copiedType, setCopiedType] = useState<'link' | 'text' | null>(null);

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const strategyLabel =
    strategy === 'snowball' ? `${t.strategySnowball} ❄️` : `${t.strategyAvalanche} ⚡`;

  const summaryText = summary.priorityDebt
    ? lang === 'en'
      ? `My Keeps: Zero Debt plan (${strategyLabel}):\n🎯 Goal #1: ${
          t.debtTypes[summary.priorityDebt.debt.type].shortLabel
        } ${getLocalizedDebtName(summary.priorityDebt.debt, lang)} — paid off in ${
          summary.priorityDebt.monthsToPayoff
        } ${pluralizeMonths(summary.priorityDebt.monthsToPayoff, lang)}!\n💳 Total debt: ${formatUAH(
          summary.totalDebtBalance
        )}\n📊 Monthly minimum: ${formatUAH(
          summary.totalMonthlyMinimum
        )}\n🏁 Debt-free by: ${summary.overallDebtFreeDateLabel}\n\nBuild your plan: ${shareUrl}`
      : `Мій план Keeps: Zero Debt (${strategyLabel}):\n🎯 Ціль №1: ${
          t.debtTypes[summary.priorityDebt.debt.type].shortLabel
        } ${summary.priorityDebt.debt.name} — закрию за ${
          summary.priorityDebt.monthsToPayoff
        } ${pluralizeMonths(summary.priorityDebt.monthsToPayoff, lang)}!\n💳 Загальний борг: ${formatUAH(
          summary.totalDebtBalance
        )}\n📊 Щомісячний мінімум: ${formatUAH(
          summary.totalMonthlyMinimum
        )}\n🏁 Повністю без боргів: ${summary.overallDebtFreeDateLabel}\n\nСклади свій план тут: ${shareUrl}`
    : lang === 'en'
    ? `My Keeps: Zero Debt monthly minimum: ${formatUAH(
        summary.totalMonthlyMinimum
      )} (and 0 ₴ debt! 🎉)\nTrack your budget: ${shareUrl}`
    : `Мій щомісячний фінансовий мінімум у Keeps: Zero Debt: ${formatUAH(
        summary.totalMonthlyMinimum
      )} (і 0 ₴ боргів! 🎉)\nСклади свій бюджет тут: ${shareUrl}`;

  const handleCopy = async (text: string, type: 'link' | 'text') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Keeps: Zero Debt',
          text: summaryText,
          url: shareUrl,
        });
      } catch {
        // Cancelled
      }
    } else {
      handleCopy(summaryText, 'text');
    }
  };

  const handleDownloadStoryImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F1117';
    ctx.fillRect(0, 0, 1080, 1920);

    const grad = ctx.createLinearGradient(90, 320, 990, 1020);
    grad.addColorStop(0, '#E11D48');
    grad.addColorStop(0.5, '#F97316');
    grad.addColorStop(1, '#7C3AED');

    ctx.beginPath();
    ctx.roundRect(90, 340, 900, 620, 48);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 34px sans-serif';
    ctx.fillText(`KEEPS:ZERO DEBT · ${t.storyCanvasTitle}`, 90, 220);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px sans-serif';
    ctx.fillText(`${t.storyCanvasStrategy} ${strategyLabel}`, 90, 290);

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '700 32px sans-serif';
    if (summary.priorityDebt) {
      const tpl = DEBT_TEMPLATES[summary.priorityDebt.debt.type];
      const shortLbl = t.debtTypes[summary.priorityDebt.debt.type].shortLabel;
      ctx.fillText(t.storyCanvasGoal1, 150, 440);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 58px sans-serif';
      ctx.fillText(`${tpl.emoji} ${shortLbl} ${summary.priorityDebt.debt.name}`, 150, 525);
      ctx.font = '800 96px sans-serif';
      ctx.fillText(formatUAH(summary.priorityDebt.debt.balance), 150, 665);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '700 36px sans-serif';
      ctx.fillText(
        t.shareCloseIn(
          summary.priorityDebt.monthsToPayoff,
          pluralizeMonths(summary.priorityDebt.monthsToPayoff, lang),
          summary.priorityDebt.payoffDateLabel
        ),
        150,
        880
      );
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 72px sans-serif';
      ctx.fillText(t.heroTitleNoDebts, 150, 620);
    }

    ctx.beginPath();
    ctx.roundRect(90, 1020, 900, 460, 44);
    ctx.fillStyle = '#181B23';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 32px sans-serif';
    ctx.fillText(t.storyCanvasMinTitle, 150, 1110);

    ctx.fillStyle = '#34D399';
    ctx.font = '800 84px sans-serif';
    ctx.fillText(formatUAH(summary.totalMonthlyMinimum), 150, 1220);

    ctx.fillStyle = '#FB7185';
    ctx.font = '700 36px sans-serif';
    ctx.fillText(`${t.storyCanvasDebts} ${formatUAH(summary.totalDebtMonthlyWithExtra)}`, 150, 1320);

    ctx.fillStyle = '#FCD34D';
    ctx.fillText(
      `${t.storyCanvasExpenses} ${formatUAH(summary.totalMandatoryExpenses)}`,
      150,
      1385
    );

    ctx.fillStyle = '#64748B';
    ctx.font = '600 30px sans-serif';
    ctx.fillText(`${t.storyCanvasFinish} ${summary.overallDebtFreeDateLabel}`, 150, 1580);

    const link = document.createElement('a');
    link.download = 'keeps-zero-debt-story.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.shareTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#161922] border border-white/12 p-5 pb-7 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-white/20 mx-auto" />

        {showBackdropHint && (
          <div className="rounded-xl bg-white/10 border border-white/20 px-3 py-1.5 text-center text-[11px] font-semibold text-slate-200 animate-pulse">
            {t.backdropHint}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white">{t.shareTitle}</h2>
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

        {/* Story Card Preview */}
        <div className="rounded-3xl bg-gradient-to-br from-[#E11D48] via-[#F97316] to-[#7C3AED] p-5 border border-white/20 shadow-xl space-y-3">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/85">
            <span>Keeps: Zero Debt</span>
            <span>{strategyLabel}</span>
          </div>

          {summary.priorityDebt ? (
            <div>
              <div className="text-xs font-semibold text-white/85">{t.shareGoal1}</div>
              <div className="text-lg font-extrabold text-white">
                {DEBT_TEMPLATES[summary.priorityDebt.debt.type].emoji}{' '}
                {t.debtTypes[summary.priorityDebt.debt.type].shortLabel}{' '}
                {getLocalizedDebtName(summary.priorityDebt.debt, lang)}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                {formatUAH(summary.priorityDebt.debt.balance)}
              </div>
              <div className="mt-1 text-xs font-semibold text-amber-200">
                {t.shareCloseIn(
                  summary.priorityDebt.monthsToPayoff,
                  pluralizeMonths(summary.priorityDebt.monthsToPayoff, lang),
                  summary.priorityDebt.payoffDateLabel
                )}
              </div>
            </div>
          ) : (
            <div className="text-xl font-extrabold text-white">{t.shareAllClosed}</div>
          )}

          <div className="rounded-2xl bg-black/25 backdrop-blur-sm border border-white/15 p-3 flex items-center justify-between text-xs text-white">
            <div>
              <div className="text-white/75">{t.shareMonthlyMin}</div>
              <div className="text-base font-extrabold tabular-nums">
                {formatUAH(summary.totalMonthlyMinimum)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-white/75">{t.shareDebtFree}</div>
              <div className="text-sm font-bold">{summary.overallDebtFreeDateLabel}</div>
            </div>
          </div>
        </div>

        {/* Share Actions */}
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadStoryImage}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-105 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {t.downloadStoryBtn}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleCopy(shareUrl, 'link')}
              className="min-h-[44px] rounded-xl bg-[#0F1117] hover:bg-white/8 border border-white/12 text-xs font-bold text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedType === 'link' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">{t.linkCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-slate-400" />
                  <span>{t.copyLink}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy(summaryText, 'text')}
              className="min-h-[44px] rounded-xl bg-[#0F1117] hover:bg-white/8 border border-white/12 text-xs font-bold text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedType === 'text' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">{t.summaryCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-slate-400" />
                  <span>{t.copySummary}</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full min-h-[44px] rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            {t.nativeShareBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
