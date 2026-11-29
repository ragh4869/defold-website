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
  comments = comments.filter((c) => !c.updateId);
  box.replaceChildren(...(comments.length ? comments.map((c) => el('div', { class: 'comment ' + c.by },
    el('div', { class: 'meta' }, (c.by === viewer ? 'You' : c.name) + ' · ' + when(c.at)), el('div', {}, c.text)))
    : [el('p', { class: 'muted' }, 'No comments yet.')]));
}
// Timeline, newest first. Updates show photos and their own reply thread when opts.onReply is given.
function renderTimeline(box, history, comments = [], opts = {}) {
  const busy = [...box.querySelectorAll('textarea')].some((t) => t.value.trim() || t === document.activeElement);
  if (busy && !opts.force) return;
  box.replaceChildren(...history.slice().reverse().map((h) => {
    const replies = comments.filter((c) => c.updateId && c.updateId === h.id);
    const li = el('li', { class: h.kind || 'status' },
      el('strong', {}, h.status === 'Update' ? 'Update' : h.status), el('div', { class: 'muted' }, when(h.at)),
      h.note ? el('div', { class: 'note' }, h.note) : null);
    if (h.photos && h.photos.length) li.append(el('div', { class: 'photos' }, ...h.photos.map((p) => {
      const u = window.DB ? DB.photoUrl(p) : p;
      return el('a', { href: u, target: '_blank', rel: 'noopener' }, el('img', { src: u, alt: 'Photo of your order', loading: 'lazy' }));
    })));
    if (replies.length) li.append(el('div', { class: 'replies' }, ...replies.map((c) => el('div', { class: 'comment ' + c.by },
      el('div', { class: 'meta' }, (c.by === opts.viewer ? 'You' : c.name) + ' · ' + when(c.at)), el('div', {}, c.text)))));
    if (opts.onReply && h.id && (h.kind === 'update' || h.kind === 'status' || (h.photos && h.photos.length))) {
      const ta = el('textarea', { placeholder: 'Reply to this update…', rows: 2 });
      const btn = el('button', { class: 'small', type: 'submit' }, 'Reply');
      const f = el('form', { class: 'replyform hidden' }, ta, btn);
      const open = el('button', { class: 'ghost small', type: 'button', onclick: () => { f.classList.remove('hidden'); open.classList.add('hidden'); ta.focus(); } }, replies.length ? 'Reply' : 'Comment on this');
      f.onsubmit = async (e) => { e.preventDefault(); if (!ta.value.trim()) return; btn.disabled = true;
        try { await opts.onReply(h.id, ta.value); } catch (x) { alert(x.message); btn.disabled = false; } };
      li.append(open, f);
    }
    return li;
  }));
}
// Shrink a photo before upload (max 1600px, JPEG).
async function shrinkImage(file, max = 1600) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
}

const STATUSES = ['Order received', 'Measurements taken', 'Advance paid', 'Fabric ready', 'Stitching', 'Trial / fitting', 'Ready', 'Shipped', 'Delivered', 'Cancelled'];
const ORDER_TYPES = ['Made to measure', 'Customisation', 'Alteration', 'Ready to wear'];
const SOURCES = ['Instagram', 'WhatsApp', 'In person', 'Referral', 'Website', 'Other'];
const MEASUREMENTS = ['Bust / chest', 'Waist', 'Hip', 'Shoulder', 'Neck', 'Armhole', 'Sleeve length', 'Bicep', 'Top length', 'Thigh', 'Inseam', 'Bottom length'];
const orderLink = (token) => new URL('view.html?t=' + token, new URL('../track/', location.href)).href;
const daysUntil = (d) => Math.round((new Date(d + 'T00:00') - new Date(new Date().toDateString())) / 86400000);
const inDays = (d) => { const n = daysUntil(d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? Math.abs(n) + ' days ago' : 'in ' + n + ' days'; };
