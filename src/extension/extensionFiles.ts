import { base64ToUint8Array, buildZipBlob, ZipFileEntry } from '../utils/zipBuilder';

const ICON_16_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABtklEQVR42mNgoBUwC38pYxn6wsEm+IWDfeBzGZINsAh7sdg65MV/u8Dn/x39ny8mSTNQI4918IvvQJv/O/k//+/q++yzh/czHqINsA16EQPT7Obz7L+n17P/Ph5PY4g2wCHg+W5niM2HvbyeHfb1ePo/yPXhbqI0A22VcfZ7/htkM9DZOX7uT3NCXB/8j3O6+jvD/pQEQQNcfJ8XuAM1A23+7e35TCTU5Z5IvNOV31n2J/4X2ewvIGiAu/ez816ez/77uj9dDxPLsTu2vtR6z/8Gi43n8WoGBpYOSLOf+5P/YS53t6c4nG/Isz3cUGG1c3ujxfr/PaZL/k81mqWB0wBgSDf7AzWHu9z5n+R48X+O3dH/5da7/jdZrPvfa7r4/3Sj6f8X6Pc14zTA3+3J4wig5kTHS4ez7E40AJ3d0GCxoaHbdGnDDMNphxfrdf9fp13/GKvmYNeHDpHOt/8nO5z/n2l/0gFdfpluu8N67br/uzSK/h9Sy7LBMCDG6frsFIdz/4F+fozLhbs1Ch8fVU37f04pZjaGJNDPJsDQdii13quDy4DDqhk6Z5TjHK4pBJtQLdcCAMprz33LcodvAAAAAElFTkSuQmCC';

const ICON_32_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAD30lEQVR42u3VS0wTeRwHcA4cOHDwwNFkfSCiPKyiUOmTtkBpaaFQwAe7oiK+qnZ1VVZ8zIJvNPiIolExoSaKZMWIj2gN4lvBKCruQ9y4ip3OhgMHDz1w+PqbKYPdJoQCrdHESeY088/n95v/7/+dsLDv17d4JRf9Z5MWckxqAcfIrByjyOMYlcVt+yJ4ShE3lnDMLuBAOBT5HJQWN9S5bmhy3GNDXgDhm31x1WccWrO7POQF0Gd/KeB5/8d1ZjfSTezLkOIESwbDM0wsMo0s9AZWErIC5PlcjYin+eLZXjzLwMKQxVaHBCc4XJnHdfvhfYT3ibgxi0W23tVtznSFB70AmnSdiGt53CR07tQbWaeIm/QumDNcsKR364JegNridgi4eQDnP3uJwcCWiHgO4fnp71Cke3M6qDjBEXR/1HonXcCpcw/dkUY9G2nKdHlEfI62Cz9pXn1crO6ICFoBtN/Ffji/5w7xeU7GB4c1/V/M1b7mcZSqn2GZqq04aAUQfs0XN3j3PFt8XqB7m83jCzSdhD/FctVjrFbcbQ4KTnAU3X2ZIu6d9B66ByZ9nvZ1+IK0zp4lhK9QPsIaxR2sl93s25R6LWrUBVDXdj8ctOc1/u+VqZ/U8Ljdi6Mi9Sq2SS/ZR10ATXp7f8AIOJ1x/qhJ/d+zKR9I7Yrb2NCPM9KL2JFy/uGocOo62h/PzfjQNdj7G2TOrorUK/hN2oSdKeexb9YZHJh5OnrEBRBeZfTBKWBQqPsHxZq/sDDtBcpUT0Cd42d5K3XuxObZXnxXcgPhDhxMqsPRGcerRlwA4W8/4+8pYHj8T8KfY6mqXcDXEr5RdoPwy6iUXhjADyWdQu2MWpyUHOoaEU6wXMTzBPyNgC/qx1cp7xN+S8C39OO7k89h/6x6AT9G+CnJQdRPq8bZhF3yYRdAk17L5zqPzyH8R80fhHfwATOAl8uuE96MKhGfWY/DSSdxbPpR1BHuSKzGuYQd+D2eqR0WTnAERWuPGK08TtHqoZAZ8lwfn34kqk5ywONI3IsGwi/EbUPz1F97rseuC/wPSZOe65PrhPPR2t4U6PoziXuaGhK2oyluKy5PLQfhaJm8OjfgAihaG31znY9WGjhroOsb4yutIn4jdi1uTbbh3qSljQEtpq7HEO7xzfU1iru9lHAB/90uxm2NuDJlYy+Pt8bYcH9SGdomlnieTZgfOeRimvRSynX45vo6ecuJ4Q6xM9Z+ojVmpYC3TyxBx4R56BxfWDrkQurcSp+doc4Z+qMxv8hbGDpq8cMt4HbMynj67Exb9EKGOmdejStg/v7BYg37fn1t1ycfs9+hTuaDTwAAAABJRU5ErkJggg==';

const ICON_48_B64 =
  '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';

const ICON_128_B64 =
  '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';

const MANIFEST_JSON = `{
  "manifest_version": 3,
  "name": "ArabiType — لوحة المفاتيح العربية",
  "version": "1.3.2",
  "description": "لوحة مفاتيح عربية بصرية بتصميم زجاجي عصري، أو تحويل مباشر من لوحة المفاتيح الإنجليزية إلى العربية وفق نظام Lexilogos.",
  "icons": {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "permissions": ["storage", "activeTab", "scripting"],
  "host_permissions": ["<all_urls>"],
  "background": {
    "service_worker": "background.js"
  },
  "action": {
    "default_popup": "popup.html",
    "default_title": "ArabiType — لوحة المفاتيح العربية",
    "default_icon": {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["transliterate.js", "content.js"],
      "run_at": "document_end",
      "all_frames": true
    }
  ]
}
`;

const BACKGROUND_JS = `async function injectIntoTab(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      files: ['transliterate.js', 'content.js']
    });
  } catch (_) {
    // Restricted browser pages (chrome://, edge://, Chrome Web Store) cannot be scripted
  }
}

async function injectAllOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
    for (const tab of tabs) {
      if (tab.id) {
        injectIntoTab(tab.id);
      }
    }
  } catch (_) {}
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['mode', 'theme', 'showHints'], (res) => {
    const defaults = {};
    if (!res.mode) defaults.mode = 'visual';
    if (!res.theme) defaults.theme = 'light';
    if (res.showHints === undefined) defaults.showHints = true;
    if (Object.keys(defaults).length > 0) {
      chrome.storage.local.set(defaults);
    }
  });
  injectAllOpenTabs();
});

chrome.runtime.onStartup.addListener(() => {
  injectAllOpenTabs();
});
`;

const TRANSLITERATE_JS = `(function () {
  const SINGLE_CHAR_MAP = {
    a: 'ا', b: 'ب', t: 'ت', j: 'ج', H: 'ح', K: 'خ', d: 'د', r: 'ر', z: 'ز',
    s: 'س', S: 'ص', D: 'ض', T: 'ط', Z: 'ظ', g: 'ع', f: 'ف', q: 'ق',
    k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', o: 'و', y: 'ي', i: 'ي', Y: 'ى',
    '-': 'ء', p: 'پ', v: 'ڢ', c: 'چ', ',': '،', ';': '؛', '?': '؟'
  };

  const APOSTROPHE_MAP = {
    'ت': 'ث', 'ث': 'ة', 'ح': 'خ', 'د': 'ذ', 'س': 'ش', 'ص': 'ض', 'ط': 'ظ',
    'ع': 'غ', 'ه': 'ة', 'ق': 'ڨ', 'ك': 'ڭ', 'ب': 'پ', 'ف': 'ڤ', 'ج': 'چ'
  };

  const DIGIT_MAP = {
    '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
    '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩'
  };

  const TANWIN_MAP = { a: '\\u064B', i: '\\u064D', u: '\\u064C' };
  const HARAKAT_MAP = { a: '\\u064E', i: '\\u0650', u: '\\u064F', w: '\\u0651', o: '\\u0652' };
  const MARKER = '\\u200C';

  function applyLexilogosKey(currentValue, selectionStart, selectionEnd, key) {
    let before = currentValue.slice(0, selectionStart);
    const after = currentValue.slice(selectionEnd);

    if (before.endsWith('ء' + MARKER)) {
      if (key === 'a') {
        const nextBefore = before.slice(0, -2) + 'ءا';
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 2, insertText: 'ءا' };
      }
      before = before.slice(0, -1);
    }

    if (key === '=') {
      const prevChar = before.slice(-1);
      if (prevChar && DIGIT_MAP[prevChar]) {
        const nextBefore = before.slice(0, -1) + DIGIT_MAP[prevChar];
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 1, insertText: DIGIT_MAP[prevChar] };
      }
      const nextBefore = before + '=';
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: '=' };
    }

    if (before.endsWith('==') && TANWIN_MAP[key]) {
      const nextBefore = before.slice(0, -2) + TANWIN_MAP[key];
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 2, insertText: TANWIN_MAP[key] };
    }

    if (before.endsWith('=') && !before.endsWith('==') && HARAKAT_MAP[key]) {
      const nextBefore = before.slice(0, -1) + HARAKAT_MAP[key];
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 1, insertText: HARAKAT_MAP[key] };
    }

    if (key === "'") {
      const prevChar = before.slice(-1);
      if (prevChar && APOSTROPHE_MAP[prevChar]) {
        const nextBefore = before.slice(0, -1) + APOSTROPHE_MAP[prevChar];
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 1, insertText: APOSTROPHE_MAP[prevChar] };
      }
      const nextBefore = before + "'";
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: "'" };
    }

    if (key === '-') {
      if (before.endsWith('اء')) {
        const nextBefore = before.slice(0, -2) + 'إ';
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 2, insertText: 'إ' };
      }
      if (before.endsWith('وء')) {
        const nextBefore = before.slice(0, -2) + 'ؤ';
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 2, insertText: 'ؤ' };
      }
      if (before.endsWith('يء')) {
        const nextBefore = before.slice(0, -2) + 'ئ';
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 2, insertText: 'ئ' };
      }
      if (before.endsWith('ء')) {
        const nextBefore = before + MARKER;
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: MARKER };
      }
      const nextBefore = before + 'ء';
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: 'ء' };
    }

    if (key === 'a') {
      if (before.endsWith('ء')) {
        const nextBefore = before.slice(0, -1) + 'أ';
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 1, insertText: 'أ' };
      }
      if (before.endsWith('ا')) {
        const nextBefore = before.slice(0, -1) + 'آ';
        return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 1, insertText: 'آ' };
      }
      const nextBefore = before + 'ا';
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: 'ا' };
    }

    const mapped = SINGLE_CHAR_MAP[key];
    if (mapped !== undefined) {
      const nextBefore = before + mapped;
      return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: mapped };
    }

    const nextBefore = before + key;
    return { value: nextBefore + after, cursor: nextBefore.length, deleteCount: 0, insertText: key };
  }

  window.__ArabicLexilogosEngine = { applyLexilogosKey };
})();
`;

const POPUP_HTML = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ArabiType — لوحة المفاتيح العربية</title>
    <link rel="icon" type="image/png" href="icons/icon32.png" />
    <link rel="stylesheet" href="popup.css" />
  </head>
  <body>
    <main class="popup">
      <header class="header">
        <div class="brand-row">
          <h1 class="brand-logo" dir="ltr">ArabiType</h1>
          <span class="brand-sep" aria-hidden="true"></span>
          <span class="title">لوحة المفاتيح العربية</span>
        </div>
        <p class="subtitle">اختر طريقة الكتابة في جميع صفحات الويب</p>
      </header>

      <section class="modes" role="radiogroup" aria-label="وضع الإضافة">
        <button type="button" class="mode-btn" data-mode="visual">
          <span class="mode-name">1. لوحة المفاتيح البصرية</span>
          <span class="mode-desc">إظهار لوحة المفاتيح الزجاجية عند النقر على حقل النص</span>
        </button>

        <button type="button" class="mode-btn" data-mode="transliterate">
          <span class="mode-name">2. التحويل التلقائي المباشر</span>
          <span class="mode-desc">الكتابة بالإنجليزية وتحويلها للعربية فوراً (اضغط Shift مرتين للتبديل للإنجليزية والعكس)</span>
        </button>

        <button type="button" class="mode-btn" data-mode="disabled">
          <span class="mode-name">3. تعطيل الإضافة</span>
          <span class="mode-desc">إيقاف اللوحة البصرية والتحويل التلقائي مؤقتاً</span>
        </button>
      </section>

      <button type="button" class="action-btn" id="open-kb-now">
        إظهار اللوحة الزجاجية في الصفحة الحالية
      </button>

      <section class="settings">
        <div class="setting-row">
          <span class="setting-label">مظهر الكيبورد الزجاجي</span>
          <div class="segmented">
            <button type="button" class="seg-btn" data-theme="light">فاتح</button>
            <button type="button" class="seg-btn" data-theme="dark">داكن</button>
          </div>
        </div>
        <div class="setting-row">
          <span class="setting-label">إظهار اختصارات Lexilogos</span>
          <div class="segmented">
            <button type="button" class="seg-btn" data-hints="show">إظهار</button>
            <button type="button" class="seg-btn" data-hints="hide">إخفاء</button>
          </div>
        </div>
      </section>

      <p class="status-line" id="status-line"></p>
    </main>
    <script src="popup.js"></script>
  </body>
</html>
`;

const POPUP_CSS = `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  width: 348px;
  font-family: "Segoe UI", Tahoma, Arial, sans-serif;
  background: #f6f7f9;
  color: #0f172a;
  padding: 16px;
}

.header {
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.brand-logo {
  font-family: "Outfit", "Segoe UI", system-ui, sans-serif;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  background: linear-gradient(135deg, #1d4ed8 0%, #4f46e5 48%, #be123c 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-sep {
  width: 1px;
  height: 14px;
  background: #cbd5e1;
}

.title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}

.subtitle {
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}

.modes {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.mode-btn {
  width: 100%;
  text-align: right;
  padding: 11px 12px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition: border-color 0.15s ease, background-color 0.15s ease;
  font-family: inherit;
}

.mode-btn:hover {
  border-color: #94a3b8;
}

.mode-btn.active {
  border-color: #1e40af;
  background: #eff6ff;
}

.mode-name {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.mode-btn.active .mode-name {
  color: #1e3a8a;
}

.mode-desc {
  font-size: 11.5px;
  color: #64748b;
  line-height: 1.45;
}

.action-btn {
  width: 100%;
  padding: 9px 12px;
  margin-bottom: 12px;
  border-radius: 9px;
  border: 1px solid #1e40af;
  background: #1e40af;
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.action-btn:hover {
  background: #1e3a8a;
}

.action-btn.hidden {
  display: none;
}

.settings {
  border-top: 1px solid #e2e8f0;
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.setting-label {
  font-size: 12px;
  font-weight: 500;
  color: #334155;
}

.segmented {
  display: inline-flex;
  background: #e2e8f0;
  padding: 2px;
  border-radius: 8px;
  gap: 2px;
}

.seg-btn {
  border: none;
  background: transparent;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 500;
  color: #475569;
  cursor: pointer;
  font-family: inherit;
}

.seg-btn.active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.status-line {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  font-size: 11.5px;
  color: #475569;
  line-height: 1.4;
}
`;

const POPUP_JS = `document.addEventListener('DOMContentLoaded', () => {
  const modeButtons = document.querySelectorAll('.mode-btn');
  const themeButtons = document.querySelectorAll('[data-theme]');
  const hintButtons = document.querySelectorAll('[data-hints]');
  const openKbBtn = document.getElementById('open-kb-now');
  const statusLine = document.getElementById('status-line');

  const currentState = {
    mode: 'visual',
    theme: 'light',
    showHints: true
  };

  function setStatus(text) {
    if (statusLine) statusLine.textContent = text;
  }

  function renderState() {
    modeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === currentState.mode);
    });
    themeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === currentState.theme);
    });
    hintButtons.forEach((btn) => {
      btn.classList.toggle('active', (btn.dataset.hints === 'show') === currentState.showHints);
    });
    if (openKbBtn) {
      openKbBtn.classList.toggle('hidden', currentState.mode !== 'visual');
    }
  }

  async function syncToActiveTab(forceShow) {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || !tab.id || !tab.url || (!tab.url.startsWith('http://') && !tab.url.startsWith('https://') && !tab.url.startsWith('file://'))) {
        setStatus('افتح موقع ويب لتفعيل الإضافة عليه (صفحات المتصفح الداخلية محمية).');
        return;
      }

      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id, allFrames: true },
          files: ['transliterate.js', 'content.js']
        });
      } catch (_) {}

      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: 'ARABIC_KB_SYNC',
          state: { ...currentState },
          forceShow: Boolean(forceShow)
        });
      } catch (_) {}

      if (currentState.mode === 'visual') {
        setStatus(forceShow ? 'تم إظهار لوحة المفاتيح الزجاجية في الصفحة.' : 'الوضع البصري نشط: اضغط على أي حقل كتابة في الصفحة.');
      } else if (currentState.mode === 'transliterate') {
        setStatus('التحويل التلقائي نشط: اكتب بالإنجليزية داخل أي حقل في الصفحة.');
      } else {
        setStatus('الإضافة معطلة حالياً.');
      }
    } catch (_) {
      setStatus('تم حفظ الإعدادات.');
    }
  }

  function saveAndSync(forceShow) {
    renderState();
    chrome.storage.local.set({ ...currentState }, () => {
      syncToActiveTab(forceShow);
    });
  }

  chrome.storage.local.get(['mode', 'theme', 'showHints'], (res) => {
    currentState.mode = res.mode || 'visual';
    currentState.theme = res.theme || 'light';
    currentState.showHints = res.showHints !== false;
    renderState();
    syncToActiveTab(false);
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentState.mode = btn.dataset.mode;
      saveAndSync(false);
    });
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentState.theme = btn.dataset.theme;
      saveAndSync(false);
    });
  });

  hintButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentState.showHints = btn.dataset.hints === 'show';
      saveAndSync(false);
    });
  });

  if (openKbBtn) {
    openKbBtn.addEventListener('click', () => {
      currentState.mode = 'visual';
      saveAndSync(true);
    });
  }
});
`;

const CONTENT_JS = `(function () {
  if (typeof window.__arabicGlassKeyboardCleanup === 'function') {
    try { window.__arabicGlassKeyboardCleanup(); } catch (_) {}
  }
  window.__arabicGlassKeyboardLoaded = true;
  const ac = new AbortController();
  const listenerOpts = { capture: true, signal: ac.signal };
  let destroyed = false;

  const ROWS = [
    [
      ['ا', 'a'], ['ب', 'b'], ['ت', 't'], ['ث', "t'"], ['ج', 'j'],
      ['ح', 'H'], ['خ', "H'/K"], ['د', 'd'], ['ذ', "d'"], ['ر', 'r'],
      ['ز', 'z'], ['س', 's'], ['ش', "s'"]
    ],
    [
      ['ص', 'S'], ['ض', 'D'], ['ط', 'T'], ['ظ', 'Z'], ['ع', 'g'],
      ['غ', "g'"], ['ف', 'f'], ['ق', 'q'], ['ك', 'k'], ['ل', 'l'],
      ['م', 'm'], ['ن', 'n'], ['ه', 'h'], ['و', 'w/o'], ['ي', 'y/i'], ['ء', '-']
    ],
    [
      ['آ', 'aa'], ['أ', '-a'], ['إ', 'a--'], ['ؤ', 'w--'], ['ئ', 'y--'],
      ['ة', "t''/h'"], ['ى', 'Y'], ['لا', 'la'], ['،', ','], ['؛', ';'], ['؟', '?']
    ]
  ];

  const HARAKAT_ROW = [
    ['\\u064E', '=a'], ['\\u064B', '==a'], ['\\u064F', '=u'], ['\\u064C', '==u'],
    ['\\u0650', '=i'], ['\\u064D', '==i'], ['\\u0651', '=w'], ['\\u0652', '=o'],
    ['٠', '0='], ['١', '1='], ['٢', '2='], ['٣', '3='], ['٤', '4='],
    ['٥', '5='], ['٦', '6='], ['٧', '7='], ['٨', '8='], ['٩', '9=']
  ];

  let state = {
    mode: 'visual',
    theme: 'light',
    showHints: true
  };

  let activeElement = null;
  let hostEl = null;
  let shadowRoot = null;
  let showExtraRow = false;
  let keyboardVisible = false;
  let isExpanded = false;
  let dragOffset = { x: 0, y: 0 };

  function isEditableElement(el) {
    if (!el || el === hostEl || !(el instanceof Element)) return false;
    if (hostEl && hostEl.contains(el)) return false;
    if (el.closest && el.closest('[data-arabic-kb-native="true"]')) return false;
    if (el.tagName === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (el.tagName === 'INPUT') {
      const type = (el.type || 'text').toLowerCase();
      const allowed = ['text', 'search', 'email', 'url', 'tel', ''];
      return allowed.includes(type) && !el.readOnly && !el.disabled;
    }
    return Boolean(el.isContentEditable);
  }

  function findEditableFromNode(node) {
    let cur = node;
    while (cur && cur !== document && cur !== document.documentElement) {
      if (isEditableElement(cur)) {
        if (cur.isContentEditable) {
          return cur.closest('[contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]') || cur;
        }
        return cur;
      }
      cur = cur.parentNode || cur.host;
    }
    return null;
  }

  function getEditableTarget(event) {
    const path = event.composedPath ? event.composedPath() : [event.target];
    for (const node of path) {
      if (!node) continue;
      if (node === hostEl) return null;
      if (hostEl && node instanceof Node && hostEl.contains(node)) return null;
      if (isEditableElement(node)) {
        if (node.isContentEditable) {
          return node.closest('[contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]') || node;
        }
        return node;
      }
    }
    return null;
  }

  function getDeepActiveElement() {
    let cur = document.activeElement;
    while (cur && cur.shadowRoot && cur.shadowRoot.activeElement) {
      cur = cur.shadowRoot.activeElement;
    }
    return cur;
  }

  function getLiveTarget() {
    if (activeElement && document.contains(activeElement) && isEditableElement(activeElement)) {
      return activeElement;
    }
    const fromActive = findEditableFromNode(getDeepActiveElement());
    if (fromActive) {
      activeElement = fromActive;
      return fromActive;
    }
    return null;
  }

  function setNativeValue(el, value, cursor) {
    const proto = el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) {
      setter.call(el, value);
    } else {
      el.value = value;
    }
    try {
      el.setSelectionRange(cursor, cursor);
    } catch (_) {}
    el.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true, data: value }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function insertTextAtCursor(el, text) {
    const target = el || getLiveTarget();
    if (!target) return;
    target.focus();
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      let start = target.value.length;
      let end = target.value.length;
      try {
        if (typeof target.selectionStart === 'number') {
          start = target.selectionStart;
          end = target.selectionEnd ?? start;
        }
      } catch (_) {}
      const next = target.value.slice(0, start) + text + target.value.slice(end);
      setNativeValue(target, next, start + text.length);
      return;
    }
    if (target.isContentEditable) {
      document.execCommand('insertText', false, text);
    }
  }

  function handleBackspace(el) {
    const target = el || getLiveTarget();
    if (!target) return;
    target.focus();
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      let start = target.value.length;
      let end = target.value.length;
      try {
        if (typeof target.selectionStart === 'number') {
          start = target.selectionStart;
          end = target.selectionEnd ?? start;
        }
      } catch (_) {}
      if (start === end && start > 0) {
        const next = target.value.slice(0, start - 1) + target.value.slice(end);
        setNativeValue(target, next, start - 1);
      } else if (start !== end) {
        const next = target.value.slice(0, start) + target.value.slice(end);
        setNativeValue(target, next, start);
      }
      return;
    }
    if (target.isContentEditable) {
      document.execCommand('delete', false);
    }
  }

  function ensureHost() {
    if (hostEl && document.documentElement.contains(hostEl)) return;
    hostEl = document.createElement('div');
    hostEl.id = 'arabic-glass-keyboard-host';
    hostEl.style.position = 'fixed';
    hostEl.style.zIndex = '2147483647';
    hostEl.style.bottom = '18px';
    hostEl.style.left = '50%';
    hostEl.style.transform = 'translateX(-50%)';
    hostEl.style.display = 'none';
    shadowRoot = hostEl.attachShadow({ mode: 'open' });
    (document.body || document.documentElement).appendChild(hostEl);
  }

  function renderKeyboard() {
    ensureHost();
    if (!keyboardVisible || state.mode !== 'visual') {
      hostEl.style.display = 'none';
      return;
    }

    hostEl.style.display = 'block';
    if (isExpanded) {
      hostEl.style.left = '0';
      hostEl.style.right = '0';
      hostEl.style.bottom = '0';
      hostEl.style.top = 'auto';
      hostEl.style.width = '100vw';
      hostEl.style.transform = 'none';
    } else if (hostEl.style.width === '100vw' || (!hostEl.style.top && !hostEl.style.left)) {
      hostEl.style.left = '50%';
      hostEl.style.right = 'auto';
      hostEl.style.bottom = '18px';
      hostEl.style.top = 'auto';
      hostEl.style.width = 'auto';
      hostEl.style.transform = 'translateX(-50%)';
    } else if (hostEl.style.left === '0px' && hostEl.style.right === '0px') {
      hostEl.style.left = '50%';
      hostEl.style.right = 'auto';
      hostEl.style.bottom = '18px';
      hostEl.style.top = 'auto';
      hostEl.style.width = 'auto';
      hostEl.style.transform = 'translateX(-50%)';
    }
    const isDark = state.theme === 'dark';

    const style = \`
      :host { all: initial; }
      .kb-shell {
        direction: rtl;
        font-family: "IBM Plex Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif;
        width: \${isExpanded ? '100vw' : 'min(860px, calc(100vw - 24px))'};
        max-width: \${isExpanded ? '100vw' : '860px'};
        padding: \${isExpanded ? '14px 20px 18px' : '12px 14px 14px'};
        border-radius: \${isExpanded ? '18px 18px 0 0' : '20px'};
        backdrop-filter: blur(26px) saturate(185%);
        -webkit-backdrop-filter: blur(26px) saturate(185%);
        background: \${isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(248, 250, 252, 0.76)'};
        border: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.78)'};
        \${isExpanded ? 'border-left: none; border-right: none; border-bottom: none;' : ''}
        box-shadow: \${isDark
          ? '0 24px 60px -12px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.18)'
          : '0 24px 60px -12px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.9)'};
        color: \${isDark ? '#f8fafc' : '#0f172a'};
        user-select: none;
        box-sizing: border-box;
      }
      .kb-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 10px;
        margin-bottom: 8px;
        border-bottom: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)'};
        cursor: \${isExpanded ? 'default' : 'grab'};
      }
      .kb-brand-wrap {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .kb-brand {
        font-family: "Outfit", "Segoe UI", system-ui, sans-serif;
        font-size: 15px;
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1;
        background: \${isDark
          ? 'linear-gradient(135deg, #60a5fa 0%, #818cf8 48%, #fb7185 100%)'
          : 'linear-gradient(135deg, #1d4ed8 0%, #4f46e5 48%, #be123c 100%)'};
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        user-select: none;
      }
      .kb-brand-sep {
        width: 1px;
        height: 13px;
        background: \${isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.15)'};
      }
      .kb-title {
        font-size: 12px;
        font-weight: 600;
        opacity: 0.85;
      }
      .kb-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .kb-pill-btn {
        border: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)'};
        background: \${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.68)'};
        color: inherit;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 0.12s ease;
      }
      .kb-pill-btn:hover {
        background: \${isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.94)'};
      }
      .kb-pill-btn.active {
        background: \${isDark ? 'rgba(59, 130, 246, 0.35)' : '#1e40af'};
        color: #ffffff;
        border-color: transparent;
      }
      .kb-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: 8px;
        border: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)'};
        background: \${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.68)'};
        color: inherit;
        cursor: pointer;
        transition: background-color 0.12s ease;
      }
      .kb-icon-btn:hover {
        background: \${isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.94)'};
      }
      .kb-rows {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .kb-row {
        display: flex;
        justify-content: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .kb-key {
        \${isExpanded ? 'flex: 1 1 0%;' : ''}
        min-width: 44px;
        height: \${isExpanded ? '54px' : '46px'};
        padding: 3px 6px;
        border-radius: 10px;
        border: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.8)'};
        background: \${isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.74)'};
        box-shadow: \${isDark
          ? '0 2px 5px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.12)'
          : '0 2px 6px rgba(15,23,42,0.08), inset 0 1px 0 rgba(255,255,255,0.95)'};
        color: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        line-height: 1;
        transition: transform 0.08s ease, background-color 0.12s ease;
      }
      .kb-key:hover {
        background: \${isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.95)'};
      }
      .kb-key:active {
        transform: translateY(1px);
      }
      .kb-latin {
        font-family: "JetBrains Mono", monospace;
        font-size: 9.5px;
        opacity: 0.62;
        direction: ltr;
        margin-bottom: 2px;
      }
      .kb-ar {
        font-size: 18px;
        font-weight: 600;
        color: \${isDark ? '#f8fafc' : '#9f1239'};
      }
      .kb-fn {
        height: 40px;
        padding: 0 16px;
        border-radius: 10px;
        border: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.78)'};
        background: \${isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 255, 255, 0.68)'};
        color: inherit;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.12s ease, transform 0.08s ease;
      }
      .kb-fn:hover {
        background: \${isDark ? 'rgba(255, 255, 255, 0.17)' : 'rgba(255, 255, 255, 0.94)'};
      }
      .kb-fn:active {
        transform: translateY(1px);
      }
      .kb-space {
        flex: 1;
        max-width: 280px;
      }
    \`;

    const allRows = showExtraRow ? [...ROWS, HARAKAT_ROW] : ROWS;

    const rowsHtml = allRows.map((row) => {
      const keysHtml = row.map(([ar, lat]) => {
        const displayAr = ar.charCodeAt(0) >= 0x064b && ar.charCodeAt(0) <= 0x0657 ? '◌' + ar : ar;
        const hintHtml = state.showHints && lat ? \`<span class="kb-latin">\${lat}</span>\` : '';
        return \`<button type="button" class="kb-key" data-char="\${ar}">\${hintHtml}<span class="kb-ar">\${displayAr}</span></button>\`;
      }).join('');
      return \`<div class="kb-row">\${keysHtml}</div>\`;
    }).join('');

    let styleTag = '';
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(style);
      shadowRoot.adoptedStyleSheets = [sheet];
    } catch (_) {
      styleTag = \`<style>\${style}</style>\`;
    }

    const expandIconSvg = isExpanded
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    const closeIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>';

    shadowRoot.innerHTML = \`
      \${styleTag}
      <div class="kb-shell">
        <div class="kb-bar" id="kb-drag-bar">
          <div class="kb-brand-wrap">
            <span class="kb-brand" dir="ltr">ArabiType</span>
            <span class="kb-brand-sep" aria-hidden="true"></span>
            <span class="kb-title">لوحة المفاتيح العربية</span>
          </div>
          <div class="kb-actions">
            <button type="button" class="kb-pill-btn \${showExtraRow ? 'active' : ''}" id="kb-toggle-harakat">التشكيل والأرقام</button>
            <button type="button" class="kb-pill-btn" id="kb-switch-translit">تفعيل التحويل المباشر</button>
            <button type="button" class="kb-pill-btn" id="kb-toggle-theme">\${isDark ? 'زجاجي فاتح' : 'زجاجي داكن'}</button>
            <button type="button" class="kb-icon-btn" id="kb-toggle-expand" title="\${isExpanded ? 'تصغير لوحة المفاتيح' : 'تكبير لوحة المفاتيح لملء الشاشة'}" aria-label="\${isExpanded ? 'تصغير لوحة المفاتيح' : 'تكبير لوحة المفاتيح لملء الشاشة'}">\${expandIconSvg}</button>
            <button type="button" class="kb-icon-btn" id="kb-close" title="إخفاء" aria-label="إخفاء">\${closeIconSvg}</button>
          </div>
        </div>
        <div class="kb-rows">
          \${rowsHtml}
          <div class="kb-row">
            <button type="button" class="kb-fn" id="kb-enter">سطر جديد</button>
            <button type="button" class="kb-fn kb-space" id="kb-space">مسافة</button>
            <button type="button" class="kb-fn" id="kb-backspace">مسح</button>
          </div>
        </div>
      </div>
    \`;

    shadowRoot.querySelector('.kb-shell').addEventListener('mousedown', (e) => {
      e.preventDefault();
    });

    shadowRoot.querySelectorAll('.kb-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        insertTextAtCursor(getLiveTarget(), btn.dataset.char);
      });
    });

    shadowRoot.getElementById('kb-space').addEventListener('click', () => {
      insertTextAtCursor(getLiveTarget(), ' ');
    });
    shadowRoot.getElementById('kb-enter').addEventListener('click', () => {
      insertTextAtCursor(getLiveTarget(), '\\n');
    });
    shadowRoot.getElementById('kb-backspace').addEventListener('click', () => {
      handleBackspace(getLiveTarget());
    });
    shadowRoot.getElementById('kb-toggle-harakat').addEventListener('click', () => {
      showExtraRow = !showExtraRow;
      renderKeyboard();
    });
    shadowRoot.getElementById('kb-toggle-theme').addEventListener('click', () => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      state.theme = nextTheme;
      chrome.storage.local.set({ theme: nextTheme });
      renderKeyboard();
    });
    shadowRoot.getElementById('kb-switch-translit').addEventListener('click', () => {
      state.mode = 'transliterate';
      keyboardVisible = false;
      chrome.storage.local.set({ mode: 'transliterate' });
      renderKeyboard();
    });
    shadowRoot.getElementById('kb-toggle-expand').addEventListener('click', () => {
      isExpanded = !isExpanded;
      if (!isExpanded) {
        hostEl.style.left = '50%';
        hostEl.style.right = 'auto';
        hostEl.style.bottom = '18px';
        hostEl.style.top = 'auto';
        hostEl.style.width = 'auto';
        hostEl.style.transform = 'translateX(-50%)';
      }
      renderKeyboard();
    });
    shadowRoot.getElementById('kb-close').addEventListener('click', () => {
      keyboardVisible = false;
      renderKeyboard();
    });

    const dragBar = shadowRoot.getElementById('kb-drag-bar');
    dragBar.addEventListener('mousedown', (e) => {
      if (isExpanded || e.target.closest('button')) return;
      e.preventDefault();
      const rect = hostEl.getBoundingClientRect();
      hostEl.style.transform = 'none';
      hostEl.style.left = rect.left + 'px';
      hostEl.style.top = rect.top + 'px';
      hostEl.style.bottom = 'auto';
      dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };

      const onMove = (moveEvent) => {
        hostEl.style.left = Math.max(8, Math.min(window.innerWidth - rect.width - 8, moveEvent.clientX - dragOffset.x)) + 'px';
        hostEl.style.top = Math.max(8, Math.min(window.innerHeight - rect.height - 8, moveEvent.clientY - dragOffset.y)) + 'px';
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }

  function isEventInsideKeyboard(e) {
    if (!hostEl) return false;
    if (e.target === hostEl) return true;
    const path = e.composedPath ? e.composedPath() : [];
    return path.includes(hostEl);
  }

  let hideTimer = null;

  function showKeyboardForTarget(target) {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    activeElement = target;
    if (state.mode === 'visual') {
      keyboardVisible = true;
      renderKeyboard();
    }
  }

  function hideKeyboardNow() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    activeElement = null;
    if (keyboardVisible) {
      keyboardVisible = false;
      renderKeyboard();
    }
  }

  window.addEventListener('focusin', (e) => {
    if (isEventInsideKeyboard(e)) return;
    const target = getEditableTarget(e);
    if (target) {
      showKeyboardForTarget(target);
    } else {
      hideKeyboardNow();
    }
  }, listenerOpts);

  window.addEventListener('mousedown', (e) => {
    if (isEventInsideKeyboard(e)) return;
    const target = getEditableTarget(e);
    if (target) {
      showKeyboardForTarget(target);
    } else {
      hideKeyboardNow();
    }
  }, listenerOpts);

  window.addEventListener('focusout', () => {
    if (state.mode !== 'visual' || !keyboardVisible) return;
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      const focusedEditable = findEditableFromNode(getDeepActiveElement());
      if (!focusedEditable) {
        hideKeyboardNow();
      }
    }, 80);
  }, listenerOpts);

  // Double-Shift quick toggle between Arabic (transliterate) and English (disabled)
  let shiftCleanTap = false;
  let shiftDownAt = 0;
  let lastShiftTapAt = 0;
  let toastHost = null;
  let toastTimer = null;

  function showModeToast(label) {
    if (!toastHost || !document.documentElement.contains(toastHost)) {
      toastHost = document.createElement('div');
      toastHost.id = 'arabic-kb-mode-toast';
      toastHost.style.position = 'fixed';
      toastHost.style.bottom = '22px';
      toastHost.style.right = '22px';
      toastHost.style.zIndex = '2147483647';
      toastHost.style.pointerEvents = 'none';
      toastHost.attachShadow({ mode: 'open' });
      (document.body || document.documentElement).appendChild(toastHost);
    }
    const isDark = state.theme === 'dark';
    const css = \`
      :host { all: initial; }
      .toast {
        direction: rtl;
        font-family: "IBM Plex Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif;
        font-size: 12.5px;
        font-weight: 600;
        padding: 8px 14px;
        border-radius: 10px;
        backdrop-filter: blur(18px) saturate(180%);
        -webkit-backdrop-filter: blur(18px) saturate(180%);
        background: \${isDark ? 'rgba(15, 23, 42, 0.82)' : 'rgba(255, 255, 255, 0.82)'};
        border: 1px solid \${isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.12)'};
        color: \${isDark ? '#f8fafc' : '#0f172a'};
        box-shadow: 0 12px 30px -8px rgba(15, 23, 42, 0.22);
      }
    \`;
    let styleTag = '';
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      toastHost.shadowRoot.adoptedStyleSheets = [sheet];
    } catch (_) {
      styleTag = \`<style>\${css}</style>\`;
    }
    toastHost.shadowRoot.innerHTML = \`\${styleTag}<div class="toast">\${label}</div>\`;
    toastHost.style.display = 'block';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastHost) toastHost.style.display = 'none';
    }, 1300);
  }

  function isShiftEvent(e) {
    return e.key === 'Shift' || e.code === 'ShiftLeft' || e.code === 'ShiftRight';
  }

  function isInsideNativeAppEditor() {
    const active = getDeepActiveElement();
    return Boolean(active && active.closest && active.closest('[data-arabic-kb-native="true"]'));
  }

  window.addEventListener('keyup', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) {
      shiftCleanTap = false;
      lastShiftTapAt = 0;
      return;
    }
    if (!isShiftEvent(e)) return;
    if (isInsideNativeAppEditor()) {
      shiftCleanTap = false;
      lastShiftTapAt = 0;
      return;
    }
    const now = Date.now();
    const isCleanTap = shiftCleanTap && now - shiftDownAt <= 500;
    shiftCleanTap = false;
    if (!isCleanTap) {
      lastShiftTapAt = 0;
      return;
    }
    if (lastShiftTapAt > 0 && now - lastShiftTapAt <= 650) {
      lastShiftTapAt = 0;
      if (getLiveTarget() || state.mode === 'transliterate') {
        const nextMode = state.mode === 'transliterate' ? 'disabled' : 'transliterate';
        applyNewState({ mode: nextMode }, false);
        chrome.storage.local.set({ mode: nextMode });
        showModeToast(nextMode === 'transliterate' ? 'العربية — التحويل التلقائي' : 'English — كتابة عادية');
      }
    } else {
      lastShiftTapAt = now;
    }
  }, listenerOpts);

  window.addEventListener('blur', () => {
    shiftCleanTap = false;
    lastShiftTapAt = 0;
  }, { signal: ac.signal });

  // Physical keyboard transliteration for Mode 2 + Double-Shift tracking
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) {
      shiftCleanTap = false;
      lastShiftTapAt = 0;
      return;
    }
    if (isShiftEvent(e)) {
      if (isInsideNativeAppEditor()) {
        shiftCleanTap = false;
        lastShiftTapAt = 0;
        return;
      }
      if (!e.repeat) {
        shiftCleanTap = true;
        shiftDownAt = Date.now();
      }
      return;
    }
    shiftCleanTap = false;
    lastShiftTapAt = 0;

    if (state.mode !== 'transliterate') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key.length !== 1) return;

    const target = getEditableTarget(e);
    if (!target) return;

    const engine = window.__ArabicLexilogosEngine;
    if (!engine) return;

    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      e.preventDefault();
      e.stopImmediatePropagation();
      let start = target.value.length;
      let end = target.value.length;
      try {
        if (typeof target.selectionStart === 'number') {
          start = target.selectionStart;
          end = target.selectionEnd ?? start;
        }
      } catch (_) {}
      const res = engine.applyLexilogosKey(target.value, start, end, e.key);
      setNativeValue(target, res.value, res.cursor);
      return;
    }

    if (target.isContentEditable) {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      e.preventDefault();
      e.stopImmediatePropagation();

      if (range.startContainer.nodeType !== Node.TEXT_NODE) {
        const res = engine.applyLexilogosKey('', 0, 0, e.key);
        document.execCommand('insertText', false, res.insertText);
        return;
      }

      const textNode = range.startContainer;
      const full = textNode.textContent || '';
      const start = range.startOffset;
      const end = range.endOffset;
      const res = engine.applyLexilogosKey(full, start, end, e.key);

      if (res.deleteCount > 0 && start >= res.deleteCount) {
        const replaceRange = document.createRange();
        replaceRange.setStart(textNode, start - res.deleteCount);
        replaceRange.setEnd(textNode, end);
        sel.removeAllRanges();
        sel.addRange(replaceRange);
      }
      document.execCommand('insertText', false, res.insertText);
    }
  }, listenerOpts);

  function applyNewState(nextState, forceShow) {
    if (destroyed) return;
    if (nextState.mode !== undefined) state.mode = nextState.mode || 'visual';
    if (nextState.theme !== undefined) state.theme = nextState.theme || 'light';
    if (nextState.showHints !== undefined) state.showHints = nextState.showHints !== false;

    if (state.mode !== 'visual') {
      keyboardVisible = false;
    } else if (forceShow || getLiveTarget()) {
      keyboardVisible = true;
    }
    if (hostEl || keyboardVisible) {
      renderKeyboard();
    }
  }

  function handleStorageChange(changes) {
    if (destroyed) return;
    applyNewState({
      mode: changes.mode ? changes.mode.newValue : undefined,
      theme: changes.theme ? changes.theme.newValue : undefined,
      showHints: changes.showHints ? changes.showHints.newValue : undefined
    }, false);
  }

  function handleRuntimeMessage(msg) {
    if (destroyed) return;
    if (msg && msg.type === 'ARABIC_KB_SYNC') {
      applyNewState(msg.state || {}, Boolean(msg.forceShow));
    }
  }

  chrome.storage.local.get(['mode', 'theme', 'showHints'], (res) => {
    applyNewState({
      mode: res.mode || 'visual',
      theme: res.theme || 'light',
      showHints: res.showHints !== false
    }, false);
  });

  chrome.storage.onChanged.addListener(handleStorageChange);
  chrome.runtime.onMessage.addListener(handleRuntimeMessage);

  window.__arabicGlassKeyboardCleanup = () => {
    destroyed = true;
    ac.abort();
    if (hideTimer) clearTimeout(hideTimer);
    if (toastTimer) clearTimeout(toastTimer);
    try { chrome.storage.onChanged.removeListener(handleStorageChange); } catch (_) {}
    try { chrome.runtime.onMessage.removeListener(handleRuntimeMessage); } catch (_) {}
    if (hostEl && hostEl.parentNode) hostEl.parentNode.removeChild(hostEl);
    if (toastHost && toastHost.parentNode) toastHost.parentNode.removeChild(toastHost);
  };
})();
`;

const README_TXT = `لوحة المفاتيح العربية — إضافة المتصفح (Chrome / Edge / Brave)
================================================================

طريقة التثبيت:
1. قم بفك الضغط عن هذا الملف (Extract / Unzip) في مجلد دائم على جهازك.
2. افتح المتصفح وانتقل إلى صفحة الإضافات:
   chrome://extensions  (أو edge://extensions)
3. فعّل خيار "وضع المطور" (Developer mode) في أعلى الصفحة.
4. اضغط على "تحميل إضافة غير مضغوطة" (Load unpacked) واختر المجلد الذي فككت الضغط عنه.

أوضاع التشغيل الثلاثة (من أيقونة الإضافة في شريط المتصفح):
1. لوحة المفاتيح البصرية: عند الضغط على أي حقل نص في أي موقع، تظهر لوحة مفاتيح عربية بتصميم زجاجي عصري.
2. التحويل التلقائي المباشر: اكتب بلوحة مفاتيحك الإنجليزية ليتم تحويل الحروف مباشرة إلى العربية وفق نظام Lexilogos (اضغط Shift مرتين بسرعة للتبديل بين العربية والإنجليزية).
3. تعطيل الإضافة: لإيقاف الإضافة مؤقتاً والعودة إلى الكتابة العادية.
`;

export function getExtensionEntries(): ZipFileEntry[] {
  return [
    { name: 'manifest.json', content: MANIFEST_JSON },
    { name: 'background.js', content: BACKGROUND_JS },
    { name: 'transliterate.js', content: TRANSLITERATE_JS },
    { name: 'popup.html', content: POPUP_HTML },
    { name: 'popup.css', content: POPUP_CSS },
    { name: 'popup.js', content: POPUP_JS },
    { name: 'content.js', content: CONTENT_JS },
    { name: 'README.txt', content: README_TXT },
    { name: 'icons/icon16.png', content: base64ToUint8Array(ICON_16_B64) },
    { name: 'icons/icon32.png', content: base64ToUint8Array(ICON_32_B64) },
    { name: 'icons/icon48.png', content: base64ToUint8Array(ICON_48_B64) },
    { name: 'icons/icon128.png', content: base64ToUint8Array(ICON_128_B64) },
  ];
}

export function downloadExtensionZip(): void {
  const blob = buildZipBlob(getExtensionEntries());
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'arabic-keyboard-extension.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
