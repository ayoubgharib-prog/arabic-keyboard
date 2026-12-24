export type NoteColor = 'amber' | 'rose' | 'sky' | 'emerald' | 'peach' | 'lavender';

export const NOTE_COLOR_META: Record<
  NoteColor,
  { hex: string; label: string }
> = {
  amber: { hex: '#ffe866', label: 'أصفر ورقي' },
  rose: { hex: '#ff9ec0', label: 'وردي' },
  sky: { hex: '#9fdcff', label: 'سماوي' },
  emerald: { hex: '#b9ef8f', label: 'أخضر نعناعي' },
  peach: { hex: '#ffbd70', label: 'خوخي' },
  lavender: { hex: '#d3b8ff', label: 'بنفسجي' },
};

export interface ArabicNote {
  id: string;
  title: string;
  content: string;
  richContent?: string;
  color: NoteColor;
  createdAt: string;
  updatedAt: string;
}

const NOTES_STORAGE_KEY = 'arabitype_notes_v1';
const UNTITLED_SEQ_KEY = 'arabitype_untitled_seq_v1';

export function loadSavedNotes(): ArabicNote[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ArabicNote =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.content === 'string' &&
        typeof item.createdAt === 'string' &&
        typeof item.updatedAt === 'string'
    );
  } catch {
    return [];
  }
}

export function persistSavedNotes(notes: ArabicNote[]): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota issues
  }
}

/** Computes the next sequential "غير معنون N" name without colliding with existing note titles. */
export function getNextUntitledTitle(existingNotes: ArabicNote[]): string {
  let maxUsed = 0;
  try {
    const savedSeq = Number(localStorage.getItem(UNTITLED_SEQ_KEY) || '0');
    if (Number.isFinite(savedSeq) && savedSeq > maxUsed) {
      maxUsed = savedSeq;
    }
  } catch {
    // Ignore storage errors
  }

  for (const note of existingNotes) {
    const match = /^غير معنون\s+(\d+)$/.exec(note.title.trim());
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxUsed) {
        maxUsed = n;
      }
    }
  }

  // If no notes currently exist and user deleted old ones, or continuing cleanly:
  if (existingNotes.length === 0) {
    maxUsed = 0;
  }

  const nextNumber = maxUsed + 1;
  return `غير معنون ${nextNumber}`;
}

export function commitUntitledSequenceIfMatched(title: string): void {
  const match = /^غير معنون\s+(\d+)$/.exec(title.trim());
  if (!match) return;
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return;
  try {
    const prev = Number(localStorage.getItem(UNTITLED_SEQ_KEY) || '0');
    if (n > prev) {
      localStorage.setItem(UNTITLED_SEQ_KEY, String(n));
    }
  } catch {
    // Ignore storage errors
  }
}

export function formatNoteTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

export function createNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
