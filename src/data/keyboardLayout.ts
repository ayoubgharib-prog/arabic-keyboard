export interface KeyDef {
  id: string;
  arabic: string;
  latin?: string;
  title: string;
  isDiacritic?: boolean;
  isWide?: boolean;
}

export interface KeyboardSection {
  id: string;
  keys: KeyDef[];
}

/**
 * Keyboard layout faithfully modeled after the Lexilogos Arabic keyboard reference image.
 * Rendered in RTL order so the rightmost key in each row matches the reference image.
 */
export const MAIN_LETTER_ROWS: KeyDef[][] = [
  [
    { id: 'alif', arabic: 'ا', latin: 'a', title: 'ألف' },
    { id: 'ba', arabic: 'ب', latin: 'b', title: 'باء' },
    { id: 'ta', arabic: 'ت', latin: 't', title: 'تاء' },
    { id: 'tha', arabic: 'ث', latin: "t'", title: 'ثاء' },
    { id: 'jim', arabic: 'ج', latin: 'j', title: 'جيم' },
    { id: 'ha', arabic: 'ح', latin: 'H', title: 'حاء' },
    { id: 'kha', arabic: 'خ', latin: "H'/K", title: 'خاء' },
    { id: 'dal', arabic: 'د', latin: 'd', title: 'دال' },
    { id: 'dhal', arabic: 'ذ', latin: "d'", title: 'ذال' },
    { id: 'ra', arabic: 'ر', latin: 'r', title: 'راء' },
    { id: 'zay', arabic: 'ز', latin: 'z', title: 'زاي' },
    { id: 'sin', arabic: 'س', latin: 's', title: 'سين' },
    { id: 'shin', arabic: 'ش', latin: "s'", title: 'شين' },
  ],
  [
    { id: 'sad', arabic: 'ص', latin: 'S', title: 'صاد' },
    { id: 'dad', arabic: 'ض', latin: 'D', title: 'ضاد' },
    { id: 'taa', arabic: 'ط', latin: 'T', title: 'طاء' },
    { id: 'zaa', arabic: 'ظ', latin: 'Z', title: 'ظاء' },
    { id: 'ayn', arabic: 'ع', latin: 'g', title: 'عين' },
    { id: 'ghayn', arabic: 'غ', latin: "g'", title: 'غين' },
    { id: 'fa', arabic: 'ف', latin: 'f', title: 'فاء' },
    { id: 'qaf', arabic: 'ق', latin: 'q', title: 'قاف' },
    { id: 'kaf', arabic: 'ك', latin: 'k', title: 'كاف' },
    { id: 'lam', arabic: 'ل', latin: 'l', title: 'لام' },
    { id: 'mim', arabic: 'م', latin: 'm', title: 'ميم' },
    { id: 'nun', arabic: 'ن', latin: 'n', title: 'نون' },
    { id: 'ha_soft', arabic: 'ه', latin: 'h', title: 'هاء' },
    { id: 'waw', arabic: 'و', latin: 'w/o', title: 'واو' },
    { id: 'ya', arabic: 'ي', latin: 'y/i', title: 'ياء' },
    { id: 'hamza', arabic: 'ء', latin: '-', title: 'همزة' },
  ],
];

export const HARAKAT_KEYS: KeyDef[] = [
  { id: 'fatha', arabic: '\u064E', latin: '=a', title: 'فتحة', isDiacritic: true },
  { id: 'fathatan', arabic: '\u064B', latin: '==a', title: 'تنوين فتح', isDiacritic: true },
  { id: 'damma', arabic: '\u064F', latin: '=u', title: 'ضمة', isDiacritic: true },
  { id: 'dammatan', arabic: '\u064C', latin: '==u', title: 'تنوين ضم', isDiacritic: true },
  { id: 'kasra', arabic: '\u0650', latin: '=i', title: 'كسرة', isDiacritic: true },
  { id: 'kasratan', arabic: '\u064D', latin: '==i', title: 'تنوين كسر', isDiacritic: true },
  { id: 'shadda', arabic: '\u0651', latin: '=w', title: 'شدة', isDiacritic: true },
  { id: 'sukun', arabic: '\u0652', latin: '=o', title: 'سكون', isDiacritic: true },
  { id: 'dagger_alif', arabic: '\u0670', latin: '', title: 'ألف خنجرية', isDiacritic: true },
  { id: 'sub_alif', arabic: '\u0656', latin: '', title: 'ألف سفلية', isDiacritic: true },
  { id: 'inv_damma', arabic: '\u0657', latin: '', title: 'ضمة مقلوبة', isDiacritic: true },
];

export const SPECIAL_FORMS_KEYS: KeyDef[] = [
  { id: 'alif_madda', arabic: 'آ', latin: 'aa', title: 'ألف مدة' },
  { id: 'alif_wasla', arabic: 'ٱ', latin: '', title: 'ألف وصل' },
  { id: 'alif_hamza_above', arabic: 'أ', latin: '-a', title: 'ألف بهمزة فوقية' },
  { id: 'alif_hamza_below', arabic: 'إ', latin: 'a--', title: 'ألف بهمزة تحتية' },
  { id: 'waw_hamza', arabic: 'ؤ', latin: 'w--', title: 'واو مهموزة' },
  { id: 'ya_hamza', arabic: 'ئ', latin: 'y--', title: 'ياء مهموزة' },
  { id: 'ta_marbuta', arabic: 'ة', latin: "t''/h'", title: 'تاء مربوطة' },
  { id: 'alif_maqsura', arabic: 'ى', latin: 'Y', title: 'ألف مقصورة' },
  { id: 'lam_alif', arabic: 'لا', latin: 'la', title: 'لام ألف' },
];

export const PUNCTUATION_AND_EXTENDED_KEYS: KeyDef[] = [
  { id: 'comma', arabic: '،', latin: ',', title: 'فاصلة عربية' },
  { id: 'semicolon', arabic: '؛', latin: ';', title: 'فاصلة منقوطة' },
  { id: 'question', arabic: '؟', latin: '?', title: 'علامة استفهام' },
  { id: 'guillemet_right', arabic: '»', latin: '', title: 'علامة تنصيص يمنى' },
  { id: 'guillemet_left', arabic: '«', latin: '', title: 'علامة تنصيص يسرى' },
  { id: 'tatweel', arabic: 'ـ', latin: '', title: 'تطويل (كشيدة)' },
  { id: 'qaf_3dots', arabic: 'ڨ', latin: "q'", title: 'قاف مثلثة (g مغاربية)' },
  { id: 'kaf_3dots', arabic: 'ڭ', latin: "k'", title: 'كاف مثلثة (g مغربية)' },
  { id: 'pe', arabic: 'پ', latin: "p / b'", title: 'باء مثلثة (p)' },
  { id: 've_alg', arabic: 'ڢ', latin: 'v', title: 'فاء بنقطة سفلية (v)' },
  { id: 've_mar', arabic: 'ڤ', latin: "f'", title: 'فاء مثلثة (v)' },
  { id: 'che', arabic: 'چ', latin: "c / j'", title: 'جيم مثلثة (ch)' },
];

export const NUMERAL_KEYS: KeyDef[] = [
  { id: 'num_0', arabic: '٠', latin: '0=', title: 'صفر' },
  { id: 'num_1', arabic: '١', latin: '1=', title: 'واحد' },
  { id: 'num_2', arabic: '٢', latin: '2=', title: 'اثنان' },
  { id: 'num_3', arabic: '٣', latin: '3=', title: 'ثلاثة' },
  { id: 'num_4', arabic: '٤', latin: '4=', title: 'أربعة' },
  { id: 'num_5', arabic: '٥', latin: '5=', title: 'خمسة' },
  { id: 'num_6', arabic: '٦', latin: '6=', title: 'ستة' },
  { id: 'num_7', arabic: '٧', latin: '7=', title: 'سبعة' },
  { id: 'num_8', arabic: '٨', latin: '8=', title: 'ثمانية' },
  { id: 'num_9', arabic: '٩', latin: '9=', title: 'تسعة' },
  { id: 'decimal_sep', arabic: '٫', latin: '', title: 'فاصل عشري' },
  { id: 'thousands_sep', arabic: '٬', latin: '', title: 'فاصل آلاف' },
  { id: 'percent', arabic: '٪', latin: '', title: 'نسبة مئوية' },
];
