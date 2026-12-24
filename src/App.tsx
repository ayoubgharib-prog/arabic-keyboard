import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArabicKeyboardPanel } from './components/ArabicKeyboardPanel';
import {
  CheckIcon,
  CopyIcon,
  ExpandFullscreenIcon,
  GoogleSearchIcon,
  SaveNoteIcon,
  SelectAllIcon,
  TrashIcon,
  UndoArrowIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './components/EditorIcons';
import { FontPickerDropdown } from './components/FontPickerDropdown';
import { LexilogosGuide } from './components/LexilogosGuide';
import { RichArabicEditor, RichArabicEditorHandle } from './components/RichArabicEditor';
import { SaveNoteDialog } from './components/SaveNoteDialog';
import { StickyNotesSection } from './components/StickyNotesSection';
import { WallBackdrop } from './components/WallBackdrop';
import { WordA4EditorModal } from './components/WordA4EditorModal';
import { DEFAULT_FONT_FAMILY } from './data/arabicFonts';
import { downloadExtensionZip } from './extension/extensionFiles';
import {
  ArabicNote,
  commitUntitledSequenceIfMatched,
  createNoteId,
  getNextUntitledTitle,
  loadSavedNotes,
  NoteColor,
  persistSavedNotes,
} from './utils/notesStorage';
import {
  ensureFontsFromHtmlLoaded,
  extractPlainTextFromHtml,
  plainTextToRichHtml,
  sanitizeRichHtml,
} from './utils/richText';
import { cleanComposedArabicText } from './utils/transliteration';

type WorkspaceTypingMode = 'transliterate' | 'visual_only' | 'disabled';
type PageTheme = 'light' | 'dark';

const STORAGE_KEY = 'arabic_keyboard_draft_v1';
const RICH_STORAGE_KEY = 'arabitype_draft_html_v1';
const THEME_STORAGE_KEY = 'arabic_keyboard_theme_v1';

export function App() {
  const [richHtml, setRichHtml] = useState<string>(() => {
    try {
      const savedRich = localStorage.getItem(RICH_STORAGE_KEY);
      if (savedRich !== null) {
        return sanitizeRichHtml(savedRich);
      }
      const legacyPlain = localStorage.getItem(STORAGE_KEY) || '';
      return legacyPlain ? plainTextToRichHtml(legacyPlain) : '';
    } catch {
      return '';
    }
  });
  const [activeFont, setActiveFont] = useState<string>(DEFAULT_FONT_FAMILY);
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
  const [hasMainSelection, setHasMainSelection] = useState<boolean>(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const [downloadMessage, setDownloadMessage] = useState<string>('');
  const [isA4Mode, setIsA4Mode] = useState<boolean>(false);
  const [notes, setNotes] = useState<ArabicNote[]>(() => loadSavedNotes());
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [noteDialog, setNoteDialog] = useState<{
    isOpen: boolean;
    mode: 'create' | 'rename';
    noteId?: string;
    suggestedTitle: string;
    initialColor: NoteColor;
  }>({
    isOpen: false,
    mode: 'create',
    suggestedTitle: '',
    initialColor: 'amber',
  });
  const mainEditorRef = useRef<RichArabicEditorHandle>(null);
  const richHtmlRef = useRef<string>(richHtml);
  richHtmlRef.current = richHtml;

  const plainText = useMemo(() => extractPlainTextFromHtml(richHtml), [richHtml]);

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
    ensureFontsFromHtmlLoaded(richHtml);
    try {
      localStorage.setItem(RICH_STORAGE_KEY, richHtml);
      localStorage.setItem(STORAGE_KEY, plainText);
    } catch {
      // Ignore storage quota issues
    }
  }, [richHtml, plainText]);

  useEffect(() => {
    persistSavedNotes(notes);
  }, [notes]);

  const handleChangeHtml = (nextHtml: string) => {
    if (nextHtml === richHtmlRef.current) return;
    setHistory((prev) => [...prev.slice(-29), richHtmlRef.current]);
    setRichHtml(nextHtml);
  };

  const handleInsertText = (snippet: string) => {
    mainEditorRef.current?.insertText(snippet);
  };

  const handleBackspace = () => {
    mainEditorRef.current?.backspace();
  };

  const triggerCopiedFeedback = () => {
    setCopyStatus('copied');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const handleCopy = async () => {
    const copied = await mainEditorRef.current?.copySelection();
    if (copied) {
      triggerCopiedFeedback();
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRichHtml(prev);
    if (!isA4Mode) {
      requestAnimationFrame(() => mainEditorRef.current?.focus());
    }
  };

  const handleClear = () => {
    if (!plainText && !richHtml) return;
    handleChangeHtml('');
    if (!isA4Mode) {
      requestAnimationFrame(() => mainEditorRef.current?.focus());
    }
  };

  const handleSelectAll = () => {
    mainEditorRef.current?.selectAll();
  };

  const handleDownloadExtension = () => {
    downloadExtensionZip();
    setDownloadMessage('تم تحميل ملف الإضافة arabic-keyboard-extension.zip بنجاح.');
    setTimeout(() => setDownloadMessage(''), 5000);
  };

  const activeNote = notes.find((n) => n.id === activeNoteId) || null;

  const triggerSavedFeedback = () => {
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const handleRequestSaveNote = () => {
    if (activeNote) {
      const now = new Date().toISOString();
      setNotes((prev) =>
        prev.map((n) =>
          n.id === activeNote.id
            ? { ...n, content: plainText, richContent: richHtml, updatedAt: now }
            : n
        )
      );
      triggerSavedFeedback();
      return;
    }

    setNoteDialog({
      isOpen: true,
      mode: 'create',
      suggestedTitle: getNextUntitledTitle(notes),
      initialColor: 'amber',
    });
  };

  const handleSaveAsNewNote = () => {
    setNoteDialog({
      isOpen: true,
      mode: 'create',
      suggestedTitle: getNextUntitledTitle(notes),
      initialColor: activeNote?.color || 'amber',
    });
  };

  const handleConfirmNoteDialog = (title: string, color: NoteColor) => {
    const now = new Date().toISOString();
    if (noteDialog.mode === 'create') {
      commitUntitledSequenceIfMatched(title);
      const newNote: ArabicNote = {
        id: createNoteId(),
        title,
        content: plainText,
        richContent: richHtml,
        color,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [newNote, ...prev]);
      setActiveNoteId(newNote.id);
      triggerSavedFeedback();
    } else if (noteDialog.mode === 'rename' && noteDialog.noteId) {
      commitUntitledSequenceIfMatched(title);
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteDialog.noteId ? { ...n, title, color, updatedAt: now } : n
        )
      );
    }
    setNoteDialog((prev) => ({ ...prev, isOpen: false }));
  };

  const handleOpenNoteInA4 = (note: ArabicNote) => {
    setActiveNoteId(note.id);
    setHistory([]);
    const nextHtml = note.richContent
      ? sanitizeRichHtml(note.richContent)
      : plainTextToRichHtml(note.content);
    ensureFontsFromHtmlLoaded(nextHtml);
    setRichHtml(nextHtml);
    setIsA4Mode(true);
  };

  const handleRenameNote = (note: ArabicNote) => {
    setNoteDialog({
      isOpen: true,
      mode: 'rename',
      noteId: note.id,
      suggestedTitle: note.title,
      initialColor: note.color,
    });
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (activeNoteId === noteId) {
      setActiveNoteId(null);
    }
  };

  const handleStartNewNote = () => {
    setActiveNoteId(null);
    setHistory([]);
    setRichHtml('');
    setActiveFont(DEFAULT_FONT_FAMILY);
    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
    requestAnimationFrame(() => mainEditorRef.current?.focus());
  };

  const cleanText = cleanComposedArabicText(plainText);
  const charCount = cleanText.length;
  const wordCount = cleanText.trim() ? cleanText.trim().split(/\s+/).length : 0;

  return (
    <div className="min-h-screen flex flex-col relative text-[var(--ink)] transition-colors">
      <WallBackdrop
        pageTheme={pageTheme}
        onToggleTheme={() => setPageTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-3 sm:px-6 pb-16">
        {/* Main Editor & Virtual Keyboard Workspace (Unified Page Bar + Editor + Keyboard fit together above the fold) */}
        <section id="workspace" className="pt-3 pb-6 sm:pt-4 sm:pb-8">
          {downloadMessage && (
            <div className="mb-3 px-4 py-2.5 rounded-lg wall-card text-xs sm:text-sm text-[var(--accent)] font-medium">
              {downloadMessage}
            </div>
          )}

          {/* Unified Page Top Bar & Text Display Area (no overflow-hidden so FontPickerDropdown can float freely) */}
          <div className="wood-frame relative z-20 mb-4">
            <div className="wood-frame-inner focus-within:outline-2 focus-within:outline-[var(--accent)] focus-within:outline-offset-0">
              <header className="rounded-t-[13px] px-3 sm:px-5 py-2.5 bg-[var(--panel-alt)] border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <a
                  href="#workspace"
                  dir="ltr"
                  className="font-brand brand-gradient text-xl sm:text-2xl font-extrabold tracking-tight whitespace-nowrap shrink-0 select-none pl-1"
                >
                  ArabiType
                </a>

                <span className="h-5 w-px bg-[var(--hairline)] hidden sm:inline-block" aria-hidden="true" />

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleCopy}
                    disabled={!hasMainSelection}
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
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleSelectAll}
                    disabled={!plainText}
                    title="تحديد الكل"
                    aria-label="تحديد الكل"
                    className="p-2 rounded-lg wall-key disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <SelectAllIcon className="w-4 h-4" />
                  </button>
                  {cleanText.trim() ? (
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(cleanText.trim())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="البحث في غوغل"
                      aria-label="البحث في غوغل"
                      className="p-2 rounded-lg wall-key shrink-0 inline-flex items-center justify-center cursor-pointer"
                    >
                      <GoogleSearchIcon className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title="البحث في غوغل"
                      aria-label="البحث في غوغل"
                      className="p-2 rounded-lg wall-key opacity-40 shrink-0 inline-flex items-center justify-center"
                    >
                      <GoogleSearchIcon className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={history.length === 0}
                    title="تراجع"
                    aria-label="تراجع"
                    className="p-2 rounded-lg wall-key disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <UndoArrowIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={!plainText}
                    title="حذف النص"
                    aria-label="حذف النص"
                    className="p-2 rounded-lg wall-key !text-rose-700 dark:!text-rose-400 disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestSaveNote}
                    disabled={!plainText.trim() && !activeNote}
                    title={
                      saveStatus === 'saved'
                        ? 'تم حفظ الملاحظة'
                        : activeNote
                        ? 'تحديث الملاحظة'
                        : 'حفظ كملاحظة'
                    }
                    aria-label={
                      saveStatus === 'saved'
                        ? 'تم حفظ الملاحظة'
                        : activeNote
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
                    onClick={() => setIsA4Mode(true)}
                    title="تكبير · ورقة A4"
                    aria-label="تكبير · ورقة A4"
                    className="p-2 rounded-lg wall-btn-primary shrink-0 cursor-pointer"
                  >
                    <ExpandFullscreenIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <FontPickerDropdown
                  activeFont={activeFont}
                  onSelectFont={(font) => {
                    setActiveFont(font);
                    mainEditorRef.current?.applyFont(font);
                  }}
                />

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.min(34, s + 2))}
                    title="تكبير الخط"
                    aria-label="تكبير الخط"
                    className="p-1.5 rounded-md wall-key cursor-pointer"
                  >
                    <ZoomInIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                    title="تصغير الخط"
                    aria-label="تصغير الخط"
                    className="p-1.5 rounded-md wall-key cursor-pointer"
                  >
                    <ZoomOutIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--muted)] tabular-nums whitespace-nowrap shrink-0">
                  <span>{wordCount} كلمة</span>
                  <span aria-hidden="true">·</span>
                  <span>{charCount} حرف</span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadExtension}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg wall-btn-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  تحميل الإضافة
                </button>
              </div>
            </header>

            <RichArabicEditor
              ref={mainEditorRef}
              richHtml={richHtml}
              plainText={plainText}
              fontSize={fontSize}
              activeFont={activeFont}
              transliterationEnabled={typingMode === 'transliterate'}
              onChangeHtml={handleChangeHtml}
              onDetectedFontChange={setActiveFont}
              onSelectionChange={setHasMainSelection}
              onDoubleShift={() =>
                setTypingMode((prev) => (prev === 'transliterate' ? 'disabled' : 'transliterate'))
              }
              minHeightPx={110}
              initialHeightPx={160}
              resizable
              placeholder={
                typingMode === 'transliterate'
                  ? 'ابدأ الكتابة بحروف لوحة المفاتيح الإنجليزية (مثل: alslam gleykm) أو اضغط على الحروف أدناه — يمكنك اختيار خط مختلف لأي كلمة...'
                  : 'الكتابة الآن بالإنجليزية — اضغط Shift مرتين للعودة إلى التحويل العربي...'
              }
              className="px-4 sm:px-5 py-3 bg-[var(--panel)] text-[var(--ink)] leading-relaxed"
            />

            <div className="rounded-b-[13px] px-3 sm:px-5 py-1.5 border-t border-[var(--hairline)] bg-[var(--panel-alt)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
              <div className="inline-flex items-center p-0.5 bg-[var(--deck)] rounded-lg gap-0.5">
                <button
                  type="button"
                  onClick={() => setTypingMode('transliterate')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typingMode === 'transliterate'
                      ? 'bg-[var(--key)] text-[var(--ink)] shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  تحويل الإنجليزية
                </button>
                <button
                  type="button"
                  onClick={() => setTypingMode('visual_only')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typingMode === 'visual_only'
                      ? 'bg-[var(--key)] text-[var(--ink)] shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  الماوس فقط
                </button>
                <button
                  type="button"
                  onClick={() => setTypingMode('disabled')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typingMode === 'disabled'
                      ? 'bg-[var(--key)] text-[var(--ink)] shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  تعطيل التحويل
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                {activeNote && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[var(--accent)] truncate max-w-[160px]">
                      {activeNote.title}
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveAsNewNote}
                      className="text-[var(--ink)]/80 hover:text-[var(--ink)] underline underline-offset-2 cursor-pointer"
                    >
                      حفظ كجديدة
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={handleStartNewNote}
                      className="text-[var(--ink)]/80 hover:text-[var(--ink)] underline underline-offset-2 cursor-pointer"
                    >
                      ملاحظة جديدة
                    </button>
                  </div>
                )}
                <span className="hidden md:inline">اضغط Shift مرتين للتبديل بين العربية والإنجليزية</span>
              </div>
            </div>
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

        {/* Saved Sticky Notes Grid (click any note to open directly in A4 mode) */}
        <StickyNotesSection
          notes={notes}
          activeNoteId={activeNoteId}
          onOpenNoteInA4={handleOpenNoteInA4}
          onRenameNote={handleRenameNote}
          onDeleteNote={handleDeleteNote}
          onStartNewNote={handleStartNewNote}
        />

        {/* Lexilogos Transliteration Reference Guide */}
        <LexilogosGuide
          onSendToEditor={(converted) => {
            const sep =
              plainText && !plainText.endsWith('\n') && !plainText.endsWith(' ') ? ' ' : '';
            mainEditorRef.current?.appendText(sep + converted);
            document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Extension Download & Installation Instructions */}
        <section id="install-extension" className="py-12 border-t border-[var(--hairline)]">
          <div className="wall-card rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 mb-8 border-b border-[var(--hairline)]">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold text-[var(--ink)] mb-2">
                  تحميل وتثبيت إضافة المتصفح
                </h2>
                <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                  احصل على الإضافة الكاملة لمتصفحات Chrome و Edge و Brave لتعمل في كل المواقع بثلاثة أوضاع: لوحة مفاتيح بصرية بتصميم زجاجي عند الضغط على حقل النص، أو تحويل مباشر من الإنجليزية للعربية، أو تعطيل فوري.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadExtension}
                className="px-6 py-3 text-sm font-semibold rounded-xl wall-btn-primary whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
              >
                تحميل حزمة الإضافة (.zip)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <div className="font-mono-code text-xs font-semibold text-[var(--accent)] mb-1.5">
                  01
                </div>
                <h3 className="text-sm font-bold text-[var(--ink)] mb-1.5">
                  تحميل وفك الضغط
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  اضغط على زر التحميل للحصول على ملف zip، ثم قم بفك الضغط عنه في مجلد ثابت على جهازك.
                </p>
              </div>

              <div>
                <div className="font-mono-code text-xs font-semibold text-[var(--accent)] mb-1.5">
                  02
                </div>
                <h3 className="text-sm font-bold text-[var(--ink)] mb-1.5">
                  فتح صفحة الإضافات
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  افتح تبويباً جديداً وانتقل إلى الرابط{' '}
                  <span dir="ltr" className="font-mono-code text-[var(--ink)]">
                    chrome://extensions
                  </span>{' '}
                  وفعّل خيار وضع المطور في أعلى الصفحة.
                </p>
              </div>

              <div>
                <div className="font-mono-code text-xs font-semibold text-[var(--accent)] mb-1.5">
                  03
                </div>
                <h3 className="text-sm font-bold text-[var(--ink)] mb-1.5">
                  تحميل المجلد
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  اختر تحميل إضافة غير مضغوطة وحدد المجلد الذي استخرجته لتظهر الإضافة فوراً في شريط المتصفح.
                </p>
              </div>

              <div>
                <div className="font-mono-code text-xs font-semibold text-[var(--accent)] mb-1.5">
                  04
                </div>
                <h3 className="text-sm font-bold text-[var(--ink)] mb-1.5">
                  التبديل بين الأوضاع الثلاثة
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  من نافذة الإضافة اختر اللوحة الزجاجية البصرية، أو التحويل التلقائي المباشر، أو تعطيل الإضافة في أي وقت.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--hairline)] bg-[var(--panel)]/85 backdrop-blur-xs py-6">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--muted)]">
          <span>ArabiType · نظام التحويل المتوافق مع Lexilogos</span>
          <span>نسخ النص [Ctrl + C] · لصق [Ctrl + V]</span>
        </div>
      </footer>

      <WordA4EditorModal
        isOpen={isA4Mode}
        richHtml={richHtml}
        plainText={plainText}
        fontSize={fontSize}
        activeFont={activeFont}
        transliterationEnabled={typingMode === 'transliterate'}
        canUndo={history.length > 0}
        pageTheme={pageTheme}
        onChangeHtml={handleChangeHtml}
        onChangeActiveFont={setActiveFont}
        onToggleTransliteration={() =>
          setTypingMode((prev) => (prev === 'transliterate' ? 'disabled' : 'transliterate'))
        }
        onChangeFontSize={(delta) =>
          setFontSize((s) => Math.max(16, Math.min(34, s + delta)))
        }
        onUndo={handleUndo}
        onClear={handleClear}
        onNotifyCopied={triggerCopiedFeedback}
        copyStatus={copyStatus}
        activeNoteTitle={activeNote?.title}
        onSaveNote={handleRequestSaveNote}
        saveStatus={saveStatus}
        disableEscClose={noteDialog.isOpen}
        onClose={() => setIsA4Mode(false)}
      />

      <SaveNoteDialog
        isOpen={noteDialog.isOpen}
        mode={noteDialog.mode}
        suggestedTitle={noteDialog.suggestedTitle}
        initialColor={noteDialog.initialColor}
        onConfirm={handleConfirmNoteDialog}
        onClose={() => setNoteDialog((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default App;
