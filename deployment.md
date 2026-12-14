# معلومات النشر على GitHub Pages (Deployment Guide)

## بيانات المستودع والموقع
- **المستودع (Repository):** `https://github.com/ayoubgharib-prog/arabic-keyboard.git`
- **المالك (Owner):** `ayoubgharib-prog`
- **اسم المستودع:** `arabic-keyboard`
- **الفرع الأساسي (Branch):** `main`
- **رابط الموقع المنشور (GitHub Pages URL):** `https://ayoubgharib-prog.github.io/arabic-keyboard/`

## آلية النشر التلقائي
يعتمد المشروع على ملف `.github/workflows/deploy.yml`:
1. عند كل دفع (`git push`) إلى فرع `main`، يتم تشغيل بناء تلقائي عبر GitHub Actions.
2. يتم تمرير المتغير `VITE_BASE_PATH=/arabic-keyboard/` لضبط مسارات الملفات الثابتة داخل `vite.config.ts`.
3. يُرفع مجلد المخرجات `dist/` تلقائياً إلى GitHub Pages.

## أوامر البناء المحلي
```bash
npm install --legacy-peer-deps
VITE_BASE_PATH=/arabic-keyboard/ npm run build
```

## أوامر إرسال التحديثات (Push)
```bash
git add .
git commit -m "تحديث الموقع"
git push origin main
```

## ملاحظة أمنية
لا تقم أبداً بحفظ أي `Personal Access Token` أو بيانات سرية داخل هذا الملف أو داخل أي ملف مرفوع إلى GitHub.
