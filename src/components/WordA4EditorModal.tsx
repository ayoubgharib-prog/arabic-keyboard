import React, { useEffect, useRef, useState } from 'react';
import {
  HARAKAT_KEYS,
  MAIN_LETTER_ROWS,
  NUMERAL_KEYS,
  SPECIAL_FORMS_KEYS,
} from '../data/keyboardLayout';
import { createDoubleShiftDetector } from '../utils/doubleShift';
import { applyLexilogosKey, cleanComposedArabicText } from '../utils/transliteration';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DiagonalCollapseIcon,
  DiagonalExpandIcon,
  ExitFullscreenIcon,
  MoonIcon,
  SaveNoteIcon,
  SunIcon,
  TrashIcon,
  UndoArrowIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './EditorIcons';

interface WordA4EditorModalProps {
  isOpen: boolean;
  text: string;
  fontSize: number;
  transliterationEnabled: boolean;
  canUndo: boolean;
  pageTheme: 'light' | 'dark';
  onTogglePageTheme: () => void;
  onChangeText: (nextText: string, nextCursor?: number) => void;
  onToggleTransliteration: () => void;
  onChangeFontSize: (delta: number) => void;
  onUndo: () => void;
  onClear: () => void;
  onCopy: () => void;
  copyStatus: 'idle' | 'copied';
  activeNoteTitle?: string;
  onSaveNote: () => void;
  saveStatus: 'idle' | 'saved';
  disableEscClose?: boolean;
  onClose: () => void;
}

export const WordA4EditorModal: React.FC<WordA4EditorModalProps> = ({
  isOpen,
  text,
  fontSize,
  transliterationEnabled,
  canUndo,
  pageTheme,
  onTogglePageTheme,
  onChangeText,
  onToggleTransliteration,
  onChangeFontSize,
  onUndo,
  onClear,
  onCopy,
  copyStatus,
  activeNoteTitle,
  onSaveNote,
  saveStatus,
  disableEscClose = false,
  onClose,
}) => {
  const [showGlassKeyboard, setShowGlassKeyboard] = useState(true);
  const [isKeyboardExpanded, setIsKeyboardExpanded] = useState(false);
  const [showExtraRow, setShowExtraRow] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const onToggleRef = useRef(onToggleTransliteration);
  onToggleRef.current = onToggleTransliteration;

  const doubleShiftRef = useRef(
    createDoubleShiftDetector(() => {
      onToggleRef.current();
    })
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || disableEscClose) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, disableEscClose, onClose]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el || !isOpen) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(880, el.scrollHeight)}px`;
  }, [text, fontSize, isOpen]);

  if (!isOpen) return null;

  const isDarkGlass = pageTheme === 'dark';
  const cleanText = cleanComposedArabicText(text);
  const charCount = cleanText.length;
  const wordCount = cleanText.trim() ? cleanText.trim().split(/\s+/).length : 0;

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChangeText(text + snippet);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + snippet + text.slice(end);
    onChangeText(next, start + snippet.length);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const handleBackspace = () => {
    const el = textareaRef.current;
    if (!el) {
      if (text.length > 0) onChangeText(text.slice(0, -1));
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    if (start === end && start > 0) {
      const removeCount = text.slice(start - 2, start) === 'ء\u200C' ? 2 : 1;
      const next = text.slice(0, start - removeCount) + text.slice(end);
      onChangeText(next, start - removeCount);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start - removeCount, start - removeCount);
      });
    } else if (start !== end) {
      const next = text.slice(0, start) + text.slice(end);
      onChangeText(next, start);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start, start);
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    doubleShiftRef.current.handleKeyDown(
      e.key,
      e.repeat,
      e.code,
      e.ctrlKey || e.altKey || e.metaKey
    );
    if (!transliterationEnabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (e.key.length !== 1) return;

    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const res = applyLexilogosKey(text, start, end, e.key);
    onChangeText(res.value, res.cursor);
    requestAnimationFrame(() => {
      el.setSelectionRange(res.cursor, res.cursor);
    });
  };

  const compactSpecialRow = [
    ...SPECIAL_FORMS_KEYS.slice(0, 8),
    { id: 'a4_lam_alif', arabic: 'لا', latin: 'la', title: 'لام ألف' },
    { id: 'a4_comma', arabic: '،', latin: ',', title: 'فاصلة' },
    { id: 'a4_q', arabic: '؟', latin: '?', title: 'علامة استفهام' },
  ];

  const compactExtraRow = [...HARAKAT_KEYS.slice(0, 8), ...NUMERAL_KEYS.slice(0, 10)];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#E8ECF2] dark:bg-slate-950 text-slate-900 dark:text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label="وضع ورقة A4 للكتابة"
    >
      {/* Top Document Bar */}
      <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span
            dir="ltr"
            className="font-brand brand-gradient text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 select-none"
          >
            ArabiType
          </span>
          <span className="h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            وضع ورقة A4
          </span>
          {activeNoteTitle && (
            <>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 truncate max-w-[180px] sm:max-w-[260px]">
                {activeNoteTitle}
              </span>
            </>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            {wordCount} كلمة · {charCount} حرف
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTransliteration}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              transliterationEnabled
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {transliterationEnabled ? 'العربية (Shift ×2 للإنجليزية)' : 'الإنجليزية (Shift ×2 للعربية)'}
          </button>

          {!showGlassKeyboard && (
            <button
              type="button"
              onClick={() => setShowGlassKeyboard(true)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              إظهار الكيبورد الزجاجي
            </button>
          )}

          <button
            type="button"
            onClick={onTogglePageTheme}
            title={pageTheme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع المظلم'}
            aria-label={pageTheme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع المظلم'}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
          >
            {pageTheme === 'dark' ? (
              <SunIcon className="w-4 h-4" />
            ) : (
              <MoonIcon className="w-4 h-4" />
            )}
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeFontSize(2)}
              title="تكبير الخط"
              aria-label="تكبير الخط"
              className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ZoomInIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeFontSize(-2)}
              title="تصغير الخط"
              aria-label="تصغير الخط"
              className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ZoomOutIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="تراجع"
            aria-label="تراجع"
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
          >
            <UndoArrowIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={!text}
            title="مسح الورقة"
            aria-label="مسح الورقة"
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onSaveNote}
            disabled={!text.trim() && !activeNoteTitle}
            title={
              saveStatus === 'saved'
                ? 'تم حفظ الملاحظة'
                : activeNoteTitle
                ? 'تحديث الملاحظة'
                : 'حفظ كملاحظة'
            }
            aria-label={
              saveStatus === 'saved'
                ? 'تم حفظ الملاحظة'
                : activeNoteTitle
                ? 'تحديث الملاحظة'
                : 'حفظ كملاحظة'
            }
            className={`p-2 rounded-lg border disabled:opacity-40 transition-colors shrink-0 cursor-pointer ${
              saveStatus === 'saved'
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {saveStatus === 'saved' ? (
              <CheckIcon className="w-4 h-4" />
            ) : (
              <SaveNoteIcon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCopy}
            disabled={!cleanText}
            title={copyStatus === 'copied' ? 'تم النسخ' : 'نسخ النص'}
            aria-label={copyStatus === 'copied' ? 'تم النسخ' : 'نسخ النص'}
            className={`p-2 rounded-lg text-white disabled:opacity-40 transition-colors shrink-0 cursor-pointer ${
              copyStatus === 'copied'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-blue-800 hover:bg-blue-900'
            }`}
          >
            {copyStatus === 'copied' ? (
              <CheckIcon className="w-4 h-4" />
            ) : (
              <CopyIcon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            title="الرجوع للمحرر العادي"
            aria-label="الرجوع للمحرر العادي"
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
          >
            <ExitFullscreenIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Word-like A4 Sheet Scroll Workspace with minimal negative edge margins */}
      <div
        className={`flex-1 overflow-y-auto px-2 sm:px-4 pt-2 sm:pt-3 ${
          showGlassKeyboard ? (isKeyboardExpanded ? 'pb-[390px]' : 'pb-[300px]') : 'pb-6'
        }`}
      >
        <div className="mx-auto w-full max-w-[1040px] min-h-[1123px] bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-800 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.14)] dark:shadow-[0_16px_44px_-12px_rgba(0,0,0,0.5)] rounded-sm px-4 sm:px-8 py-5 sm:py-7 transition-colors">
          <textarea
            ref={textareaRef}
            dir="rtl"
            data-arabic-kb-native="true"
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            onKeyDown={handleKeyDown}
            onKeyUp={(e) =>
              doubleShiftRef.current.handleKeyUp(
                e.key,
                e.code,
                e.ctrlKey || e.altKey || e.metaKey
              )
            }
            onBlur={() => doubleShiftRef.current.reset()}
            style={{ fontSize: `${fontSize}px` }}
            placeholder={
              transliterationEnabled
                ? 'اكتب هنا مباشرة باستخدام لوحة المفاتيح الإنجليزية أو اللوحة البصرية — اضغط Shift مرتين للتبديل للإنجليزية...'
                : 'الكتابة الآن بالإنجليزية — اضغط Shift مرتين للعودة إلى العربية...'
            }
            className="w-full min-h-[960px] bg-transparent text-slate-900 dark:text-slate-100 leading-[1.85] outline-none resize-none placeholder:text-slate-300 dark:placeholder:text-slate-600 placeholder:text-base"
          />
        </div>
      </div>

      {/* Floating / Full-Width Docked Glassmorphic Visual Keyboard */}
      {showGlassKeyboard && (
        <div
          className={`fixed z-[60] transition-all duration-150 ${
            isKeyboardExpanded
              ? 'bottom-0 left-0 right-0 w-full rounded-t-2xl rounded-b-none px-4 sm:px-6 py-4'
              : 'bottom-4 left-1/2 -translate-x-1/2 w-[min(880px,calc(100vw-24px))] rounded-2xl p-3 sm:p-4'
          }`}
          style={{
            backdropFilter: 'blur(26px) saturate(185%)',
            WebkitBackdropFilter: 'blur(26px) saturate(185%)',
            background: isDarkGlass ? 'rgba(15, 23, 42, 0.78)' : 'rgba(248, 250, 252, 0.76)',
            border: isDarkGlass
              ? '1px solid rgba(255, 255, 255, 0.16)'
              : '1px solid rgba(255, 255, 255, 0.85)',
            boxShadow: isDarkGlass
              ? '0 24px 60px -12px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
              : '0 24px 60px -12px rgba(15, 23, 42, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          }}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b ${
              isDarkGlass ? 'border-white/10 text-slate-200' : 'border-slate-900/10 text-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                dir="ltr"
                className="font-brand text-sm font-extrabold tracking-tight whitespace-nowrap select-none"
                style={{
                  background: isDarkGlass
                    ? 'linear-gradient(135deg, #60a5fa 0%, #818cf8 48%, #fb7185 100%)'
                    : 'linear-gradient(135deg, #1d4ed8 0%, #4f46e5 48%, #be123c 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                ArabiType
              </span>
              <span
                className={`h-3.5 w-px ${isDarkGlass ? 'bg-white/15' : 'bg-slate-900/15'}`}
                aria-hidden="true"
              />
              <span className="text-xs font-semibold">لوحة المفاتيح الزجاجية</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowExtraRow((prev) => !prev)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showExtraRow
                    ? 'bg-blue-700 text-white border-transparent'
                    : isDarkGlass
                    ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                    : 'bg-white/70 text-slate-700 border-slate-300/60 hover:bg-white'
                }`}
              >
                التشكيل والأرقام
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setIsKeyboardExpanded((prev) => !prev)}
                title={isKeyboardExpanded ? 'تصغير لوحة المفاتيح' : 'تكبير لوحة المفاتيح لملء الشاشة'}
                aria-label={isKeyboardExpanded ? 'تصغير لوحة المفاتيح' : 'تكبير لوحة المفاتيح لملء الشاشة'}
                className={`p-1.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                  isDarkGlass
                    ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                    : 'bg-white/70 text-slate-700 border-slate-300/60 hover:bg-white'
                }`}
              >
                {isKeyboardExpanded ? (
                  <DiagonalCollapseIcon className="w-3.5 h-3.5" />
                ) : (
                  <DiagonalExpandIcon className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowGlassKeyboard(false)}
                title="إغلاق الكيبورد"
                aria-label="إغلاق الكيبورد"
                className={`p-1.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                  isDarkGlass
                    ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                    : 'bg-white/70 text-slate-700 border-slate-300/60 hover:bg-white'
                }`}
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            {[...MAIN_LETTER_ROWS, compactSpecialRow, ...(showExtraRow ? [compactExtraRow] : [])].map(
              (row, rIdx) => (
                <div key={rIdx} className="flex flex-wrap justify-center gap-1.5">
                  {row.map((keyDef) => {
                    const glyph = keyDef.isDiacritic ? `\u25CC${keyDef.arabic}` : keyDef.arabic;
                    return (
                      <button
                        key={keyDef.id}
                        type="button"
                        title={keyDef.title}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => insertAtCursor(keyDef.arabic)}
                        className={`${
                          isKeyboardExpanded ? 'flex-1 min-w-[44px] h-[52px]' : 'min-w-[40px] h-[44px]'
                        } px-1.5 rounded-lg flex flex-col items-center justify-center transition-all duration-100 active:translate-y-px cursor-pointer ${
                          isDarkGlass
                            ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-slate-100 shadow-[0_2px_6px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)]'
                            : 'bg-white/75 hover:bg-white border border-white/90 text-slate-900 shadow-[0_2px_6px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
                        }`}
                      >
                        {keyDef.latin && (
                          <span
                            dir="ltr"
                            className={`font-mono-code text-[9px] leading-none mb-0.5 ${
                              isDarkGlass ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {keyDef.latin}
                          </span>
                        )}
                        <span
                          className={`${
                            isKeyboardExpanded ? 'text-[19px]' : 'text-[17px]'
                          } leading-none font-semibold ${
                            isDarkGlass ? 'text-white' : 'text-rose-900'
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
                  isDarkGlass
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
                className={`h-9 flex-1 max-w-[280px] rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isDarkGlass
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
                  isDarkGlass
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
    </div>
  );
};
