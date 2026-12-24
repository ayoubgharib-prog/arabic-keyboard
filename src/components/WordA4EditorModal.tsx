import React, { useEffect, useRef, useState } from 'react';
import {
  HARAKAT_KEYS,
  MAIN_LETTER_ROWS,
  NUMERAL_KEYS,
  SPECIAL_FORMS_KEYS,
} from '../data/keyboardLayout';
import { cleanComposedArabicText } from '../utils/transliteration';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DiagonalCollapseIcon,
  DiagonalExpandIcon,
  ExitFullscreenIcon,
  SaveNoteIcon,
  SelectAllIcon,
  TrashIcon,
  UndoArrowIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './EditorIcons';
import { FontPickerDropdown } from './FontPickerDropdown';
import { RichArabicEditor, RichArabicEditorHandle } from './RichArabicEditor';

interface WordA4EditorModalProps {
  isOpen: boolean;
  richHtml: string;
  plainText: string;
  fontSize: number;
  activeFont: string;
  transliterationEnabled: boolean;
  canUndo: boolean;
  pageTheme: 'light' | 'dark';
  onChangeHtml: (nextHtml: string) => void;
  onChangeActiveFont: (fontFamily: string) => void;
  onToggleTransliteration: () => void;
  onChangeFontSize: (delta: number) => void;
  onUndo: () => void;
  onClear: () => void;
  onNotifyCopied: () => void;
  copyStatus: 'idle' | 'copied';
  activeNoteTitle?: string;
  onSaveNote: () => void;
  saveStatus: 'idle' | 'saved';
  disableEscClose?: boolean;
  onClose: () => void;
}

export const WordA4EditorModal: React.FC<WordA4EditorModalProps> = ({
  isOpen,
  richHtml,
  plainText,
  fontSize,
  activeFont,
  transliterationEnabled,
  canUndo,
  pageTheme,
  onChangeHtml,
  onChangeActiveFont,
  onToggleTransliteration,
  onChangeFontSize,
  onUndo,
  onClear,
  onNotifyCopied,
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
  const [hasSelection, setHasSelection] = useState(false);
  const richEditorRef = useRef<RichArabicEditorHandle>(null);

  useEffect(() => {
    if (!isOpen) {
      setHasSelection(false);
      return;
    }
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      richEditorRef.current?.focus();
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

  if (!isOpen) return null;

  const isDarkGlass = pageTheme === 'dark';
  const cleanText = cleanComposedArabicText(plainText);
  const charCount = cleanText.length;
  const wordCount = cleanText.trim() ? cleanText.trim().split(/\s+/).length : 0;

  const insertAtCursor = (snippet: string) => {
    richEditorRef.current?.insertText(snippet);
  };

  const handleBackspace = () => {
    richEditorRef.current?.backspace();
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
      className="fixed inset-0 z-50 flex flex-col bg-[#dcd5c9] dark:bg-[#1e1b18] text-[var(--ink)] transition-colors duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="وضع ورقة A4 للكتابة"
    >
      {/* Top Document Bar */}
      <header className="bg-[var(--panel)]/95 backdrop-blur-sm border-b border-[var(--hairline)] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span
            dir="ltr"
            className="font-brand brand-gradient text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 select-none"
          >
            ArabiType
          </span>
          <span className="h-4 w-px bg-[var(--hairline)]" aria-hidden="true" />
          <span className="text-sm font-bold text-[var(--ink)] whitespace-nowrap shrink-0">
            وضع ورقة A4
          </span>
          {activeNoteTitle && (
            <>
              <span className="text-[var(--muted)]" aria-hidden="true">·</span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--accent)] truncate max-w-[180px] sm:max-w-[260px]">
                {activeNoteTitle}
              </span>
            </>
          )}
          <span className="text-xs text-[var(--muted)] tabular-nums whitespace-nowrap shrink-0">
            {wordCount} كلمة · {charCount} حرف
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTransliteration}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              transliterationEnabled
                ? 'bg-[var(--accent)]/12 text-[var(--accent)] border-[var(--accent)]/35'
                : 'bg-[var(--key)] text-[var(--muted)] border-[var(--hairline)] hover:text-[var(--ink)]'
            }`}
          >
            {transliterationEnabled ? 'العربية (Shift ×2 للإنجليزية)' : 'الإنجليزية (Shift ×2 للعربية)'}
          </button>

          {!showGlassKeyboard && (
            <button
              type="button"
              onClick={() => setShowGlassKeyboard(true)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg wall-key whitespace-nowrap shrink-0 cursor-pointer"
            >
              إظهار الكيبورد الزجاجي
            </button>
          )}

          <FontPickerDropdown
            activeFont={activeFont}
            onSelectFont={(font) => {
              onChangeActiveFont(font);
              richEditorRef.current?.applyFont(font);
            }}
            compact
          />

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeFontSize(2)}
              title="تكبير الخط"
              aria-label="تكبير الخط"
              className="p-2 rounded-lg wall-key cursor-pointer"
            >
              <ZoomInIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeFontSize(-2)}
              title="تصغير الخط"
              aria-label="تصغير الخط"
              className="p-2 rounded-lg wall-key cursor-pointer"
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
            className="p-2 rounded-lg wall-key disabled:opacity-40 shrink-0 cursor-pointer"
          >
            <UndoArrowIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={!plainText}
            title="مسح الورقة"
            aria-label="مسح الورقة"
            className="p-2 rounded-lg wall-key !text-rose-700 dark:!text-rose-400 disabled:opacity-40 shrink-0 cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onSaveNote}
            disabled={!plainText.trim() && !activeNoteTitle}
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
            className={`p-2 rounded-lg disabled:opacity-40 transition-colors shrink-0 cursor-pointer ${
              saveStatus === 'saved'
                ? 'bg-emerald-600 border border-emerald-600 text-white'
                : 'wall-key'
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
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => richEditorRef.current?.selectAll()}
            disabled={!plainText}
            title="تحديد الكل"
            aria-label="تحديد الكل"
            className="p-2 rounded-lg wall-key disabled:opacity-40 shrink-0 cursor-pointer"
          >
            <SelectAllIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={async () => {
              const copied = await richEditorRef.current?.copySelection();
              if (copied) onNotifyCopied();
            }}
            disabled={!hasSelection}
            title={copyStatus === 'copied' ? 'تم النسخ' : 'نسخ النص المظلل'}
            aria-label={copyStatus === 'copied' ? 'تم النسخ' : 'نسخ النص المظلل'}
            className={`p-2 rounded-lg disabled:opacity-40 transition-colors shrink-0 cursor-pointer ${
              copyStatus === 'copied'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-600'
                : 'wall-btn-primary'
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
            className="p-2 rounded-lg wall-key shrink-0 cursor-pointer"
          >
            <ExitFullscreenIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Word-like A4 Sheet Scroll Workspace */}
      <div
        className={`flex-1 overflow-y-auto px-2 sm:px-4 pt-3 sm:pt-4 ${
          showGlassKeyboard ? (isKeyboardExpanded ? 'pb-[390px]' : 'pb-[300px]') : 'pb-12'
        }`}
      >
        <div className="mx-auto w-full max-w-[1040px] min-h-[1123px] wall-card rounded-sm px-4 sm:px-8 py-5 sm:py-7">
          <RichArabicEditor
            ref={richEditorRef}
            richHtml={richHtml}
            plainText={plainText}
            fontSize={fontSize}
            activeFont={activeFont}
            transliterationEnabled={transliterationEnabled}
            onChangeHtml={onChangeHtml}
            onDetectedFontChange={onChangeActiveFont}
            onSelectionChange={setHasSelection}
            onDoubleShift={onToggleTransliteration}
            minHeightPx={960}
            autoGrow
            placeholderClassName="px-0 py-0"
            placeholder={
              transliterationEnabled
                ? 'اكتب هنا مباشرة باستخدام لوحة المفاتيح الإنجليزية أو اللوحة البصرية — يمكنك تغيير الخط في أي وقت...'
                : 'الكتابة الآن بالإنجليزية — اضغط Shift مرتين للعودة إلى العربية...'
            }
            className="text-[var(--ink)] leading-[1.85]"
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
            backdropFilter: 'blur(26px) saturate(180%)',
            WebkitBackdropFilter: 'blur(26px) saturate(180%)',
            background: isDarkGlass ? 'rgba(36, 33, 29, 0.80)' : 'rgba(251, 249, 244, 0.78)',
            border: isDarkGlass
              ? '1px solid rgba(243, 238, 228, 0.14)'
              : '1px solid rgba(255, 255, 255, 0.85)',
            boxShadow: isDarkGlass
              ? '0 24px 60px -12px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.10)'
              : '0 24px 60px -12px rgba(40, 30, 20, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          }}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b ${
              isDarkGlass ? 'border-white/10 text-[#f3eee4]' : 'border-[#2b2a33]/10 text-[#2b2a33]'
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
                    ? 'wall-btn-primary'
                    : isDarkGlass
                    ? 'bg-white/10 text-[#f3eee4] border-white/15 hover:bg-white/15'
                    : 'bg-white/70 text-[#2b2a33] border-[#2b2a33]/15 hover:bg-white'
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
                    ? 'bg-white/10 text-[#f3eee4] border-white/15 hover:bg-white/15'
                    : 'bg-white/70 text-[#2b2a33] border-[#2b2a33]/15 hover:bg-white'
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
                    ? 'bg-white/10 text-[#f3eee4] border-white/15 hover:bg-white/15'
                    : 'bg-white/70 text-[#2b2a33] border-[#2b2a33]/15 hover:bg-white'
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
                            ? 'bg-white/10 hover:bg-white/18 border border-white/15 text-[#f3eee4] shadow-[0_2px_6px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)]'
                            : 'bg-[#fffdf9]/85 hover:bg-white border border-white/90 text-[#2b2a33] shadow-[0_2px_6px_rgba(40,30,20,0.10),inset_0_1px_0_rgba(255,255,255,0.95)]'
                        }`}
                      >
                        {keyDef.latin && (
                          <span
                            dir="ltr"
                            className={`font-mono-code text-[9px] leading-none mb-0.5 ${
                              isDarkGlass ? 'text-[#b3aa9b]' : 'text-[#6d665c]'
                            }`}
                          >
                            {keyDef.latin}
                          </span>
                        )}
                        <span
                          className={`${
                            isKeyboardExpanded ? 'text-[19px]' : 'text-[17px]'
                          } leading-none font-semibold ${
                            isDarkGlass ? 'text-[#f5c78b]' : 'text-rose-900'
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
