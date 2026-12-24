import React, { useState } from 'react';
import { cleanComposedArabicText } from '../utils/transliteration';
import {
  ArabicNote,
  formatNoteTimestamp,
  NOTE_COLOR_META,
} from '../utils/notesStorage';
import { CheckIcon, CloseIcon, EditPenIcon, NewNoteIcon, TrashIcon } from './EditorIcons';

interface StickyNotesSectionProps {
  notes: ArabicNote[];
  activeNoteId: string | null;
  onOpenNoteInA4: (note: ArabicNote) => void;
  onRenameNote: (note: ArabicNote) => void;
  onDeleteNote: (noteId: string) => void;
  onStartNewNote: () => void;
}

function getDeterministicTilt(id: string): { noteTilt: string; tapeTilt: string } {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const abs = Math.abs(hash);
  const noteDeg = (abs % 5) - 2; // -2deg .. +2deg
  const tapeDeg = ((abs >> 3) % 5) - 2; // -2deg .. +2deg
  return {
    noteTilt: `${noteDeg === 0 ? 1 : noteDeg}deg`,
    tapeTilt: `${tapeDeg === 0 ? -1 : tapeDeg}deg`,
  };
}

export const StickyNotesSection: React.FC<StickyNotesSectionProps> = ({
  notes,
  activeNoteId,
  onOpenNoteInA4,
  onRenameNote,
  onDeleteNote,
  onStartNewNote,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <section
      id="sticky-notes"
      className="py-10 border-t border-[var(--hairline)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-baseline gap-2.5 px-3.5 py-1.5 rounded-lg wall-card">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--ink)]">
              ملاحظاتي المحفوظة
            </h2>
            {notes.length > 0 && (
              <span className="text-xs font-medium text-[var(--muted)] tabular-nums">
                {notes.length}{' '}
                {notes.length === 1
                  ? 'ملاحظة'
                  : notes.length === 2
                  ? 'ملاحظتان'
                  : notes.length <= 10
                  ? 'ملاحظات'
                  : 'ملاحظة'}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[var(--ink)]/80 mt-2 pr-1">
            اضغط على أي ورقة ملاحظة لفتحها مباشرة وتحريرها في وضع الورقة A4.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewNote}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg wall-key whitespace-nowrap shrink-0 cursor-pointer"
        >
          <NewNoteIcon className="w-4 h-4" />
          <span>ملاحظة جديدة</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="wall-card rounded-xl px-6 py-8 text-center">
          <p className="text-sm text-[var(--muted)]">
            لا توجد ملاحظات محفوظة بعد. اكتب نصاً في حقل الإدخال بالأعلى ثم اضغط على أيقونة الحفظ لإضافة أول ورقة ملاحظة على الحائط.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-11 pt-2 px-1">
          {notes.map((note) => {
            const colorHex = NOTE_COLOR_META[note.color]?.hex || NOTE_COLOR_META.amber.hex;
            const preview = cleanComposedArabicText(note.content).trim();
            const isActive = note.id === activeNoteId;
            const isConfirming = confirmDeleteId === note.id;
            const { noteTilt, tapeTilt } = getDeterministicTilt(note.id);

            return (
              <article
                key={note.id}
                style={
                  {
                    '--note-color': colorHex,
                    '--tilt': noteTilt,
                    '--tape': tapeTilt,
                  } as React.CSSProperties
                }
                className="sticky-note"
              >
                <div className="sticky-tape" aria-hidden="true" />

                <div className="sticky-shadow">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (isConfirming) {
                        setConfirmDeleteId(null);
                        return;
                      }
                      onOpenNoteInA4(note);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenNoteInA4(note);
                      }
                    }}
                    aria-label={`فتح الملاحظة ${note.title} في وضع ورقة A4`}
                    className={`sticky-paper flex flex-col justify-between text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      isActive ? 'ring-2 ring-[var(--accent)]/70' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <h3 className="text-sm font-bold text-[#2b2a33] truncate">
                          {note.title}
                        </h3>

                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteNote(note.id);
                                  setConfirmDeleteId(null);
                                }}
                                title="تأكيد الحذف"
                                aria-label={`تأكيد حذف الملاحظة ${note.title}`}
                                className="p-1.5 rounded-full bg-rose-700 text-white hover:bg-rose-800 transition-colors cursor-pointer"
                              >
                                <CheckIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                title="إلغاء الحذف"
                                aria-label="إلغاء الحذف"
                                className="p-1.5 rounded-full bg-black/10 text-[#2b2a33] hover:bg-black/20 transition-colors cursor-pointer"
                              >
                                <CloseIcon className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onRenameNote(note)}
                                title="تعديل الاسم أو اللون"
                                aria-label={`تعديل الملاحظة ${note.title}`}
                                className="p-1.5 rounded-full bg-black/5 text-[#2b2a33]/75 hover:text-[#2b2a33] hover:bg-black/12 transition-colors cursor-pointer"
                              >
                                <EditPenIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(note.id)}
                                title="حذف الملاحظة"
                                aria-label={`حذف الملاحظة ${note.title}`}
                                className="p-1.5 rounded-full bg-black/5 text-rose-800 hover:bg-rose-600/15 transition-colors cursor-pointer"
                              >
                                <TrashIcon className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <p
                        dir="rtl"
                        className={`font-hand text-[1.22rem] leading-[1.75] line-clamp-4 min-h-[82px] mb-3 whitespace-pre-wrap break-words ${
                          preview ? 'text-[#2b2a33]' : 'text-[#2b2a33]/50 italic'
                        }`}
                      >
                        {preview || 'ملاحظة فارغة...'}
                      </p>
                    </div>

                    <div className="mt-auto pt-2.5 border-t border-[#2b2a33]/12 flex flex-col gap-0.5 text-[11px] text-[#2b2a33]/70 tabular-nums pl-5">
                      <span>أُنشئت: {formatNoteTimestamp(note.createdAt)}</span>
                      <span>عُدّلت: {formatNoteTimestamp(note.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <i className="sticky-fold" aria-hidden="true" />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
