import React from 'react';
import { cleanComposedArabicText } from '../utils/transliteration';
import { ArabicNote, formatNoteTimestamp, NoteColor } from '../utils/notesStorage';
import { EditPenIcon, NewNoteIcon, TrashIcon } from './EditorIcons';

interface StickyNotesSectionProps {
  notes: ArabicNote[];
  activeNoteId: string | null;
  onOpenNoteInA4: (note: ArabicNote) => void;
  onRenameNote: (note: ArabicNote) => void;
  onDeleteNote: (noteId: string) => void;
  onStartNewNote: () => void;
}

const NOTE_SURFACE_CLASSES: Record<
  NoteColor,
  { card: string; strip: string }
> = {
  amber: {
    card: 'bg-[#FFF9DB]/95 dark:bg-amber-950/35 border-amber-200/90 dark:border-amber-800/60 hover:border-amber-300 dark:hover:border-amber-700',
    strip: 'bg-amber-400/80 dark:bg-amber-500/70',
  },
  sky: {
    card: 'bg-[#EEF6FF]/95 dark:bg-sky-950/35 border-sky-200/90 dark:border-sky-800/60 hover:border-sky-300 dark:hover:border-sky-700',
    strip: 'bg-sky-400/80 dark:bg-sky-500/70',
  },
  emerald: {
    card: 'bg-[#ECFDF5]/95 dark:bg-emerald-950/35 border-emerald-200/90 dark:border-emerald-800/60 hover:border-emerald-300 dark:hover:border-emerald-700',
    strip: 'bg-emerald-400/80 dark:bg-emerald-500/70',
  },
  rose: {
    card: 'bg-[#FFF1F5]/95 dark:bg-rose-950/35 border-rose-200/90 dark:border-rose-800/60 hover:border-rose-300 dark:hover:border-rose-700',
    strip: 'bg-rose-400/80 dark:bg-rose-500/70',
  },
};

export const StickyNotesSection: React.FC<StickyNotesSectionProps> = ({
  notes,
  activeNoteId,
  onOpenNoteInA4,
  onRenameNote,
  onDeleteNote,
  onStartNewNote,
}) => {
  return (
    <section
      id="sticky-notes"
      className="py-10 border-t border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              ملاحظاتي المحفوظة
            </h2>
            {notes.length > 0 && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {notes.length} {notes.length === 1 ? 'ملاحظة' : notes.length === 2 ? 'ملاحظتان' : notes.length <= 10 ? 'ملاحظات' : 'ملاحظة'}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            اضغط على أي ملاحظة لفتحها مباشرة وتحريرها في وضع الورقة A4.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewNote}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <NewNoteIcon className="w-4 h-4" />
          <span>ملاحظة جديدة</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="bg-white/75 dark:bg-slate-900/75 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl px-6 py-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            لا توجد ملاحظات محفوظة بعد. اكتب نصاً في حقل الإدخال بالأعلى ثم اضغط على أيقونة الحفظ لإضافة أول ملاحظة هنا.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => {
            const palette = NOTE_SURFACE_CLASSES[note.color] || NOTE_SURFACE_CLASSES.amber;
            const preview = cleanComposedArabicText(note.content).trim();
            const isActive = note.id === activeNoteId;

            return (
              <div
                key={note.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenNoteInA4(note)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenNoteInA4(note);
                  }
                }}
                aria-label={`فتح الملاحظة ${note.title} في وضع ورقة A4`}
                className={`group relative flex flex-col justify-between rounded-xl border overflow-hidden text-right transition-all duration-150 cursor-pointer shadow-[0_6px_18px_-10px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(15,23,42,0.22)] ${
                  palette.card
                } ${isActive ? 'ring-2 ring-blue-600/50 dark:ring-blue-400/50' : ''}`}
              >
                {/* Sticky note subtle top color strip */}
                <div className={`h-1.5 w-full ${palette.strip}`} aria-hidden="true" />

                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {note.title}
                    </h3>

                    <div
                      className="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onRenameNote(note)}
                        title="تعديل الاسم أو اللون"
                        aria-label={`تعديل الملاحظة ${note.title}`}
                        className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <EditPenIcon className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        title="حذف الملاحظة"
                        aria-label={`حذف الملاحظة ${note.title}`}
                        className="p-1.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p
                    dir="rtl"
                    className={`text-sm leading-relaxed line-clamp-3 min-h-[60px] mb-3 ${
                      preview
                        ? 'text-slate-700 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-500 italic'
                    }`}
                  >
                    {preview || 'ملاحظة فارغة...'}
                  </p>

                  <div className="mt-auto pt-2.5 border-t border-slate-900/10 dark:border-white/10 flex flex-col gap-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>أُنشئت: {formatNoteTimestamp(note.createdAt)}</span>
                    <span>عُدّلت: {formatNoteTimestamp(note.updatedAt)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
