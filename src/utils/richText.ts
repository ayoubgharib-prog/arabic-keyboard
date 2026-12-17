import { buildFontCssValue, DEFAULT_FONT_FAMILY, loadGoogleFont } from '../data/arabicFonts';
import { cleanComposedArabicText } from './transliteration';

const BLOCK_TAGS = new Set(['DIV', 'P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE']);

function normalizeFontFamilyName(rawStyleValue: string): string | null {
  const cleaned = rawStyleValue
    .replace(/var\([^)]+\)/gi, '')
    .split(',')[0]
    ?.replace(/['"\\<>]/g, '')
    .trim();
  return cleaned || null;
}

/**
 * Sanitizes stored/pasted rich HTML so only safe line/font-family structure remains.
 */
export function sanitizeRichHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  if (typeof DOMParser === 'undefined') return rawHtml;

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${rawHtml}</div>`, 'text/html');
  const container = doc.body.firstElementChild;
  if (!container) return '';

  const sanitizeNode = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();

    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT') {
      return null;
    }
    if (tag === 'BR') {
      return document.createElement('br');
    }

    if (tag === 'FONT') {
      const span = document.createElement('span');
      const face = el.getAttribute('face');
      const family = face ? normalizeFontFamilyName(face) : null;
      if (family) {
        span.style.fontFamily = buildFontCssValue(family);
      }
      el.childNodes.forEach((child) => {
        const cleanChild = sanitizeNode(child);
        if (cleanChild) span.appendChild(cleanChild);
      });
      return span;
    }

    if (tag === 'SPAN') {
      const family = el.style.fontFamily ? normalizeFontFamilyName(el.style.fontFamily) : null;
      const out = document.createElement('span');
      if (family) {
        out.style.fontFamily = buildFontCssValue(family);
      }
      el.childNodes.forEach((child) => {
        const cleanChild = sanitizeNode(child);
        if (cleanChild) out.appendChild(cleanChild);
      });
      return family ? out : (() => {
        const frag = document.createDocumentFragment();
        while (out.firstChild) frag.appendChild(out.firstChild);
        return frag;
      })();
    }

    if (BLOCK_TAGS.has(tag)) {
      const div = document.createElement('div');
      const family = el.style.fontFamily ? normalizeFontFamilyName(el.style.fontFamily) : null;
      if (family) {
        div.style.fontFamily = buildFontCssValue(family);
      }
      el.childNodes.forEach((child) => {
        const cleanChild = sanitizeNode(child);
        if (cleanChild) div.appendChild(cleanChild);
      });
      return div;
    }

    const frag = document.createDocumentFragment();
    el.childNodes.forEach((child) => {
      const cleanChild = sanitizeNode(child);
      if (cleanChild) frag.appendChild(cleanChild);
    });
    return frag;
  };

  const out = document.createElement('div');
  container.childNodes.forEach((child) => {
    const clean = sanitizeNode(child);
    if (clean) out.appendChild(clean);
  });

  return out.innerHTML;
}

export function plainTextToRichHtml(plainText: string, fontFamily = DEFAULT_FONT_FAMILY): string {
  if (!plainText) return '';
  const escaped = plainText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const lines = escaped.split('\n');
  const cssFont = buildFontCssValue(fontFamily);

  return lines
    .map((line, idx) => {
      const content = line ? `<span style="font-family: ${cssFont}">${line}</span>` : '<br>';
      return idx === 0 ? content : `<div>${content}</div>`;
    })
    .join('');
}

export function extractPlainTextFromHtml(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return '';

  const parts: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      parts.push(node.textContent || '');
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();
    if (tag === 'BR') {
      parts.push('\n');
      return;
    }
    if (BLOCK_TAGS.has(tag)) {
      if (parts.length > 0 && !parts[parts.length - 1].endsWith('\n')) {
        parts.push('\n');
      }
      if (el.childNodes.length === 1 && el.firstChild?.nodeName === 'BR') {
        parts.push('\n');
        return;
      }
      el.childNodes.forEach(walk);
      return;
    }
    el.childNodes.forEach(walk);
  };

  root.childNodes.forEach(walk);
  return parts.join('').replace(/\u00a0/g, ' ');
}

export function extractFontFamiliesFromHtml(html: string): string[] {
  if (!html || typeof DOMParser === 'undefined') return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
  const found = new Set<string>();
  doc.querySelectorAll('[style]').forEach((el) => {
    const raw = (el as HTMLElement).style.fontFamily;
    if (raw) {
      const name = normalizeFontFamilyName(raw);
      if (name) found.add(name);
    }
  });
  return Array.from(found);
}

export function ensureFontsFromHtmlLoaded(html: string): void {
  const families = extractFontFamiliesFromHtml(html);
  for (const family of families) {
    loadGoogleFont(family);
  }
}

/** Finds the active font family surrounding a DOM node inside the rich editor. */
export function getFontFamilyAtNode(node: Node | null, rootEl: HTMLElement): string | null {
  let cur: Node | null = node;
  while (cur && cur !== rootEl) {
    if (cur.nodeType === Node.ELEMENT_NODE) {
      const el = cur as HTMLElement;
      if (el.style && el.style.fontFamily) {
        const name = normalizeFontFamilyName(el.style.fontFamily);
        if (name) return name;
      }
    }
    cur = cur.parentNode;
  }
  return null;
}

/** Walks up to 3 characters immediately preceding the caret within the current line/block. */
export function getTextBeforeCaret(range: Range, rootEl: HTMLElement, maxChars = 3): string {
  const preRange = document.createRange();
  let boundary: Node = rootEl;
  let cur: Node | null = range.startContainer;
  while (cur && cur !== rootEl) {
    if (cur.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has((cur as HTMLElement).tagName)) {
      boundary = cur;
      break;
    }
    cur = cur.parentNode;
  }

  preRange.setStart(boundary, 0);
  preRange.setEnd(range.startContainer, range.startOffset);

  const frag = preRange.cloneContents();
  // Stop after the last <br> inside the cloned fragment so we stay on the current visual line
  let collected = '';
  const walkRev = (node: Node): boolean => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.textContent || '';
      collected = txt + collected;
      return collected.length >= maxChars;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = (node as HTMLElement).tagName.toUpperCase();
      if (tag === 'BR' || BLOCK_TAGS.has(tag)) {
        return true; // stop at line break
      }
      for (let i = node.childNodes.length - 1; i >= 0; i--) {
        if (walkRev(node.childNodes[i])) return true;
      }
    }
    return false;
  };

  for (let i = frag.childNodes.length - 1; i >= 0; i--) {
    if (walkRev(frag.childNodes[i])) break;
  }
  return collected.slice(-maxChars);
}

function getPreviousTextNode(node: Node, rootEl: HTMLElement): Text | null {
  let cur: Node | null = node;
  while (cur && cur !== rootEl) {
    let prev = cur.previousSibling;
    while (prev) {
      if (prev.nodeType === Node.TEXT_NODE) {
        if ((prev.textContent || '').length > 0) return prev as Text;
      } else if (prev.nodeType === Node.ELEMENT_NODE) {
        const el = prev as HTMLElement;
        if (el.tagName === 'BR' || BLOCK_TAGS.has(el.tagName)) return null;
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let lastText: Text | null = null;
        let t = walker.nextNode();
        while (t) {
          if ((t.textContent || '').length > 0) lastText = t as Text;
          t = walker.nextNode();
        }
        if (lastText) return lastText;
      }
      prev = prev.previousSibling;
    }
    cur = cur.parentNode;
    if (cur && cur.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has((cur as HTMLElement).tagName)) {
      return null;
    }
  }
  return null;
}

/** Deletes `count` characters immediately before the caret inside the current block, returning updated Range. */
export function deleteCharsBeforeCaret(range: Range, rootEl: HTMLElement, count: number): Range {
  let remaining = count;
  let container: Node = range.startContainer;
  let offset: number = range.startOffset;

  while (remaining > 0) {
    if (container.nodeType === Node.TEXT_NODE && offset > 0) {
      const textNode = container as Text;
      const take = Math.min(remaining, offset);
      const val = textNode.textContent || '';
      textNode.textContent = val.slice(0, offset - take) + val.slice(offset);
      offset -= take;
      remaining -= take;
      if ((textNode.textContent || '').length === 0 && textNode.parentElement?.tagName === 'SPAN') {
        const parentSpan = textNode.parentElement;
        const prev = getPreviousTextNode(parentSpan, rootEl);
        const spanParent = parentSpan.parentNode;
        const nextIdx = spanParent ? Array.from(spanParent.childNodes).indexOf(parentSpan) : 0;
        parentSpan.remove();
        if (prev) {
          container = prev;
          offset = (prev.textContent || '').length;
          continue;
        } else if (spanParent) {
          container = spanParent;
          offset = nextIdx;
          continue;
        }
      }
      continue;
    }

    // If inside an element at child index > 0, descend into child before offset
    if (container.nodeType === Node.ELEMENT_NODE && offset > 0) {
      const prevChild = container.childNodes[offset - 1];
      if (prevChild.nodeType === Node.TEXT_NODE) {
        container = prevChild;
        offset = (prevChild.textContent || '').length;
        continue;
      }
      if (prevChild.nodeType === Node.ELEMENT_NODE) {
        const el = prevChild as HTMLElement;
        if (el.tagName === 'BR' || BLOCK_TAGS.has(el.tagName)) break;
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let last: Text | null = null;
        let t = walker.nextNode();
        while (t) {
          last = t as Text;
          t = walker.nextNode();
        }
        if (last) {
          container = last;
          offset = (last.textContent || '').length;
          continue;
        }
        el.remove();
        offset -= 1;
        continue;
      }
    }

    const prevText = getPreviousTextNode(container, rootEl);
    if (!prevText) break;
    container = prevText;
    offset = (prevText.textContent || '').length;
  }

  const nextRange = document.createRange();
  nextRange.setStart(container, offset);
  nextRange.collapse(true);
  return nextRange;
}

/** Inserts text at caret wrapped in the specified fontFamily (or reusing enclosing span if same font). */
export function insertTextWithFontAtRange(
  range: Range,
  rootEl: HTMLElement,
  snippet: string,
  fontFamily: string
): Range {
  if (!range.collapsed) {
    range.deleteContents();
  }

  // Handle explicit newlines cleanly via block <div> elements so caret visibly drops onto new lines
  if (snippet.includes('\n')) {
    const parts = snippet.split('\n');
    let curRange = range.cloneRange();
    parts.forEach((part, idx) => {
      if (part) {
        curRange = insertTextWithFontAtRange(curRange, rootEl, part, fontFamily);
      }
      if (idx < parts.length - 1) {
        const lineDiv = document.createElement('div');
        const br = document.createElement('br');
        lineDiv.appendChild(br);

        // If cursor is inside a nested inline span or block, insert lineDiv directly under rootEl after current top-level child
        let topChild: Node | null = curRange.startContainer;
        while (topChild && topChild.parentNode !== rootEl) {
          topChild = topChild.parentNode;
        }
        if (topChild && topChild.parentNode === rootEl) {
          if (curRange.startContainer.nodeType === Node.TEXT_NODE && topChild.nodeType === Node.ELEMENT_NODE && (topChild as HTMLElement).tagName === 'DIV') {
            // Split remaining content after caret into the new lineDiv
            const tailRange = document.createRange();
            tailRange.setStart(curRange.startContainer, curRange.startOffset);
            tailRange.setEndAfter(topChild.lastChild || topChild);
            const tailFrag = tailRange.extractContents();
            if (tailFrag.textContent || tailFrag.querySelector('span, br')) {
              lineDiv.innerHTML = '';
              lineDiv.appendChild(tailFrag);
            }
          }
          if (topChild.nextSibling) {
            rootEl.insertBefore(lineDiv, topChild.nextSibling);
          } else {
            rootEl.appendChild(lineDiv);
          }
        } else {
          rootEl.appendChild(lineDiv);
        }

        const nextRange = document.createRange();
        nextRange.setStart(lineDiv, 0);
        nextRange.collapse(true);
        curRange = nextRange;
      }
    });
    return curRange;
  }

  // If inserting into a fresh line <div> containing only a placeholder <br>, clear the <br>
  if (
    range.startContainer.nodeType === Node.ELEMENT_NODE &&
    (range.startContainer as HTMLElement).tagName === 'DIV' &&
    range.startContainer.childNodes.length === 1 &&
    range.startContainer.firstChild?.nodeName === 'BR'
  ) {
    (range.startContainer as HTMLElement).innerHTML = '';
    range.setStart(range.startContainer, 0);
  }

  const currentFont = getFontFamilyAtNode(range.startContainer, rootEl);
  if (
    range.startContainer.nodeType === Node.TEXT_NODE &&
    currentFont &&
    currentFont.toLowerCase() === fontFamily.toLowerCase()
  ) {
    const textNode = range.startContainer as Text;
    const val = textNode.textContent || '';
    const offset = range.startOffset;
    textNode.textContent = val.slice(0, offset) + snippet + val.slice(offset);
    const nextRange = document.createRange();
    nextRange.setStart(textNode, offset + snippet.length);
    nextRange.collapse(true);
    return nextRange;
  }

  // Create a clean span for the new font (insert as flat sibling if at the end of a different font span)
  const span = document.createElement('span');
  span.style.fontFamily = buildFontCssValue(fontFamily);
  const textNode = document.createTextNode(snippet);
  span.appendChild(textNode);

  const parentSpan =
    range.startContainer.nodeType === Node.TEXT_NODE
      ? range.startContainer.parentElement
      : null;

  if (
    parentSpan &&
    parentSpan.tagName === 'SPAN' &&
    parentSpan !== rootEl &&
    range.startContainer === parentSpan.lastChild &&
    range.startOffset === (range.startContainer.textContent || '').length &&
    parentSpan.parentNode
  ) {
    parentSpan.parentNode.insertBefore(span, parentSpan.nextSibling);
  } else {
    range.insertNode(span);
  }

  const nextRange = document.createRange();
  nextRange.setStart(textNode, snippet.length);
  nextRange.collapse(true);
  return nextRange;
}

/** Applies a chosen fontFamily to every character in a non-collapsed Range. */
export function applyFontToSelectionRange(
  range: Range,
  rootEl: HTMLElement,
  fontFamily: string
): Range {
  if (range.collapsed) return range;

  const cssFont = buildFontCssValue(fontFamily);
  const contents = range.extractContents();

  const wrapTextNodes = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.TEXT_NODE) {
        if ((child.textContent || '').length > 0) {
          const span = document.createElement('span');
          span.style.fontFamily = cssFont;
          span.textContent = child.textContent;
          node.replaceChild(span, child);
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (el.tagName === 'SPAN') {
          el.style.fontFamily = cssFont;
        }
        wrapTextNodes(el);
      }
    }
  };

  wrapTextNodes(contents);

  const markerStart = document.createComment('sel-start');
  const markerEnd = document.createComment('sel-end');
  const wrapper = document.createDocumentFragment();
  wrapper.appendChild(markerStart);
  wrapper.appendChild(contents);
  wrapper.appendChild(markerEnd);

  range.insertNode(wrapper);

  const nextRange = document.createRange();
  nextRange.setStartAfter(markerStart);
  nextRange.setEndBefore(markerEnd);
  markerStart.remove();
  markerEnd.remove();

  // Clean empty spans left behind inside rootEl
  rootEl.querySelectorAll('span').forEach((sp) => {
    if (!sp.textContent && sp.querySelectorAll('br').length === 0) {
      sp.remove();
    }
  });

  return nextRange;
}

/** Performs one-step Backspace inside the rich editor (respecting ء\u200C and selection ranges). */
export function performRichBackspace(range: Range, rootEl: HTMLElement): Range {
  if (!range.collapsed) {
    const next = range.cloneRange();
    next.deleteContents();
    next.collapse(true);
    return next;
  }

  // Check if immediately preceded by <br> or start of a block div
  if (range.startContainer.nodeType === Node.ELEMENT_NODE && range.startOffset > 0) {
    const prev = range.startContainer.childNodes[range.startOffset - 1];
    if (prev && prev.nodeName === 'BR') {
      prev.remove();
      const next = document.createRange();
      next.setStart(range.startContainer, Math.max(0, range.startOffset - 1));
      next.collapse(true);
      return next;
    }
  }

  const before = getTextBeforeCaret(range, rootEl, 2);
  if (before.length > 0) {
    const removeCount = before === 'ء\u200C' ? 2 : 1;
    return deleteCharsBeforeCaret(range, rootEl, removeCount);
  }

  // If at the very start of a <div> line (other than the first), merge it cleanly with previous line
  let curBlock: HTMLElement | null = null;
  let walk: Node | null = range.startContainer;
  while (walk && walk !== rootEl) {
    if (walk.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has((walk as HTMLElement).tagName)) {
      curBlock = walk as HTMLElement;
      break;
    }
    walk = walk.parentNode;
  }

  if (curBlock && curBlock.previousSibling) {
    const prevSibling = curBlock.previousSibling;
    const anchorRange = document.createRange();
    if (prevSibling.nodeType === Node.ELEMENT_NODE && (prevSibling as HTMLElement).tagName === 'BR') {
      anchorRange.setStartBefore(prevSibling);
      prevSibling.remove();
      return anchorRange;
    }
    if (prevSibling.nodeType === Node.ELEMENT_NODE) {
      const el = prevSibling as HTMLElement;
      // Remove trailing placeholder <br> in empty previous block
      if (el.childNodes.length === 1 && el.firstChild?.nodeName === 'BR') {
        el.innerHTML = '';
      }
      anchorRange.selectNodeContents(el);
      anchorRange.collapse(false);
      while (curBlock.firstChild) {
        if (curBlock.firstChild.nodeName === 'BR' && curBlock.childNodes.length === 1) {
          curBlock.firstChild.remove();
        } else {
          el.appendChild(curBlock.firstChild);
        }
      }
      curBlock.remove();
      return anchorRange;
    }
  }

  return range;
}

/** Extracts sanitized rich HTML and plain text for ONLY the currently highlighted Range. */
export function extractSelectedHtmlAndPlain(
  range: Range,
  rootEl: HTMLElement
): { html: string; plain: string } {
  if (range.collapsed) return { html: '', plain: '' };

  const temp = document.createElement('div');
  temp.appendChild(range.cloneContents());

  // If the entire selection sits inside a single styled span, cloneContents() returns bare text nodes;
  // re-wrap those text nodes in the enclosing font so multi-font formatting is preserved on partial copy.
  const enclosingFont = getFontFamilyAtNode(range.commonAncestorContainer, rootEl);
  if (enclosingFont) {
    const cssFont = buildFontCssValue(enclosingFont);
    Array.from(temp.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE && (child.textContent || '').length > 0) {
        const span = document.createElement('span');
        span.style.fontFamily = cssFont;
        span.textContent = child.textContent;
        temp.replaceChild(span, child);
      }
    });
  }

  const html = sanitizeRichHtml(temp.innerHTML);
  const plain = extractPlainTextFromHtml(html) || range.toString();
  return { html, plain };
}

/** Copies both clean Arabic plain text and rich multi-font HTML to clipboard. */
export async function copyRichAndPlainText(richHtml: string, plainText: string): Promise<boolean> {
  const cleanPlain = cleanComposedArabicText(plainText);
  if (!cleanPlain) return false;

  const cleanHtml = `<div dir="rtl" style="direction: rtl;">${sanitizeRichHtml(richHtml)}</div>`;

  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const item = new ClipboardItem({
        'text/plain': new Blob([cleanPlain], { type: 'text/plain' }),
        'text/html': new Blob([cleanHtml], { type: 'text/html' }),
      });
      await navigator.clipboard.write([item]);
      return true;
    }
  } catch {
    // Fallback to plain text write
  }

  try {
    await navigator.clipboard.writeText(cleanPlain);
    return true;
  } catch {
    return false;
  }
}
