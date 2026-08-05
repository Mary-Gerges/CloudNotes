import { useMemo } from 'react';

const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'sub', 'sup',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'a', 'img', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'span', 'div',
]);

const ALLOWED_ATTRS = new Set(['href', 'src', 'alt', 'title', 'target', 'rel', 'align', 'style', 'width', 'height']);

const ALLOWED_STYLE_PROPS = new Set(['color', 'background-color', 'background', 'text-align', 'font-weight', 'font-style', 'text-decoration']);

const sanitizeStyle = (value) => {
  const out = [];
  for (const part of String(value || '').split(';')) {
    const idx = part.indexOf(':');
    if (idx === -1) continue;
    const prop = part.slice(0, idx).trim().toLowerCase();
    let val = part.slice(idx + 1).trim();
    if (!ALLOWED_STYLE_PROPS.has(prop)) continue;
    if (/\b(expression|javascript|@import|url\s*\()/i.test(val)) continue;
    val = val.replace(/[<>\\]/g, '');
    if (val) out.push(`${prop}:${val}`);
  }
  return out.join(';');
};

const sanitizeNode = (node) => {
  if (node.nodeType === 3) return node.cloneNode();
  if (node.nodeType !== 1) return null;

  const tag = node.tagName.toLowerCase();
  if (!ALLOWED_TAGS.has(tag)) return null;

  const clone = document.createElement(tag);
  for (const attr of Array.from(node.attributes)) {
    const name = attr.name.toLowerCase();
    if (!ALLOWED_ATTRS.has(name)) continue;
    if (name === 'style') {
      const cleanStyle = sanitizeStyle(attr.value);
      if (cleanStyle) clone.setAttribute('style', cleanStyle);
      continue;
    }
    if (name === 'href' || name === 'src') {
      const value = attr.value.trim();
      if (value.startsWith('javascript:') || value.startsWith('data:')) continue;
      if (name === 'href') {
        if (!/^(https?:|mailto:|tel:|#|\/)/i.test(value)) continue;
      } else {
        if (!/^(https?:|\/)/i.test(value) && !value.startsWith('blob:')) continue;
      }
    }
    clone.setAttribute(name, attr.value);
  }

  for (const child of Array.from(node.childNodes)) {
    const clean = sanitizeNode(child);
    if (clean) clone.appendChild(clean);
  }

  return clone;
};

export default function NoteViewer({ html }) {
  const rendered = useMemo(() => {
    if (!html) return '';
    const template = document.createElement('template');
    template.innerHTML = html;
    const fragment = document.createDocumentFragment();
    for (const child of Array.from(template.content.childNodes)) {
      const clean = sanitizeNode(child);
      if (clean) fragment.appendChild(clean);
    }
    const container = document.createElement('div');
    container.appendChild(fragment);
    return container.innerHTML;
  }, [html]);

  if (!rendered) {
    return <p className="text-slate-400 dark:text-slate-500 italic">This note is empty.</p>;
  }

  return (
    <div
      className="ql-editor !p-0 rich-content"
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  );
}
