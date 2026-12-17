import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { createDoubleShiftDetector } from '../utils/doubleShift';
import {
  applyFontToSelectionRange,
  copyRichAndPlainText,
  deleteCharsBeforeCaret,
  ensureFontsFromHtmlLoaded,
  extractPlainTextFromHtml,
  extractSelectedHtmlAndPlain,
  getFontFamilyAtNode,
  getTextBeforeCaret,
  insertTextWithFontAtRange,
  performRichBackspace,
  sanitizeRichHtml,
} from '../utils/richText';
import { applyLexilogosKey, cleanComposedArabicText } from '../utils/transliteration';

export interface RichArabicEditorHandle {
  focus: () => void;
  insertText: (snippet: string) => void;
  appendText: (snippet: string) => void;
  backspace: () => void;
  selectAll: () => void;
  applyFont: (fontFamily: string) => void;
  copySelection: () => Promise<boolean>;
}

interface RichArabicEditorProps {
  richHtml: string;
  plainText: string;
  fontSize: number;
  activeFont: string;
  transliterationEnabled: boolean;
  placeholder: string;
  placeholderClassName?: string;
  className?: string;
  minHeightPx?: number;
  initialHeightPx?: number;
  resizable?: boolean;
  autoGrow?: boolean;
  onChangeHtml: (nextHtml: string) => void;
  onDetectedFontChange?: (fontFamily: string) => void;
  onSelectionChange?: (hasSelection: boolean) => void;
  onDoubleShift: () => void;
}

export const RichArabicEditor = forwardRef<RichArabicEditorHandle, RichArabicEditorProps>(
  (
    {
      richHtml,
      plainText,
      fontSize,
      activeFont,
      transliterationEnabled,
      placeholder,
      placeholderClassName = 'px-4 sm:px-5 py-3',
      className = '',
      minHeightPx = 92,
      initialHeightPx,
      resizable = false,
      autoGrow = false,
      onChangeHtml,
      onDetectedFontChange,
      onSelectionChange,
      onDoubleShift,
    },
    ref
  ) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const savedRangeRef = useRef<Range | null>(null);
    const pendingTypingFontRef = useRef<string | null>(null);
    const lastEmittedHtmlRef = useRef<string>(richHtml);
    const lastHasSelectionRef = useRef<boolean>(false);
    const activeFontRef = useRef<string>(activeFont);
    activeFontRef.current = activeFont;
    const onDoubleShiftRef = useRef(onDoubleShift);
    onDoubleShiftRef.current = onDoubleShift;
    const onSelectionChangeRef = useRef(onSelectionChange);
    onSelectionChangeRef.current = onSelectionChange;

    const notifySelectionState = (hasSelection: boolean) => {
      if (lastHasSelectionRef.current !== hasSelection) {
        lastHasSelectionRef.current = hasSelection;
        onSelectionChangeRef.current?.(hasSelection);
      }
    };

    const doubleShiftRef = useRef(
      createDoubleShiftDetector(() => {
        onDoubleShiftRef.current();
      })
    );

    const saveCurrentRange = () => {
      const root = editorRef.current;
      const sel = window.getSelection();
      if (!root || !sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (root.contains(range.startContainer) && root.contains(range.endContainer)) {
        savedRangeRef.current = range.cloneRange();
      }
    };

    const getRestorableRange = (): Range | null => {
      const root = editorRef.current;
      if (!root) return null;
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const live = sel.getRangeAt(0);
        if (root.contains(live.startContainer) && root.contains(live.endContainer)) {
          return live;
        }
      }
      if (
        savedRangeRef.current &&
        root.contains(savedRangeRef.current.startContainer) &&
        root.contains(savedRangeRef.current.endContainer)
      ) {
        return savedRangeRef.current.cloneRange();
      }
      const fallback = document.createRange();
      fallback.selectNodeContents(root);
      fallback.collapse(false);
      return fallback;
    };

    const setCaretAndSync = (nextRange: Range, emitChange = true) => {
      const root = editorRef.current;
      if (!root) return;
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(nextRange);
      }
      savedRangeRef.current = nextRange.cloneRange();
      const hasSel =
        !nextRange.collapsed && cleanComposedArabicText(nextRange.toString()).length > 0;
      notifySelectionState(hasSel);
      if (emitChange) {
        const clean = sanitizeRichHtml(root.innerHTML);
        lastEmittedHtmlRef.current = clean;
        onChangeHtml(clean);
      }
    };

    // Initialize DOM and initial vertical box height once on mount (preserving subsequent user drag-resizes)
    useEffect(() => {
      const root = editorRef.current;
      if (!root) return;
      ensureFontsFromHtmlLoaded(richHtml);
      const sanitized = sanitizeRichHtml(richHtml);
      root.innerHTML = sanitized;
      lastEmittedHtmlRef.current = sanitized;
      if (!autoGrow && initialHeightPx) {
        root.style.height = `${initialHeightPx}px`;
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Sync external richHtml changes (Clear, Undo, Load Note, switch to/from A4) into DOM
    useEffect(() => {
      const root = editorRef.current;
      if (!root) return;
      ensureFontsFromHtmlLoaded(richHtml);
      const sanitized = sanitizeRichHtml(richHtml);
      if (sanitized !== lastEmittedHtmlRef.current) {
        root.innerHTML = sanitized;
        lastEmittedHtmlRef.current = sanitized;
        savedRangeRef.current = null;
        notifySelectionState(false);
      }
    }, [richHtml]);

    // Auto-grow height when used inside A4 sheet
    useEffect(() => {
      const root = editorRef.current;
      if (!root || !autoGrow) return;
      root.style.minHeight = `${minHeightPx}px`;
    }, [richHtml, fontSize, autoGrow, minHeightPx]);

    // Track cursor & highlight movement inside editor to update active font and Copy button state
    useEffect(() => {
      const handleSelectionChange = () => {
        const root = editorRef.current;
        const sel = window.getSelection();
        if (!root || !sel || sel.rangeCount === 0) {
          notifySelectionState(false);
          return;
        }
        const range = sel.getRangeAt(0);
        if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) {
          notifySelectionState(false);
          return;
        }
        savedRangeRef.current = range.cloneRange();
        const hasSel = !range.collapsed && cleanComposedArabicText(range.toString()).length > 0;
        notifySelectionState(hasSel);

        if (pendingTypingFontRef.current) return;
        const detected = getFontFamilyAtNode(range.startContainer, root);
        if (detected && onDetectedFontChange && detected !== activeFontRef.current) {
          onDetectedFontChange(detected);
        }
      };

      document.addEventListener('selectionchange', handleSelectionChange);
      return () => document.removeEventListener('selectionchange', handleSelectionChange);
    }, [onDetectedFontChange]);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          const root = editorRef.current;
          if (!root) return;
          root.focus();
          const range = getRestorableRange();
          if (range) setCaretAndSync(range, false);
        },
        insertText: (snippet: string) => {
          const root = editorRef.current;
          if (!root) return;
          root.focus();
          const range = getRestorableRange();
          if (!range) return;
          const fontToUse = pendingTypingFontRef.current || activeFontRef.current;
          const nextRange = insertTextWithFontAtRange(range, root, snippet, fontToUse);
          pendingTypingFontRef.current = null;
          setCaretAndSync(nextRange, true);
        },
        appendText: (snippet: string) => {
          const root = editorRef.current;
          if (!root) return;
          root.focus();
          const endRange = document.createRange();
          endRange.selectNodeContents(root);
          endRange.collapse(false);
          const fontToUse = pendingTypingFontRef.current || activeFontRef.current;
          const nextRange = insertTextWithFontAtRange(endRange, root, snippet, fontToUse);
          pendingTypingFontRef.current = null;
          setCaretAndSync(nextRange, true);
        },
        backspace: () => {
          const root = editorRef.current;
          if (!root) return;
          root.focus();
          const range = getRestorableRange();
          if (!range) return;
          const nextRange = performRichBackspace(range, root);
          setCaretAndSync(nextRange, true);
        },
        selectAll: () => {
          const root = editorRef.current;
          if (!root) return;
          root.focus();
          const range = document.createRange();
          range.selectNodeContents(root);
          setCaretAndSync(range, false);
        },
        applyFont: (fontFamily: string) => {
          const root = editorRef.current;
          if (!root) return;
          const range = getRestorableRange();
          if (!range) return;
          if (!range.collapsed) {
            root.focus();
            const nextRange = applyFontToSelectionRange(range, root, fontFamily);
            pendingTypingFontRef.current = fontFamily;
            setCaretAndSync(nextRange, true);
          } else {
            pendingTypingFontRef.current = fontFamily;
            root.focus();
            setCaretAndSync(range, false);
          }
        },
        copySelection: async () => {
          const root = editorRef.current;
          if (!root) return false;
          const range = getRestorableRange();
          if (!range || range.collapsed) return false;
          const { html, plain } = extractSelectedHtmlAndPlain(range, root);
          if (!cleanComposedArabicText(plain)) return false;
          return copyRichAndPlainText(html, plain);
        },
      }),
      []
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      doubleShiftRef.current.handleKeyDown(
        e.key,
        e.repeat,
        e.code,
        e.ctrlKey || e.altKey || e.metaKey
      );

      if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;

      const root = editorRef.current;
      if (!root) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        const range = getRestorableRange();
        if (!range) return;
        const fontToUse = pendingTypingFontRef.current || activeFontRef.current;
        const nextRange = insertTextWithFontAtRange(range, root, '\n', fontToUse);
        setCaretAndSync(nextRange, true);
        return;
      }

      if (e.key === 'Backspace') {
        const range = getRestorableRange();
        if (range) {
          const before = getTextBeforeCaret(range, root, 2);
          if (range.collapsed && before === 'ء\u200C') {
            e.preventDefault();
            const nextRange = deleteCharsBeforeCaret(range, root, 2);
            setCaretAndSync(nextRange, true);
          }
        }
        return;
      }

      if (e.key.length !== 1) return;

      const range = getRestorableRange();
      if (!range) return;

      if (transliterationEnabled) {
        e.preventDefault();
        if (!range.collapsed) {
          range.deleteContents();
          range.collapse(true);
        }
        const before = getTextBeforeCaret(range, root, 3);
        const result = applyLexilogosKey(before, before.length, before.length, e.key);
        const nextValue = result.value;

        let prefixLen = 0;
        const minLen = Math.min(before.length, nextValue.length);
        while (prefixLen < minLen && before[prefixLen] === nextValue[prefixLen]) {
          prefixLen++;
        }
        const deleteCount = before.length - prefixLen;
        const insertSnippet = nextValue.slice(prefixLen);

        let curRange = range;
        let inheritFont: string | null = null;
        if (deleteCount > 0) {
          inheritFont = getFontFamilyAtNode(curRange.startContainer, root);
          curRange = deleteCharsBeforeCaret(curRange, root, deleteCount);
        }

        const fontToUse =
          pendingTypingFontRef.current ||
          (deleteCount > 0 && inheritFont ? inheritFont : activeFontRef.current);

        if (insertSnippet) {
          curRange = insertTextWithFontAtRange(curRange, root, insertSnippet, fontToUse);
        }
        pendingTypingFontRef.current = null;
        setCaretAndSync(curRange, true);
        return;
      }

      // When typing in English/disabled mode, still honor pending selected font
      if (pendingTypingFontRef.current) {
        e.preventDefault();
        const nextRange = insertTextWithFontAtRange(
          range,
          root,
          e.key,
          pendingTypingFontRef.current
        );
        pendingTypingFontRef.current = null;
        setCaretAndSync(nextRange, true);
      }
    };

    const handleInput = () => {
      const root = editorRef.current;
      if (!root) return;
      saveCurrentRange();
      // Remove orphan empty <br> when content becomes completely empty so placeholder reappears cleanly
      const rawText = extractPlainTextFromHtml(root.innerHTML);
      if (!rawText && root.innerHTML === '<br>') {
        root.innerHTML = '';
      }
      const clean = sanitizeRichHtml(root.innerHTML);
      lastEmittedHtmlRef.current = clean;
      onChangeHtml(clean);
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
      e.preventDefault();
      const root = editorRef.current;
      if (!root) return;
      const pasted = e.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n');
      if (!pasted) return;
      const range = getRestorableRange();
      if (!range) return;
      const fontToUse = pendingTypingFontRef.current || activeFontRef.current;
      const nextRange = insertTextWithFontAtRange(range, root, pasted, fontToUse);
      pendingTypingFontRef.current = null;
      setCaretAndSync(nextRange, true);
    };

    const isEmpty = !plainText && !richHtml.replace(/<br\s*\/?>/gi, '').trim();

    return (
      <div className="relative w-full">
        {isEmpty && (
          <div
            aria-hidden="true"
            dir="rtl"
            className={`pointer-events-none select-none absolute inset-0 text-slate-400 dark:text-slate-500 text-sm sm:text-base leading-relaxed ${placeholderClassName}`}
          >
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          dir="rtl"
          data-arabic-kb-native="true"
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onKeyUp={(e) => {
            saveCurrentRange();
            doubleShiftRef.current.handleKeyUp(
              e.key,
              e.code,
              e.ctrlKey || e.altKey || e.metaKey
            );
          }}
          onMouseDown={() => {
            pendingTypingFontRef.current = null;
          }}
          onMouseUp={saveCurrentRange}
          onPaste={handlePaste}
          onBlur={() => {
            saveCurrentRange();
            doubleShiftRef.current.reset();
          }}
          style={{
            fontSize: `${fontSize}px`,
            minHeight: `${minHeightPx}px`,
          }}
          className={`w-full outline-none whitespace-pre-wrap break-words ${
            resizable ? 'resize-y overflow-y-auto' : ''
          } ${className}`}
        />
      </div>
    );
  }
);

RichArabicEditor.displayName = 'RichArabicEditor';
