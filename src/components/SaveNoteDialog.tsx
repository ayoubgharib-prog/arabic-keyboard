import React, { useEffect, useRef, useState } from 'react';
import { NOTE_COLOR_META, NoteColor } from '../utils/notesStorage';
import { CloseIcon } from './EditorIcons';

interface SaveNoteDialogProps {
  isOpen: boolean;
  mode: 'create' | 'rename';
  suggestedTitle: string;
  initialColor: NoteColor;
  onConfirm: (title: string, color: NoteColor) => void;
  onClose: () => void;
}

const COLOR_ORDER: NoteColor[] = ['amber', 'rose', 'sky', 'emerald', 'peach', 'lavender'];

export const SaveNoteDialog: React.FC<SaveNoteDialogProps> = ({
  isOpen,
  mode,
  suggestedTitle,
  initialColor,
  onConfirm,
  onClose,
}) => {
  const [title, setTitle] = useState(suggestedTitle);
  const [color, setColor] = useState<NoteColor>(initialColor);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(suggestedTitle);
    setColor(initialColor);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.select();
      }
    });
  }, [isOpen, suggestedTitle, initialColor]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || suggestedTitle;
    onConfirm(finalTitle, color);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'حفظ كملاحظة' : 'تعديل الملاحظة'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md wall-card rounded-2xl p-5"
      >
        <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[var(--hairline)]">
          <h3 className="text-base font-bold text-[var(--ink)]">
            {mode === 'create' ? 'حفظ الكتابة كملاحظة' : 'تعديل عنوان ولون الملاحظة'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-4">
          <label
            htmlFor="note-title-input"
            className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
          >
            اسم الملاحظة
          </label>
          <input
            ref={inputRef}
            id="note-title-input"
            type="text"
            dir="rtl"
            data-arabic-kb-native="true"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={suggestedTitle}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[var(--panel-alt)] border border-[var(--hairline)] text-[var(--ink)] outline-none focus:border-[var(--accent)] transition-colors"
          />
          <p className="mt-1.5 text-[11px] text-[var(--muted)]">
            اترك الاسم المقترح كما هو أو اكتب عنواناً مخصصاً للملاحظة.
          </p>
        </div>

        <div className="mb-5">
          <span className="block text-xs font-semibold text-[var(--ink)] mb-2">
            لون الورقة
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            {COLOR_ORDER.map((id) => {
              const meta = NOTE_COLOR_META[id];
              const selected = color === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setColor(id)}
                  title={meta.label}
                  aria-label={meta.label}
                  aria-pressed={selected}
                  style={{ backgroundColor: meta.hex }}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer shadow-sm ${
                    selected
                      ? 'border-[var(--ink)] scale-115 ring-2 ring-offset-2 ring-[var(--accent)] ring-offset-[var(--panel)]'
                      : 'border-black/15 opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg wall-key cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-lg wall-btn-primary cursor-pointer"
          >
            {mode === 'create' ? 'حفظ الملاحظة' : 'حفظ التعديلات'}
          </button>
        </div>
      </form>
    </div>
  );
};
