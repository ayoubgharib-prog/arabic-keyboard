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
        className="wood-key group flex flex-col items-center justify-center min-w-[42px] h-[46px] px-2 rounded-lg select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {showLatinLabels && (
          <span
            dir="ltr"
            className="font-mono-code text-[9.5px] leading-none text-[#686d78] group-hover:text-[#1e1f24] dark:text-[#b3aa9b] dark:group-hover:text-white mb-0.5 h-[10px]"
          >
            {keyDef.latin || ''}
          </span>
        )}
        <span className="text-[19px] leading-none font-semibold text-rose-900 dark:text-[#f5c78b]">
          {displayGlyph}
        </span>
      </button>
    );
  };

  return (
    <div className="wood-keyboard relative z-10">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--wood-divider)]">
        <span className="text-xs sm:text-sm font-semibold text-[var(--wood-text)] dark:drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
          لوحة المفاتيح العربية البصرية
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLatinLabels((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showLatinLabels
                ? 'bg-[var(--wood-well)] text-[var(--wood-text)] border border-[var(--wood-divider)]'
                : 'bg-transparent text-[var(--wood-text-muted)] border border-transparent hover:text-[var(--wood-text)] hover:bg-[var(--wood-well)]'
            }`}
          >
            {showLatinLabels ? 'إخفاء المقابل الإنجليزي' : 'إظهار المقابل الإنجليزي'}
          </button>

          <button
            type="button"
            onClick={() => setShowNumeralsAndExtended((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showNumeralsAndExtended
                ? 'bg-[var(--wood-well)] text-[var(--wood-text)] border border-[var(--wood-divider)]'
                : 'bg-transparent text-[var(--wood-text-muted)] border border-transparent hover:text-[var(--wood-text)] hover:bg-[var(--wood-well)]'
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

        <div className="pt-2 mt-0.5 border-t border-[var(--wood-divider)] flex flex-wrap justify-center gap-2.5">
          <div className="flex flex-wrap justify-center gap-1.5">
            {HARAKAT_KEYS.map(renderKey)}
          </div>
          <div className="w-px bg-[var(--wood-divider)] hidden xl:block" aria-hidden="true" />
          <div className="flex flex-wrap justify-center gap-1.5">
            {SPECIAL_FORMS_KEYS.map(renderKey)}
          </div>
        </div>

        {showNumeralsAndExtended && (
          <div className="pt-2 mt-0.5 border-t border-[var(--wood-divider)] flex flex-col gap-1.5">
            <div className="flex flex-wrap justify-center gap-1.5">
              {PUNCTUATION_AND_EXTENDED_KEYS.map(renderKey)}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {NUMERAL_KEYS.map(renderKey)}
            </div>
          </div>
        )}

        <div className="pt-2 mt-0.5 border-t border-[var(--wood-divider)] flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onEnter}
            className="wood-key wood-key-wide h-9 px-5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            سطر جديد
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSpace}
            className="wood-key wood-key-wide h-9 flex-1 min-w-[160px] max-w-[360px] rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            مسافة
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
            className="wood-key wood-key-wide h-9 px-5 rounded-lg text-xs font-semibold !text-rose-800 dark:!text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            مسح حرف
          </button>
        </div>
      </div>
    </div>
  );
};
