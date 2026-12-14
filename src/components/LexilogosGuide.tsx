import React, { useState } from 'react';
import { transliterateLatinString } from '../utils/transliteration';

interface RuleRow {
  arabic: string;
  latin: string;
  note: string;
}

const EMPHATIC_AND_DOTS: RuleRow[] = [
  { arabic: 'ح · خ · ص · ض · ط · ظ', latin: 'H · K · S · D · T · Z', note: 'الحروف المفخمة والخاء بالحروف الكبيرة' },
  { arabic: 'ث · خ · ذ · ش', latin: "t' · H' · d' · s'", note: 'إضافة فاصلة عليا للحرف المنقوط' },
  { arabic: 'ض · ظ · غ', latin: "S' · T' · g'", note: 'بدائل منقوطة بالفاصلة العليا' },
  { arabic: 'و · ي', latin: 'w / o · y / i', note: 'الواو والياء باستخدام w/o و y/i' },
  { arabic: 'عربي / إنجليزي', latin: 'Shift × 2', note: 'اضغط Shift مرتين للتبديل السريع' },
];

const SPECIAL_RULES: RuleRow[] = [
  { arabic: 'ء', latin: '-', note: 'همزة منفردة' },
  { arabic: 'أ', latin: '-a', note: 'ألف بهمزة فوقية' },
  { arabic: 'ءا', latin: '--a', note: 'همزة تليها ألف' },
  { arabic: 'إ', latin: 'a--', note: 'ألف بهمزة تحتية' },
  { arabic: 'ؤ', latin: 'w--', note: 'واو مهموزة' },
  { arabic: 'ئ', latin: 'y--', note: 'ياء مهموزة' },
  { arabic: 'آ', latin: 'aa', note: 'ألف مدة' },
  { arabic: 'ى', latin: 'Y', note: 'ألف مقصورة' },
  { arabic: 'ة', latin: "t'' / h'", note: 'تاء مربوطة' },
  { arabic: 'لا', latin: 'la', note: 'لام ألف' },
];

const HARAKAT_RULES: RuleRow[] = [
  { arabic: 'ـَ · ـِ · ـُ', latin: '=a · =i · =u', note: 'فتحة · كسرة · ضمة' },
  { arabic: 'ـً · ـٍ · ـٌ', latin: '==a · ==i · ==u', note: 'تنوين فتح · كسر · ضم' },
  { arabic: 'ـّ', latin: '=w', note: 'شدة' },
  { arabic: 'ـْ', latin: '=o', note: 'سكون' },
  { arabic: '٠ – ٩', latin: '0= – 9=', note: 'الأرقام العربية الشرقية' },
];

const EXTENDED_RULES: RuleRow[] = [
  { arabic: 'ڨ', latin: "q'", note: 'صوت g (الجزائر، تونس)' },
  { arabic: 'ڭ', latin: "k'", note: 'صوت g (المغرب)' },
  { arabic: 'پ', latin: "p / b'", note: 'صوت p' },
  { arabic: 'ڢ', latin: 'v', note: 'صوت v (الجزائر، تونس)' },
  { arabic: 'ڤ', latin: "f'", note: 'صوت v (المغرب)' },
  { arabic: 'چ', latin: "c / j'", note: 'صوت ch' },
];

interface LexilogosGuideProps {
  onSendToEditor: (arabicText: string) => void;
}

export const LexilogosGuide: React.FC<LexilogosGuideProps> = ({ onSendToEditor }) => {
  const [latinSample, setLatinSample] = useState("mrHba bkm fi lwHh' almfatiH algrbit''");
  const convertedPreview = transliterateLatinString(latinSample);

  const renderGroup = (title: string, rows: RuleRow[]) => (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {rows.map((row, idx) => (
          <div
            key={idx}
            className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-base font-semibold text-rose-900 dark:text-rose-300 shrink-0">
                {row.arabic}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{row.note}</span>
            </div>
            <span
              dir="ltr"
              className="font-mono-code text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md shrink-0"
            >
              {row.latin}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section id="shortcuts-guide" className="py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-2xl mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          دليل التحويل من الإنجليزية إلى العربية
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          يعتمد المحرر وإضافة المتصفح نفس قواعد Lexilogos القياسية لترجمة الحروف الإنجليزية مباشرة إلى مقابلها بالعربية دون الحاجة لتثبيت لوحة مفاتيح في نظام التشغيل.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {renderGroup('الحروف المفخمة والمنقوطة', EMPHATIC_AND_DOTS)}
        {renderGroup('التشكيل والأرقام الشرقية', HARAKAT_RULES)}
        {renderGroup('الهمزات والحروف الخاصة', SPECIAL_RULES)}
        {renderGroup('الحروف الإضافية للأصوات الأجنبية', EXTENDED_RULES)}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              محوّل النصوص السريع
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ألصق نصاً مكتوباً بالحروف اللاتينية لتحويله دفعة واحدة إلى العربية
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSendToEditor(convertedPreview)}
            disabled={!convertedPreview.trim()}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-700 text-white hover:bg-slate-800 dark:hover:bg-blue-600 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            إدراج النتيجة في المحرر
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="latin-batch-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              النص بالرموز الإنجليزية
            </label>
            <textarea
              id="latin-batch-input"
              dir="ltr"
              rows={3}
              data-arabic-kb-native="true"
              value={latinSample}
              onChange={(e) => setLatinSample(e.target.value)}
              className="w-full font-mono-code text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-slate-900 dark:text-slate-100 outline-none focus:border-blue-700 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-colors resize-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              النتيجة بالعربية
            </span>
            <div className="w-full min-h-[86px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 px-3.5 py-2.5 text-base text-slate-900 dark:text-slate-100 leading-relaxed">
              {convertedPreview || 'تظهر الترجمة العربية هنا'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
