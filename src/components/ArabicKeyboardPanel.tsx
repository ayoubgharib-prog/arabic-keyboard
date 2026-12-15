import React, { useState } from 'react';
import {
  HARAKAT_KEYS,
  KeyDef,
  MAIN_LETTER_ROWS,
  NUMERAL_KEYS,
  PUNCTUATION_AND_EXTENDED_KEYS,
  SPECIAL_FORMS_KEYS,
} from '../data/keyboardLayout';

interface ArabicKeyboardPanelProps {
  onInsert: (text: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onEnter: () => void;
}

export const ArabicKeyboardPanel: React.FC<ArabicKeyboardPanelProps> = ({
  onInsert,
  onBackspace,
  onSpace,
  onEnter,
}) => {
  const [showLatinLabels, setShowLatinLabels] = useState(true);
  const [showNumeralsAndExtended, setShowNumeralsAndExtended] = useState(true);

  const renderKey = (keyDef: KeyDef) => {
    const displayGlyph = keyDef.isDiacritic ? `\u25CC${keyDef.arabic}` : keyDef.arabic;

    return (
      <button
        key={keyDef.id}
        type="button"
        title={keyDef.title}
        aria-label={keyDef.title}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onInsert(keyDef.arabic)}
        className="group flex flex-col items-center justify-center min-w-[42px] h-[46px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:shadow-none hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/80 active:translate-y-px active:shadow-none transition-all duration-100 select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        {showLatinLabels && (
          <span
            dir="ltr"
            className="font-mono-code text-[9.5px] leading-none text-slate-400 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 mb-0.5 h-[10px]"
          >
            {keyDef.latin || ''}
          </span>
        )}
        <span className="text-[19px] leading-none font-semibold text-rose-900 dark:text-rose-300">
          {displayGlyph}
        </span>
      </button>
    );
  };

  return (
    <div className="bg-slate-100/80 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-200/80 dark:border-slate-800">
        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
          لوحة المفاتيح العربية البصرية
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLatinLabels((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showLatinLabels
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 shadow-xs'
                : 'bg-transparent text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {showLatinLabels ? 'إخفاء المقابل الإنجليزي' : 'إظهار المقابل الإنجليزي'}
          </button>

          <button
            type="button"
            onClick={() => setShowNumeralsAndExtended((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showNumeralsAndExtended
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 shadow-xs'
                : 'bg-transparent text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {showNumeralsAndExtended ? 'إخفاء الأرقام وعلامات الترقيم' : 'إظهار الأرقام وعلامات الترقيم'}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {MAIN_LETTER_ROWS.map((row, idx) => (
          <div key={idx} className="flex flex-wrap justify-center gap-1.5">
            {row.map(renderKey)}
          </div>
        ))}

        <div className="pt-1.5 mt-0.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap justify-center gap-2.5">
          <div className="flex flex-wrap justify-center gap-1.5">
            {HARAKAT_KEYS.map(renderKey)}
          </div>
          <div className="w-px bg-slate-200 dark:bg-slate-800 hidden xl:block" aria-hidden="true" />
          <div className="flex flex-wrap justify-center gap-1.5">
            {SPECIAL_FORMS_KEYS.map(renderKey)}
          </div>
        </div>

        {showNumeralsAndExtended && (
          <div className="pt-1.5 mt-0.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-col gap-1.5">
            <div className="flex flex-wrap justify-center gap-1.5">
              {PUNCTUATION_AND_EXTENDED_KEYS.map(renderKey)}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {NUMERAL_KEYS.map(renderKey)}
            </div>
          </div>
        )}

        <div className="pt-1.5 mt-0.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onEnter}
            className="h-9 px-5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            سطر جديد
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSpace}
            className="h-9 flex-1 min-w-[160px] max-w-[360px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 active:translate-y-px transition-all whitespace-nowrap cursor-pointer"
          >
            مسافة
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
            className="h-9 px-5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-xs font-semibold text-rose-800 dark:text-rose-300 hover:bg-rose-50/60 dark:hover:bg-rose-950/50 hover:border-rose-200 dark:hover:border-rose-800 active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            مسح حرف
          </button>
        </div>
      </div>
    </div>
  );
};
