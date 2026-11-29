// Build DOM safely (text only, never innerHTML with user data).
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : String(k));
  return e;
}
const $ = (s) => document.querySelector(s);
const money = (n, c = 'INR') => { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: c }).format(n); } catch { return c + ' ' + n.toFixed(2); } };
const when = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const day = (d) => d ? new Date(d + 'T00:00').toLocaleDateString(undefined, { dateStyle: 'medium' }) : '';
function renderComments(box, comments, viewer) {
  box.replaceChildren(...(comments.length ? comments.map((c) => el('div', { class: 'comment ' + c.by },
    el('div', { class: 'meta' }, (c.by === viewer ? 'You' : c.name) + ' · ' + when(c.at)), el('div', {}, c.text)))
    : [el('p', { class: 'muted' }, 'No comments yet.')]));
}
function renderTimeline(box, history) {
  box.replaceChildren(...history.slice().reverse().map((h) => el('li', { class: h.kind || 'status' },
    el('strong', {}, h.status), el('div', { class: 'muted' }, when(h.at)), h.note ? el('div', {}, h.note) : null)));
}

const STATUSES = ['Order received', 'Measurements taken', 'Advance paid', 'Fabric ready', 'Stitching', 'Trial / fitting', 'Ready', 'Shipped', 'Delivered', 'Cancelled'];
const ORDER_TYPES = ['Made to measure', 'Customisation', 'Alteration', 'Ready to wear'];
const SOURCES = ['Instagram', 'WhatsApp', 'In person', 'Referral', 'Website', 'Other'];
const MEASUREMENTS = ['Bust / chest', 'Waist', 'Hip', 'Shoulder', 'Neck', 'Armhole', 'Sleeve length', 'Bicep', 'Top length', 'Thigh', 'Inseam', 'Bottom length'];
const orderLink = (token) => new URL('view.html?t=' + token, new URL('../track/', location.href)).href;
const daysUntil = (d) => Math.round((new Date(d + 'T00:00') - new Date(new Date().toDateString())) / 86400000);
const inDays = (d) => { const n = daysUntil(d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? Math.abs(n) + ' days ago' : 'in ' + n + ' days'; };
