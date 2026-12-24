import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ARABIC_FONTS_CATALOG,
  FONT_CATEGORIES,
  FontCategory,
  getFontDisplayName,
  loadGoogleFont,
  preloadCatalogGoogleFonts,
} from '../data/arabicFonts';
import { CheckIcon } from './EditorIcons';

interface FontPickerDropdownProps {
  activeFont: string;
  onSelectFont: (fontFamily: string) => void;
  compact?: boolean;
}

export const FontPickerDropdown: React.FC<FontPickerDropdownProps> = ({
  activeFont,
  onSelectFont,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [alignSide, setAlignSide] = useState<'left' | 'right'>('left');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FontCategory>('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    preloadCatalogGoogleFonts();
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Open toward the center of the viewport to avoid horizontal clipping
      setAlignSide(rect.left < window.innerWidth / 2 ? 'left' : 'right');
    }
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const filteredFonts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARABIC_FONTS_CATALOG.filter((font) => {
      const catOk = category === 'all' || font.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        font.family.toLowerCase().includes(q) ||
        font.arabicName.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const trimmedQuery = search.trim();
  const hasExactMatch = ARABIC_FONTS_CATALOG.some(
    (f) => f.family.toLowerCase() === trimmedQuery.toLowerCase()
  );
  const canLoadCustomGoogleFont =
    trimmedQuery.length >= 2 &&
    !hasExactMatch &&
    /^[a-zA-Z0-9\s-]+$/.test(trimmedQuery);

  const handleChoose = (family: string, weights?: string) => {
    loadGoogleFont(family, weights);
    onSelectFont(family);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setIsOpen((prev) => !prev)}
        title="اختر خط الكتابة من مكتبة Google Fonts"
        aria-label="اختر خط الكتابة"
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-[var(--key)] border border-[var(--hairline)] text-[var(--ink)] hover:brightness-97 dark:hover:brightness-110 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-2.5 py-1.5 text-xs'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
          aria-hidden="true"
        >
          <path d="M4 20h4" />
          <path d="M16 20h4" />
          <path d="M6 20L12 4l6 16" />
          <path d="M8.5 14h7" />
        </svg>
        <span
          className="font-semibold truncate max-w-[115px] sm:max-w-[145px]"
          style={{ fontFamily: `"${activeFont}", var(--font-sans)` }}
        >
          {getFontDisplayName(activeFont)}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div
          className={`absolute ${
            alignSide === 'left' ? 'left-0' : 'right-0'
          } mt-2 w-[min(360px,calc(100vw-24px))] wall-card rounded-2xl z-[80] overflow-hidden`}
          role="dialog"
          aria-label="مكتبة الخطوط العربية"
        >
          <div className="p-3 border-b border-[var(--hairline)] space-y-2.5 bg-[var(--panel-alt)]">
            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                dir="auto"
                data-arabic-kb-native="true"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن خط (مثل: رقعة، أميري، Vibes، Cairo)..."
                className="w-full px-3 py-2 text-xs rounded-lg bg-[var(--key)] border border-[var(--hairline)] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-0.5 bg-[var(--deck)] rounded-lg">
              {FONT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setCategory(cat.id)}
                  className={`flex-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    category === cat.id
                      ? 'bg-[var(--key)] text-[var(--ink)] shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[280px] overflow-y-auto divide-y divide-[var(--hairline)]">
            {filteredFonts.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[var(--muted)]">
                لا توجد نتائج مطابقة في القائمة المدمجة.
              </div>
            ) : (
              filteredFonts.map((font) => {
                const isSelected = font.family.toLowerCase() === activeFont.toLowerCase();
                return (
                  <button
                    key={font.family}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleChoose(font.family, font.weights)}
                    className={`w-full px-3.5 py-2.5 text-right flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent)]/12'
                        : 'hover:bg-black/4 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-[var(--ink)] truncate">
                          {font.arabicName}
                        </span>
                        <span
                          dir="ltr"
                          className="text-[10px] text-[var(--muted)] font-mono-code shrink-0"
                        >
                          {font.family}
                        </span>
                      </div>
                      <p
                        dir="rtl"
                        className="text-base text-[var(--ink)]/90 truncate leading-snug"
                        style={{ fontFamily: `"${font.family}", var(--font-sans)` }}
                      >
                        {font.sample}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckIcon className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {canLoadCustomGoogleFont && (
            <div className="p-2.5 border-t border-[var(--hairline)] bg-[var(--panel-alt)]">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChoose(trimmedQuery)}
                className="w-full px-3 py-2 rounded-lg text-xs font-semibold wall-btn-primary cursor-pointer"
              >
                تحميل وتطبيق «{trimmedQuery}» من Google Fonts
              </button>
            </div>
          )}

          <div className="px-3 py-2 border-t border-[var(--hairline)] bg-[var(--panel-alt)] text-[10.5px] text-[var(--muted)]">
            ظلّل أي جزء من النص واختر خطاً لتغييره وحده، أو اختر خطاً ثم اكتب به مباشرة.
          </div>
        </div>
      )}
    </div>
  );
};
