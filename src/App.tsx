import React, { useEffect, useRef, useState } from 'react';
import { ArabicKeyboardPanel } from './components/ArabicKeyboardPanel';
import { GlassExtensionPreview } from './components/GlassExtensionPreview';
import { LexilogosGuide } from './components/LexilogosGuide';
import { WordA4EditorModal } from './components/WordA4EditorModal';
import { downloadExtensionZip } from './extension/extensionFiles';
import { createDoubleShiftDetector } from './utils/doubleShift';
import { applyLexilogosKey, cleanComposedArabicText } from './utils/transliteration';

type WorkspaceTypingMode = 'transliterate' | 'visual_only' | 'disabled';
type PageTheme = 'light' | 'dark';

const STORAGE_KEY = 'arabic_keyboard_draft_v1';
const THEME_STORAGE_KEY = 'arabic_keyboard_theme_v1';

export function App() {
  const [text, setText] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pageTheme, setPageTheme] = useState<PageTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });
  const [history, setHistory] = useState<string[]>([]);
  const [typingMode, setTypingMode] = useState<WorkspaceTypingMode>('transliterate');
  const [fontSize, setFontSize] = useState<number>(22);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [downloadMessage, setDownloadMessage] = useState<string>('');
  const [isA4Mode, setIsA4Mode] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const isDark = pageTheme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, pageTheme);
    } catch {
      // Ignore storage quota issues
    }
  }, [pageTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, text);
    } catch {
      // Ignore storage quota issues
    }
  }, [text]);

  const updateTextWithHistory = (nextText: string, nextCursor?: number) => {
    setHistory((prev) => [...prev.slice(-29), text]);
    setText(nextText);
    if (nextCursor !== undefined) {
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(nextCursor, nextCursor);
        }
      });
    }
  };

  const handleInsertText = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      updateTextWithHistory(text + snippet);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const next = text.slice(0, start) + snippet + text.slice(end);
    updateTextWithHistory(next, start + snippet.length);
  };

  const handleBackspace = () => {
    const el = textareaRef.current;
    if (!el) {
      if (text.length > 0) updateTextWithHistory(text.slice(0, -1));
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    if (start === end && start > 0) {
      const removeCount = text.slice(start - 2, start) === 'ء\u200C' ? 2 : 1;
      const next = text.slice(0, start - removeCount) + text.slice(end);
      updateTextWithHistory(next, start - removeCount);
    } else if (start !== end) {
      const next = text.slice(0, start) + text.slice(end);
      updateTextWithHistory(next, start);
    }
  };

  const doubleShiftRef = useRef(
    createDoubleShiftDetector(() => {
      setTypingMode((prev) => (prev === 'transliterate' ? 'disabled' : 'transliterate'));
    })
  );

  useEffect(() => {
    if (isA4Mode) return;
    const isIsolatedInput = () => {
      const id = document.activeElement?.id;
      return id === 'extension-sandbox-input' || id === 'latin-batch-input';
    };
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (isIsolatedInput()) return;
      doubleShiftRef.current.handleKeyDown(e.key, e.repeat, e.code);
    };
    const handleWindowKeyUp = (e: KeyboardEvent) => {
      if (isIsolatedInput()) return;
      doubleShiftRef.current.handleKeyUp(e.key, e.code);
    };
    const handleWindowBlur = () => {
      doubleShiftRef.current.reset();
    };
    window.addEventListener('keydown', handleWindowKeyDown, true);
    window.addEventListener('keyup', handleWindowKeyUp, true);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      doubleShiftRef.current.reset();
      window.removeEventListener('keydown', handleWindowKeyDown, true);
      window.removeEventListener('keyup', handleWindowKeyUp, true);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isA4Mode]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (typingMode !== 'transliterate') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    if (e.key.length !== 1) return;

    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const result = applyLexilogosKey(text, start, end, e.key);
    updateTextWithHistory(result.value, result.cursor);
  };

  const handleCopy = async () => {
    const clean = cleanComposedArabicText(text);
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      const el = textareaRef.current;
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopyStatus('copied');
        setTimeout(() => setCopyStatus('idle'), 2000);
      }
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setText(prev);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleClear = () => {
    if (!text) return;
    updateTextWithHistory('', 0);
  };

  const handleSelectAll = () => {
    const el = textareaRef.current;
    if (el) {
      el.focus();
      el.setSelectionRange(0, el.value.length);
    }
  };

  const handleDownloadExtension = () => {
    downloadExtensionZip();
    setDownloadMessage('تم تحميل ملف الإضافة arabic-keyboard-extension.zip بنجاح.');
    setTimeout(() => setDownloadMessage(''), 5000);
  };

  const cleanText = cleanComposedArabicText(text);
  const charCount = cleanText.length;
  const wordCount = cleanText.trim() ? cleanText.trim().split(/\s+/).length : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#workspace"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            لوحة العربية
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            <a
              href="#workspace"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              المحرر والكيبورد
            </a>
            <a
              href="#extension-preview"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              معاينة الإضافة
            </a>
            <a
              href="#shortcuts-guide"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              دليل الاختصارات
            </a>
            <a
              href="#install-extension"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              تثبيت الإضافة
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadExtension}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-800 dark:bg-blue-700 rounded-lg hover:bg-blue-900 dark:hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              تحميل الإضافة
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6">
        {/* Main Editor & Virtual Keyboard Workspace */}
        <section id="workspace" className="py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                لوحة المفاتيح العربية الذكية
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                اكتب بالعربية مباشرة عبر الأزرار البصرية أو باستخدام لوحة مفاتيحك الإنجليزية، مع إمكانية تحميل إضافة المتصفح لاستخدام اللوحة الزجاجية أو التحويل التلقائي في أي موقع.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
              <div className="inline-flex items-center p-1 bg-slate-200/80 dark:bg-slate-800 rounded-lg gap-1">
                <button
                  type="button"
                  onClick={() => setTypingMode('transliterate')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typingMode === 'transliterate'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  تحويل الحروف الإنجليزية
                </button>
                <button
                  type="button"
                  onClick={() => setTypingMode('visual_only')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typingMode === 'visual_only'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  الكتابة بالماوس فقط
                </button>
                <button
                  type="button"
                  onClick={() => setTypingMode('disabled')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typingMode === 'disabled'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  تعطيل التحويل
                </button>
              </div>

              <div className="inline-flex items-center p-1 bg-slate-200/80 dark:bg-slate-800 rounded-lg gap-1">
                <button
                  type="button"
                  onClick={() => setPageTheme('light')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pageTheme === 'light'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  فاتح
                </button>
                <button
                  type="button"
                  onClick={() => setPageTheme('dark')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pageTheme === 'dark'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  مظلم
                </button>
              </div>
            </div>
          </div>

          {downloadMessage && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-sm text-blue-900 dark:text-blue-200">
              {downloadMessage}
            </div>
          )}

          {/* Text Display & Editing Area */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mb-5 transition-colors">
            <div className="px-4 sm:px-5 py-3 bg-slate-50/70 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!cleanText}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-800 dark:bg-blue-700 text-white hover:bg-blue-900 dark:hover:bg-blue-600 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copyStatus === 'copied' ? 'تم النسخ' : 'نسخ النص'}
                </button>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  disabled={!text}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تحديد الكل
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تراجع
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!text}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  حذف النص
                </button>
                <button
                  type="button"
                  onClick={() => setIsA4Mode(true)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تكبير · ورقة A4
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                    aria-label="تصغير الخط"
                  >
                    تصغير
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.min(34, s + 2))}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                    aria-label="تكبير الخط"
                  >
                    تكبير
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                  <span>{wordCount} كلمة</span>
                  <span aria-hidden="true">·</span>
                  <span>{charCount} حرف</span>
                </div>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              dir="rtl"
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ fontSize: `${fontSize}px` }}
              placeholder={
                typingMode === 'transliterate'
                  ? 'ابدأ الكتابة بحروف لوحة المفاتيح الإنجليزية (مثل: alslam gleykm) أو اضغط على الحروف أدناه — واضغط Shift مرتين للتبديل للإنجليزية...'
                  : 'الكتابة الآن بالإنجليزية — اضغط Shift مرتين للعودة إلى التحويل العربي...'
              }
              className="w-full px-5 py-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 leading-relaxed outline-none resize-y min-h-[140px] placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:text-base"
            />
            <div className="px-5 py-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                الوضع الحالي: {typingMode === 'transliterate' ? 'العربية (تحويل تلقائي)' : typingMode === 'visual_only' ? 'الكتابة بالماوس فقط' : 'الإنجليزية (كتابة عادية)'}
              </span>
              <span>اضغط Shift مرتين بسرعة للتبديل بين العربية والإنجليزية</span>
            </div>
          </div>

          {/* Main On-Screen Arabic Keyboard */}
          <ArabicKeyboardPanel
            onInsert={handleInsertText}
            onBackspace={handleBackspace}
            onSpace={() => handleInsertText(' ')}
            onEnter={() => handleInsertText('\n')}
          />
        </section>

        {/* Glassmorphic Browser Extension Preview & Sandbox */}
        <GlassExtensionPreview />

        {/* Lexilogos Transliteration Reference Guide */}
        <LexilogosGuide
          onSendToEditor={(converted) => {
            const prefix = text && !text.endsWith('\n') && !text.endsWith(' ') ? `${text} ` : text;
            updateTextWithHistory(prefix + converted, (prefix + converted).length);
            document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Extension Download & Installation Instructions */}
        <section id="install-extension" className="py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 mb-8 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  تحميل وتثبيت إضافة المتصفح
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                  احصل على الإضافة الكاملة لمتصفحات Chrome و Edge و Brave لتعمل في كل المواقع بثلاثة أوضاع: لوحة مفاتيح بصرية بتصميم زجاجي عند الضغط على حقل النص، أو تحويل مباشر من الإنجليزية للعربية، أو تعطيل فوري.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadExtension}
                className="px-6 py-3 text-sm font-semibold text-white bg-blue-800 dark:bg-blue-700 rounded-xl hover:bg-blue-900 dark:hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
              >
                تحميل حزمة الإضافة (.zip)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="font-mono-code text-xs font-semibold text-blue-800 dark:text-blue-400 mb-1.5">
                  01
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  تحميل وفك الضغط
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  اضغط على زر التحميل للحصول على ملف zip، ثم قم بفك الضغط عنه في مجلد ثابت على جهازك.
                </p>
              </div>

              <div>
                <div className="font-mono-code text-xs font-semibold text-blue-800 dark:text-blue-400 mb-1.5">
                  02
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  فتح صفحة الإضافات
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  افتح تبويباً جديداً وانتقل إلى الرابط{' '}
                  <span dir="ltr" className="font-mono-code text-slate-800 dark:text-slate-200">
                    chrome://extensions
                  </span>{' '}
                  وفعّل خيار وضع المطور في أعلى الصفحة.
                </p>
              </div>

              <div>
                <div className="font-mono-code text-xs font-semibold text-blue-800 dark:text-blue-400 mb-1.5">
                  03
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  تحميل المجلد
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  اختر تحميل إضافة غير مضغوطة وحدد المجلد الذي استخرجته لتظهر الإضافة فوراً في شريط المتصفح.
                </p>
              </div>

              <div>
                <div className="font-mono-code text-xs font-semibold text-blue-800 dark:text-blue-400 mb-1.5">
                  04
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  التبديل بين الأوضاع الثلاثة
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  من نافذة الإضافة اختر اللوحة الزجاجية البصرية، أو التحويل التلقائي المباشر، أو تعطيل الإضافة في أي وقت.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>لوحة المفاتيح العربية · نظام التحويل المتوافق مع Lexilogos</span>
          <span>نسخ النص [Ctrl + C] · لصق [Ctrl + V]</span>
        </div>
      </footer>

      <WordA4EditorModal
        isOpen={isA4Mode}
        text={text}
        fontSize={fontSize}
        transliterationEnabled={typingMode === 'transliterate'}
        canUndo={history.length > 0}
        pageTheme={pageTheme}
        onTogglePageTheme={() => setPageTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onChangeText={updateTextWithHistory}
        onToggleTransliteration={() =>
          setTypingMode((prev) => (prev === 'transliterate' ? 'disabled' : 'transliterate'))
        }
        onChangeFontSize={(delta) =>
          setFontSize((s) => Math.max(16, Math.min(34, s + delta)))
        }
        onUndo={handleUndo}
        onClear={handleClear}
        onCopy={handleCopy}
        copyStatus={copyStatus}
        onClose={() => setIsA4Mode(false)}
      />
    </div>
  );
}

export default App;
