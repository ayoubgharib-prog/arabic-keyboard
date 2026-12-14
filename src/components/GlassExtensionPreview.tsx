import React, { useEffect, useRef, useState } from 'react';
import { HARAKAT_KEYS, MAIN_LETTER_ROWS, NUMERAL_KEYS, SPECIAL_FORMS_KEYS } from '../data/keyboardLayout';
import { createDoubleShiftDetector } from '../utils/doubleShift';
import { applyLexilogosKey } from '../utils/transliteration';

export type ExtensionMode = 'visual' | 'transliterate' | 'disabled';

interface GlassExtensionPreviewProps {
  pageTheme: 'light' | 'dark';
}

export const GlassExtensionPreview: React.FC<GlassExtensionPreviewProps> = ({ pageTheme }) => {
  const [extMode, setExtMode] = useState<ExtensionMode>('visual');
  const [glassTheme, setGlassTheme] = useState<'light' | 'dark'>(pageTheme);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [showExtra, setShowExtra] = useState(false);
  const [sandboxText, setSandboxText] = useState('مرحبا بكم في تجربة لوحة المفاتيح الزجاجية');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setGlassTheme(pageTheme);
  }, [pageTheme]);

  const isDark = glassTheme === 'dark';

  const insertAtCursor = (char: string) => {
    const el = inputRef.current;
    if (!el) {
      setSandboxText((prev) => prev + char);
      return;
    }
    const start = el.selectionStart ?? sandboxText.length;
    const end = el.selectionEnd ?? sandboxText.length;
    const next = sandboxText.slice(0, start) + char + sandboxText.slice(end);
    setSandboxText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  };

  const handleBackspace = () => {
    const el = inputRef.current;
    if (!el) {
      setSandboxText((prev) => prev.slice(0, -1));
      return;
    }
    const start = el.selectionStart ?? sandboxText.length;
    const end = el.selectionEnd ?? sandboxText.length;
    if (start === end && start > 0) {
      const next = sandboxText.slice(0, start - 1) + sandboxText.slice(end);
      setSandboxText(next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start - 1, start - 1);
      });
    } else if (start !== end) {
      const next = sandboxText.slice(0, start) + sandboxText.slice(end);
      setSandboxText(next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start, start);
      });
    }
  };

  const doubleShiftRef = useRef(
    createDoubleShiftDetector(() => {
      setExtMode((prev) => (prev === 'transliterate' ? 'disabled' : 'transliterate'));
      setShowKeyboard(false);
    })
  );

  const handlePhysicalKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    doubleShiftRef.current.handleKeyDown(
      e.key,
      e.repeat,
      e.code,
      e.ctrlKey || e.altKey || e.metaKey
    );
    if (extMode !== 'transliterate') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (e.key.length !== 1) return;

    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart ?? sandboxText.length;
    const end = el.selectionEnd ?? sandboxText.length;
    const result = applyLexilogosKey(sandboxText, start, end, e.key);
    setSandboxText(result.value);
    requestAnimationFrame(() => {
      el.setSelectionRange(result.cursor, result.cursor);
    });
  };

  const compactSpecialRow = [
    ...SPECIAL_FORMS_KEYS.slice(0, 8),
    { id: 'ext_comma', arabic: '،', latin: ',', title: 'فاصلة' },
    { id: 'ext_q', arabic: '؟', latin: '?', title: 'علامة استفهام' },
  ];

  const compactExtraRow = [
    ...HARAKAT_KEYS.slice(0, 8),
    ...NUMERAL_KEYS.slice(0, 10),
  ];

  const modeDescriptions: Record<ExtensionMode, string> = {
    visual: 'الوضع الأول نشط: اضغط داخل حقل النص لإظهار لوحة المفاتيح الزجاجية والكتابة باللمس أو الفأرة.',
    transliterate: 'الوضع الثاني نشط: اكتب مباشرة بلوحة مفاتيحك الإنجليزية داخل الحقل وسيتم التحويل تلقائياً إلى العربية.',
    disabled: 'الوضع الثالث نشط: الإضافة معطّلة تماماً والكتابة تتم بشكل طبيعي دون تدخل.',
  };

  return (
    <section id="extension-preview" className="py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            معاينة تفاعلية لإضافة المتصفح
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            جرّب أوضاع الإضافة الثلاثة داخل هذا النموذج المحاكي لصفحات الويب، وعاين التصميم الزجاجي العصري للوحة المفاتيح العائمة قبل تحميلها.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-slate-200/80 dark:bg-slate-800 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => {
                setExtMode('visual');
                setShowKeyboard(true);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                extMode === 'visual'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              1. اللوحة البصرية
            </button>
            <button
              type="button"
              onClick={() => {
                setExtMode('transliterate');
                setShowKeyboard(false);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                extMode === 'transliterate'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              2. التحويل المباشر
            </button>
            <button
              type="button"
              onClick={() => {
                setExtMode('disabled');
                setShowKeyboard(false);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                extMode === 'disabled'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              3. تعطيل الإضافة
            </button>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-200/80 dark:bg-slate-800 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setGlassTheme('light')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isDark
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              زجاجي فاتح
            </button>
            <button
              type="button"
              onClick={() => setGlassTheme('dark')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              زجاجي داكن
            </button>
          </div>
        </div>
      </div>

      <div
        className={`rounded-2xl border overflow-hidden transition-colors duration-200 ${
          isDark
            ? 'glass-sandbox-backdrop-dark border-slate-800'
            : 'glass-sandbox-backdrop border-slate-200'
        }`}
      >
        <div
          className={`px-5 py-3 border-b flex items-center justify-between gap-4 text-xs ${
            isDark
              ? 'border-white/10 bg-slate-900/50 text-slate-300'
              : 'border-slate-900/10 bg-white/60 text-slate-600'
          }`}
        >
          <span className="font-medium truncate">{modeDescriptions[extMode]}</span>
          <span dir="ltr" className="font-mono-code text-[11px] opacity-75 whitespace-nowrap shrink-0">
            example-site.com
          </span>
        </div>

        <div className="p-5 sm:p-8 flex flex-col items-center gap-6">
          <div className="w-full max-w-2xl">
            <label
              htmlFor="extension-sandbox-input"
              className={`block text-xs font-semibold mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              حقل نص تجريبي (اضغط هنا لتفعيل الإضافة)
            </label>
            <textarea
              id="extension-sandbox-input"
              ref={inputRef}
              rows={3}
              data-arabic-kb-native="true"
              value={sandboxText}
              onChange={(e) => setSandboxText(e.target.value)}
              onFocus={() => {
                if (extMode === 'visual') setShowKeyboard(true);
              }}
              onClick={() => {
                if (extMode === 'visual') setShowKeyboard(true);
              }}
              onKeyDown={handlePhysicalKeyDown}
              onKeyUp={(e) =>
                doubleShiftRef.current.handleKeyUp(
                  e.key,
                  e.code,
                  e.ctrlKey || e.altKey || e.metaKey
                )
              }
              onBlur={() => doubleShiftRef.current.reset()}
              placeholder={
                extMode === 'transliterate'
                  ? 'اكتب بالإنجليزية هنا مثل: slm ou mrHba (اضغط Shift مرتين للإنجليزية)...'
                  : 'اكتب هنا باستخدام لوحة المفاتيح الزجاجية أو اضغط Shift مرتين للتبديل للعربية...'
              }
              className={`w-full rounded-xl px-4 py-3 text-base leading-relaxed resize-none outline-none transition-all ${
                isDark
                  ? 'bg-slate-950/65 text-slate-100 border border-white/15 focus:border-blue-400/70 placeholder:text-slate-500'
                  : 'bg-white/85 text-slate-900 border border-slate-300/80 focus:border-blue-700 placeholder:text-slate-400'
              }`}
            />
          </div>

          {extMode === 'visual' && showKeyboard && (
            <div
              className="w-full max-w-4xl rounded-2xl p-3.5 sm:p-4 transition-all duration-200"
              style={{
                backdropFilter: 'blur(26px) saturate(185%)',
                WebkitBackdropFilter: 'blur(26px) saturate(185%)',
                background: isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.62)',
                border: isDark
                  ? '1px solid rgba(255, 255, 255, 0.16)'
                  : '1px solid rgba(255, 255, 255, 0.85)',
                boxShadow: isDark
                  ? '0 24px 60px -12px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
                  : '0 24px 60px -12px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
              }}
            >
              <div
                className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b ${
                  isDark ? 'border-white/10 text-slate-200' : 'border-slate-900/10 text-slate-800'
                }`}
              >
                <span className="text-xs font-semibold">
                  لوحة المفاتيح الزجاجية — معاينة الإضافة
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowExtra((prev) => !prev)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showExtra
                        ? 'bg-blue-700 text-white border-transparent'
                        : isDark
                        ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                        : 'bg-white/70 text-slate-700 border-slate-300/60 hover:bg-white'
                    }`}
                  >
                    التشكيل والأرقام
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowKeyboard(false)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                        : 'bg-white/70 text-slate-700 border-slate-300/60 hover:bg-white'
                    }`}
                  >
                    إخفاء
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                {[...MAIN_LETTER_ROWS, compactSpecialRow, ...(showExtra ? [compactExtraRow] : [])].map(
                  (row, rIdx) => (
                    <div key={rIdx} className="flex flex-wrap justify-center gap-1.5">
                      {row.map((keyDef) => {
                        const glyph = keyDef.isDiacritic
                          ? `\u25CC${keyDef.arabic}`
                          : keyDef.arabic;
                        return (
                          <button
                            key={keyDef.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => insertAtCursor(keyDef.arabic)}
                            className={`min-w-[40px] h-[44px] px-1.5 rounded-lg flex flex-col items-center justify-center transition-all duration-100 active:translate-y-px cursor-pointer ${
                              isDark
                                ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-slate-100 shadow-[0_2px_6px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)]'
                                : 'bg-white/75 hover:bg-white border border-white/90 text-slate-900 shadow-[0_2px_6px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
                            }`}
                          >
                            {keyDef.latin && (
                              <span
                                dir="ltr"
                                className={`font-mono-code text-[9px] leading-none mb-0.5 ${
                                  isDark ? 'text-slate-400' : 'text-slate-500'
                                }`}
                              >
                                {keyDef.latin}
                              </span>
                            )}
                            <span
                              className={`text-[17px] leading-none font-semibold ${
                                isDark ? 'text-white' : 'text-rose-900'
                              }`}
                            >
                              {glyph}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )
                )}

                <div className="flex items-center justify-center gap-2 pt-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertAtCursor('\n')}
                    className={`h-9 px-4 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-slate-100'
                        : 'bg-white/75 hover:bg-white border border-white/90 text-slate-800'
                    }`}
                  >
                    سطر جديد
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertAtCursor(' ')}
                    className={`h-9 flex-1 max-w-[260px] rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isDark
                        ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-slate-100'
                        : 'bg-white/75 hover:bg-white border border-white/90 text-slate-800'
                    }`}
                  >
                    مسافة
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleBackspace}
                    className={`h-9 px-4 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/25 text-rose-100'
                        : 'bg-rose-50/80 hover:bg-rose-100 border border-rose-200 text-rose-900'
                    }`}
                  >
                    مسح
                  </button>
                </div>
              </div>
            </div>
          )}

          {extMode === 'visual' && !showKeyboard && (
            <button
              type="button"
              onClick={() => setShowKeyboard(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-white/85 text-slate-900 border border-slate-300 hover:bg-white transition-colors cursor-pointer"
            >
              إعادة إظهار اللوحة الزجاجية
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
