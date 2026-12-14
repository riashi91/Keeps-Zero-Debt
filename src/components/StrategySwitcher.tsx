import React from 'react';
import { TRANSLATIONS } from '../i18n';
import { Language, PayoffStrategy } from '../types';

interface StrategySwitcherProps {
  lang: Language;
  strategy: PayoffStrategy;
  onChange: (strategy: PayoffStrategy) => void;
}

export const StrategySwitcher: React.FC<StrategySwitcherProps> = ({
  lang,
  strategy,
  onChange,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="space-y-2">
      <div
        role="tablist"
        aria-label={t.breakdownStrategy}
        className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#141720] p-1 border border-white/8"
      >
        <button
          type="button"
          role="tab"
          aria-selected={strategy === 'snowball'}
          onClick={() => onChange('snowball')}
          className={`min-h-[44px] rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold tracking-wide uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
            strategy === 'snowball'
              ? 'bg-[#1D2230] text-white border border-emerald-400/75 shadow-[0_0_20px_-6px_rgba(52,211,153,0.45)]'
              : 'bg-transparent text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <span>{t.strategySnowball}</span>
          <span aria-hidden="true">❄️</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={strategy === 'avalanche'}
          onClick={() => onChange('avalanche')}
          className={`min-h-[44px] rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold tracking-wide uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
            strategy === 'avalanche'
              ? 'bg-[#1D2230] text-white border border-emerald-400/75 shadow-[0_0_20px_-6px_rgba(52,211,153,0.45)]'
              : 'bg-transparent text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <span>{t.strategyAvalanche}</span>
          <span aria-hidden="true">⚡</span>
        </button>
      </div>

      <p className="text-center text-xs text-slate-400 px-2">
        {strategy === 'snowball' ? t.strategySnowballHint : t.strategyAvalancheHint}
      </p>
    </div>
  );
};
