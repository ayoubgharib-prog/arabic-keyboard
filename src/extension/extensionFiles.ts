import { buildZipBlob, ZipFileEntry } from '../utils/zipBuilder';

const MANIFEST_JSON = `{
  "manifest_version": 3,
  "name": "ArabiType — لوحة المفاتيح العربية",
  "version": "1.3.1",
  "description": "لوحة مفاتيح عربية بصرية بتصميم زجاجي عصري، أو تحويل مباشر من لوحة المفاتيح الإنجليزية إلى العربية وفق نظام Lexilogos.",
  "permissions": ["storage", "activeTab", "scripting"],
  "host_permissions": ["<all_urls>"],
  "background": {
    "service_worker": "background.js"
  },
  "action": {
    "default_popup": "popup.html",
    "default_title": "ArabiType — لوحة المفاتيح العربية"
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
