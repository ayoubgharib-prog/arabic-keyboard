export type FontCategory = 'all' | 'handwriting' | 'calligraphy' | 'modern';

export interface ArabicFontDef {
  family: string;
  arabicName: string;
  category: Exclude<FontCategory, 'all'>;
  sample: string;
  weights?: string;
}

export const DEFAULT_FONT_FAMILY = 'IBM Plex Sans Arabic';

export const FONT_CATEGORIES: { id: FontCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'handwriting', label: 'يدوي ورقعة' },
  { id: 'calligraphy', label: 'نسخ وكوفي' },
  { id: 'modern', label: 'عصري' },
];

export const ARABIC_FONTS_CATALOG: ArabicFontDef[] = [
  // Handwriting & Ruqaa & Ink fonts
  {
    family: 'Aref Ruqaa',
    arabicName: 'عارف رقعة (كتابة يدوية)',
    category: 'handwriting',
    sample: 'جمال الخط العربي باليد',
    weights: '400;700',
  },
  {
    family: 'Aref Ruqaa Ink',
    arabicName: 'عارف رقعة حبر',
    category: 'handwriting',
    sample: 'مداد القلم والورق',
    weights: '400;700',
  },
  {
    family: 'Vibes',
    arabicName: 'فايبز (يدوي حر)',
    category: 'handwriting',
    sample: 'كتابة يدوية سلسة وعفوية',
    weights: '400',
  },
  {
    family: 'Lemonada',
    arabicName: 'ليمونادا (يدوي مستدير)',
    category: 'handwriting',
    sample: 'خط يدوي دافئ ومرح',
    weights: '400;600;700',
  },
  {
    family: 'Marhey',
    arabicName: 'مرحي (يدوي حيوي)',
    category: 'handwriting',
    sample: 'كلمات نابضة بالحياة',
    weights: '400;600;700',
  },
  {
    family: 'Rakkas',
    arabicName: 'رقّاص (يدوي جريء)',
    category: 'handwriting',
    sample: 'عناوين بخط اليد',
    weights: '400',
  },
  {
    family: 'Gulzar',
    arabicName: 'غلزار (نستعليق يدوي)',
    category: 'handwriting',
    sample: 'روائع الأدب والشعر',
    weights: '400',
  },
  {
    family: 'Katibeh',
    arabicName: 'كتيبة (زخرفي حر)',
    category: 'handwriting',
    sample: 'أسلوب عربي أصيل',
    weights: '400',
  },
  {
    family: 'Qahiri',
    arabicName: 'قاهري (فني حر)',
    category: 'handwriting',
    sample: 'خط عربي بلمسة حرة',
    weights: '400',
  },
  {
    family: 'Blaka',
    arabicName: 'بلاكا (خط حبر)',
    category: 'handwriting',
    sample: 'حروف بالحبر الأسود',
    weights: '400',
  },
  {
    family: 'Lalezar',
    arabicName: 'لاله‌زار (عريض فني)',
    category: 'handwriting',
    sample: 'عنوان بارز وقوي',
    weights: '400',
  },
  {
    family: 'Fustat',
    arabicName: 'فسطاط (معماري يدوي)',
    category: 'handwriting',
    sample: 'توازن الحرف العربي',
    weights: '400;700',
  },
  {
    family: 'Handjet',
    arabicName: 'هاندجت (منقّط يدوي)',
    category: 'handwriting',
    sample: 'كتابة رقمية بلمسة يدوية',
    weights: '400;700',
  },

  // Classical Naskh & Kufi Calligraphy
  {
    family: 'Amiri',
    arabicName: 'أميري (نسخ كلاسيكي)',
    category: 'calligraphy',
    sample: 'بسم الله الرحمن الرحيم',
    weights: '400;700',
  },
  {
    family: 'Scheherazade New',
    arabicName: 'شهرزاد (نسخ تراثي)',
    category: 'calligraphy',
    sample: 'حكايات الشرق في سطور',
    weights: '400;700',
  },
  {
    family: 'Lateef',
    arabicName: 'لطيف (نسخ ناعم)',
    category: 'calligraphy',
    sample: 'وضوح القراءة وصفاء الحرف',
    weights: '400;700',
  },
  {
    family: 'Noto Naskh Arabic',
    arabicName: 'نوتو نسخ عربي',
    category: 'calligraphy',
    sample: 'نسخ مطبعي رصين ومتقن',
    weights: '400;600;700',
  },
  {
    family: 'Mirza',
    arabicName: 'ميرزا (نستعليق متزن)',
    category: 'calligraphy',
    sample: 'الكتابة العربية الأصيلة',
    weights: '400;700',
  },
  {
    family: 'Reem Kufi',
    arabicName: 'ريم كوفي (كوفي فاطمي)',
    category: 'calligraphy',
    sample: 'أصالة الخط الكوفي',
    weights: '400;700',
  },
  {
    family: 'Reem Kufi Fun',
    arabicName: 'ريم كوفي فن',
    category: 'calligraphy',
    sample: 'كوفي عصري بلمسة مرنة',
    weights: '400;700',
  },
  {
    family: 'Noto Kufi Arabic',
    arabicName: 'نوتو كوفي عربي',
    category: 'calligraphy',
    sample: 'هندسة الخط الكوفي الحديث',
    weights: '400;600;700',
  },
  {
    family: 'Harmattan',
    arabicName: 'هارماتان (نسخ واضح)',
    category: 'calligraphy',
    sample: 'قراءة مريحة لجميع الأعمار',
    weights: '400;700',
  },
  {
    family: 'Markazi Text',
    arabicName: 'مركزي (نصوص أدبية)',
    category: 'calligraphy',
    sample: 'متانة السطر العربي',
    weights: '400;600;700',
  },

  // Modern Sans & Editorial
  {
    family: 'IBM Plex Sans Arabic',
    arabicName: 'IBM بليكس (الافتراضي)',
    category: 'modern',
    sample: 'الكتابة العربية الذكية',
    weights: '400;500;600;700',
  },
  {
    family: 'Cairo',
    arabicName: 'القاهرة (عصري)',
    category: 'modern',
    sample: 'تصميم حديث وواضح',
    weights: '400;600;700',
  },
  {
    family: 'Tajawal',
    arabicName: 'تجوال (ناعم)',
    category: 'modern',
    sample: 'انسيابية وجمال في القراءة',
    weights: '400;500;700',
  },
  {
    family: 'Alexandria',
    arabicName: 'الإسكندرية (هندسي)',
    category: 'modern',
    sample: 'حداثة الحرف والسطر',
    weights: '400;600;700',
  },
  {
    family: 'Readex Pro',
    arabicName: 'ريدكس برو',
    category: 'modern',
    sample: 'وضوح عالٍ على الشاشات',
    weights: '400;600;700',
  },
  {
    family: 'Almarai',
    arabicName: 'المراعي',
    category: 'modern',
    sample: 'سلاسة التعبير والكتابة',
    weights: '400;700',
  },
  {
    family: 'El Messiri',
    arabicName: 'المسيري (أنيق)',
    category: 'modern',
    sample: 'مزيج الأصالة والمعاصرة',
    weights: '400;600;700',
  },
  {
    family: 'Changa',
    arabicName: 'تشانغا (هندسي بارز)',
    category: 'modern',
    sample: 'بنية هندسية متماسكة',
    weights: '400;600;700',
  },
  {
    family: 'Mada',
    arabicName: 'مدى',
    category: 'modern',
    sample: 'بساطة ووضوح بلا تكلف',
    weights: '400;600;700',
  },
  {
    family: 'Vazirmatn',
    arabicName: 'وزير متن',
    category: 'modern',
    sample: 'خط متوازن للنصوص الطويلة',
    weights: '400;600;700',
  },
  {
    family: 'Baloo Bhaijaan 2',
    arabicName: 'بالو بهايجان (مستدير)',
    category: 'modern',
    sample: 'حروف ناعمة ودافئة',
    weights: '400;600;700',
  },
  {
    family: 'Rubik',
    arabicName: 'روبيك',
    category: 'modern',
    sample: 'توازن حديث للعناوين والنص',
    weights: '400;600;700',
  },
];

const loadedFamilies = new Set<string>(['IBM Plex Sans Arabic', 'JetBrains Mono', 'Outfit', 'Aref Ruqaa']);
let catalogPreloaded = false;

export function buildFontCssValue(family: string): string {
  const safe = family.replace(/['"\\<>]/g, '').trim() || DEFAULT_FONT_FAMILY;
  return `"${safe}", var(--font-sans)`;
}

export function getFontDisplayName(family: string): string {
  const clean = family.replace(/['"]/g, '').trim();
  const found = ARABIC_FONTS_CATALOG.find(
    (f) => f.family.toLowerCase() === clean.toLowerCase()
  );
  return found ? found.arabicName : clean || DEFAULT_FONT_FAMILY;
}

export function loadGoogleFont(family: string, weights?: string): void {
  if (typeof document === 'undefined') return;
  const clean = family.replace(/['"\\<>]/g, '').trim();
  if (!clean || loadedFamilies.has(clean)) return;
  loadedFamilies.add(clean);

  const catalogMatch = ARABIC_FONTS_CATALOG.find(
    (f) => f.family.toLowerCase() === clean.toLowerCase()
  );
  const resolvedWeights = weights ?? catalogMatch?.weights;
  const encoded = clean.replace(/\s+/g, '+');
  const familyParam = resolvedWeights ? `${encoded}:wght@${resolvedWeights}` : encoded;
  const href = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.arabitypeFont = clean;
  document.head.appendChild(link);
}

/** Lazy-loads all catalog fonts in compact batches when the user opens the Font Picker. */
export function preloadCatalogGoogleFonts(): void {
  if (typeof document === 'undefined' || catalogPreloaded) return;
  catalogPreloaded = true;

  const missing = ARABIC_FONTS_CATALOG.filter((f) => !loadedFamilies.has(f.family));
  const chunkSize = 10;
  for (let i = 0; i < missing.length; i += chunkSize) {
    const chunk = missing.slice(i, i + chunkSize);
    const params = chunk
      .map((f) => {
        loadedFamilies.add(f.family);
        const w = f.weights || '400;700';
        return `family=${f.family.replace(/\s+/g, '+')}:wght@${w}`;
      })
      .join('&');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${params}&display=swap`;
    link.dataset.arabitypeCatalogBatch = String(i / chunkSize);
    document.head.appendChild(link);
  }
}
