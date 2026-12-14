export interface KeystrokeResult {
  value: string;
  cursor: number;
}

const SINGLE_CHAR_MAP: Record<string, string> = {
  a: 'ا',
  b: 'ب',
  t: 'ت',
  j: 'ج',
  H: 'ح',
  K: 'خ',
  d: 'د',
  r: 'ر',
  z: 'ز',
  s: 'س',
  S: 'ص',
  D: 'ض',
  T: 'ط',
  Z: 'ظ',
  g: 'ع',
  f: 'ف',
  q: 'ق',
  k: 'ك',
  l: 'ل',
  m: 'م',
  n: 'ن',
  h: 'ه',
  w: 'و',
  o: 'و',
  y: 'ي',
  i: 'ي',
  Y: 'ى',
  '-': 'ء',
  p: 'پ',
  v: 'ڢ',
  c: 'چ',
  ',': '،',
  ';': '؛',
  '?': '؟',
};

const APOSTROPHE_MAP: Record<string, string> = {
  'ت': 'ث',
  'ث': 'ة',
  'ح': 'خ',
  'د': 'ذ',
  'س': 'ش',
  'ص': 'ض',
  'ط': 'ظ',
  'ع': 'غ',
  'ه': 'ة',
  'ق': 'ڨ',
  'ك': 'ڭ',
  'ب': 'پ',
  'ف': 'ڤ',
  'ج': 'چ',
};

const DIGIT_MAP: Record<string, string> = {
  '0': '٠',
  '1': '١',
  '2': '٢',
  '3': '٣',
  '4': '٤',
  '5': '٥',
  '6': '٦',
  '7': '٧',
  '8': '٨',
  '9': '٩',
};

const TANWIN_MAP: Record<string, string> = {
  a: '\u064B', // ً Fathatan
  i: '\u064D', // ٍ Kasratan
  u: '\u064C', // ٌ Dammatan
};

const HARAKAT_MAP: Record<string, string> = {
  a: '\u064E', // َ Fatha
  i: '\u0650', // ِ Kasra
  u: '\u064F', // ُ Damma
  w: '\u0651', // ّ Shadda
  o: '\u0652', // ْ Sukun
};

const DOUBLE_DASH_MARKER = '\u200C';

/**
 * Cleans internal invisible composition markers before copying or exporting text.
 */
export function cleanComposedArabicText(text: string): string {
  return text.replace(/\u200C/g, '');
}

/**
 * Applies a single physical keyboard character using exact Lexilogos Arabic rules
 * at the given selection range.
 */
export function applyLexilogosKey(
  currentValue: string,
  selectionStart: number,
  selectionEnd: number,
  key: string
): KeystrokeResult {
  let before = currentValue.slice(0, selectionStart);
  const after = currentValue.slice(selectionEnd);

  // Handle pending double-dash marker for `--a` -> `ءا`
  if (before.endsWith('ء' + DOUBLE_DASH_MARKER)) {
    if (key === 'a') {
      const nextBefore = before.slice(0, -2) + 'ءا';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    before = before.slice(0, -1);
  }

  // Handle `=` (Eastern Arabic numerals when after a digit, or vocalization prefix)
  if (key === '=') {
    const prevChar = before.slice(-1);
    if (prevChar && DIGIT_MAP[prevChar]) {
      const nextBefore = before.slice(0, -1) + DIGIT_MAP[prevChar];
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    if (before.endsWith('==')) {
      const nextBefore = before + '=';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    const nextBefore = before + '=';
    return {
      value: nextBefore + after,
      cursor: nextBefore.length,
    };
  }

  // Handle `==a`, `==i`, `==u` (Tanwin)
  if (before.endsWith('==')) {
    const tanwin = TANWIN_MAP[key];
    if (tanwin) {
      const nextBefore = before.slice(0, -2) + tanwin;
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
  }

  // Handle `=a`, `=i`, `=u`, `=w`, `=o` (Harakat / Shadda / Sukun)
  if (before.endsWith('=') && !before.endsWith('==')) {
    const haraka = HARAKAT_MAP[key];
    if (haraka) {
      const nextBefore = before.slice(0, -1) + haraka;
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
  }

  // Handle apostrophe `'` diacritic modifiers
  if (key === "'") {
    const prevChar = before.slice(-1);
    if (prevChar && APOSTROPHE_MAP[prevChar]) {
      const nextBefore = before.slice(0, -1) + APOSTROPHE_MAP[prevChar];
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    const nextBefore = before + "'";
    return {
      value: nextBefore + after,
      cursor: nextBefore.length,
    };
  }

  // Handle dash `-` (hamza forms: `-`, `--`, `a--`, `w--`, `y--`)
  if (key === '-') {
    if (before.endsWith('اء')) {
      const nextBefore = before.slice(0, -2) + 'إ';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    if (before.endsWith('وء')) {
      const nextBefore = before.slice(0, -2) + 'ؤ';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    if (before.endsWith('يء')) {
      const nextBefore = before.slice(0, -2) + 'ئ';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    if (before.endsWith('ء')) {
      const nextBefore = before + DOUBLE_DASH_MARKER;
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    const nextBefore = before + 'ء';
    return {
      value: nextBefore + after,
      cursor: nextBefore.length,
    };
  }

  // Handle `a` (`-a` -> `أ`, `aa` -> `آ`, `a` -> `ا`)
  if (key === 'a') {
    if (before.endsWith('ء')) {
      const nextBefore = before.slice(0, -1) + 'أ';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    if (before.endsWith('ا')) {
      const nextBefore = before.slice(0, -1) + 'آ';
      return {
        value: nextBefore + after,
        cursor: nextBefore.length,
      };
    }
    const nextBefore = before + 'ا';
    return {
      value: nextBefore + after,
      cursor: nextBefore.length,
    };
  }

  // Standard single-character Lexilogos mapping
  const mapped = SINGLE_CHAR_MAP[key];
  if (mapped !== undefined) {
    const nextBefore = before + mapped;
    return {
      value: nextBefore + after,
      cursor: nextBefore.length,
    };
  }

  // Pass-through for spaces, numbers, punctuation not in map
  const nextBefore = before + key;
  return {
    value: nextBefore + after,
    cursor: nextBefore.length,
  };
}

/**
 * Converts a full Latin string written in Lexilogos notation to Arabic.
 */
export function transliterateLatinString(latinText: string): string {
  let result = '';
  let cursor = 0;
  for (const ch of latinText) {
    const next = applyLexilogosKey(result, cursor, cursor, ch);
    result = next.value;
    cursor = next.cursor;
  }
  return cleanComposedArabicText(result);
}
