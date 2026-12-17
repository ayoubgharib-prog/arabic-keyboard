import React, { useEffect, useRef, useState } from 'react';
import { NoteColor } from '../utils/notesStorage';
import { CloseIcon } from './EditorIcons';

interface SaveNoteDialogProps {
  isOpen: boolean;
  mode: 'create' | 'rename';
  suggestedTitle: string;
  initialColor: NoteColor;
  onConfirm: (title: string, color: NoteColor) => void;
  onClose: () => void;
}

const COLOR_OPTIONS: { id: NoteColor; label: string; swatchClass: string }[] = [
  { id: 'amber', label: 'أصفر ورقي', swatchClass: 'bg-amber-300 border-amber-500' },
  { id: 'sky', label: 'سماوي', swatchClass: 'bg-sky-300 border-sky-500' },
  { id: 'emerald', label: 'نعناعي', swatchClass: 'bg-emerald-300 border-emerald-500' },
  { id: 'rose', label: 'وردي هادئ', swatchClass: 'bg-rose-300 border-rose-500' },
];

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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'حفظ كملاحظة' : 'تعديل الملاحظة'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xl text-slate-900 dark:text-slate-100"
      >
        <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold">
            {mode === 'create' ? 'حفظ الكتابة كملاحظة' : 'تعديل عنوان ولون الملاحظة'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-4">
          <label
            htmlFor="note-title-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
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
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-600 dark:focus:border-blue-400 transition-colors"
          />
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            اترك الاسم المقترح كما هو أو اكتب عنواناً مخصصاً للملاحظة.
          </p>
        </div>

        <div className="mb-5">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            لون البطاقة
          </span>
          <div className="flex items-center gap-2.5">
            {COLOR_OPTIONS.map((opt) => {
              const selected = color === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setColor(opt.id)}
                  title={opt.label}
                  aria-label={opt.label}
                  aria-pressed={selected}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                    opt.swatchClass
                  } ${
                    selected
                      ? 'scale-110 ring-2 ring-offset-2 ring-blue-600 dark:ring-blue-400 dark:ring-offset-slate-900'
                      : 'opacity-80 hover:opacity-100'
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
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-800 dark:bg-blue-700 text-white hover:bg-blue-900 dark:hover:bg-blue-600 transition-colors cursor-pointer"
          >
            {mode === 'create' ? 'حفظ الملاحظة' : 'حفظ التعديلات'}
          </button>
        </div>
      </form>
    </div>
  );
};
