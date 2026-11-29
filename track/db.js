// Data layer: talks to Supabase. Every page uses window.DB and the same order shape.
(function () {
  const cfg = window.DEFOLD_SUPABASE || {};
  if (!cfg.url || !cfg.anonKey) { window.DB = null; return; }
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey);
  const fail = (error) => { if (error) throw new Error(error.message || 'Something went wrong'); };
  const n = (v) => Number(v) || 0;
  const totalOf = (items) => (items || []).reduce((s, i) => s + n(i.qty) * n(i.price), 0);
  const fromRow = (r, history = [], comments = []) => ({
    id: r.id, number: r.number, token: r.token, customerName: r.customer_name, email: r.email, phone: r.phone,
    address: r.address, orderType: r.order_type, source: r.source, measurements: r.measurements || {},
    measurementUnit: r.measurement_unit, measurementNotes: r.measurement_notes, items: r.items || [],
    currency: r.currency, advancePaid: n(r.advance_paid), dueDate: r.due_date || '', notes: r.notes,
    status: r.status, unreadByOwner: r.unread_by_owner, createdAt: r.created_at, total: totalOf(r.items),
    history: history.map((h) => ({ id: h.id, status: h.status, note: h.note, at: h.at, kind: h.kind, photos: h.photos || [] })),
    comments: comments.map((c) => ({ by: c.author, name: c.name, text: c.body, at: c.at, updateId: c.update_id })),
  });
  const clean = (b) => {
    const items = (b.items || []).filter((i) => (i.name || '').trim()).map((i) => ({
      name: i.name.trim(), fabric: (i.fabric || '').trim(), size: (i.size || '').trim(), color: (i.color || '').trim(),
      qty: Math.max(1, parseInt(i.qty, 10) || 1), price: Math.max(0, n(i.price)) }));
    const measurements = {}; for (const [k, v] of Object.entries(b.measurements || {})) if (String(v).trim()) measurements[k] = String(v).trim();
    if (!(b.customerName || '').trim()) throw new Error('Customer name is required');
    if (!items.length) throw new Error('Add at least one item');
    return {
      customer_name: b.customerName.trim(), email: (b.email || '').trim(), phone: (b.phone || '').trim(), address: b.address || '',
      order_type: b.orderType, source: b.source, measurements, measurement_unit: b.measurementUnit === 'cm' ? 'cm' : 'in',
      measurement_notes: b.measurementNotes || '', items, currency: (b.currency || 'INR').trim() || 'INR',
      advance_paid: Math.max(0, n(b.advancePaid)), due_date: b.dueDate || null, notes: b.notes || '',
    };
  };
  async function isOwner() {
    const { data: { session } } = await sb.auth.getSession(); if (!session) return false;
    const { data } = await sb.from('owners').select('user_id').eq('user_id', session.user.id).maybeSingle();
    return !!data;
  }
  window.DB = {
    isOwner,
    async login(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password }); fail(error);
      if (!(await isOwner())) { await sb.auth.signOut(); throw new Error("This login isn't set up as the shop owner."); }
    },
    async logout() { await sb.auth.signOut(); },
    async listOrders() {
      const { data, error } = await sb.from('orders').select('*').order('number', { ascending: false }); fail(error);
      return data.map((r) => fromRow(r));
    },
    async getOrder(id) {
      const [o, h, c] = await Promise.all([
        sb.from('orders').select('*').eq('id', id).single(),
        sb.from('status_history').select('*').eq('order_id', id).order('at').order('id'),
        sb.from('comments').select('*').eq('order_id', id).order('id')]);
      fail(o.error); fail(h.error); fail(c.error);
      if (o.data.unread_by_owner) await sb.from('orders').update({ unread_by_owner: false }).eq('id', id);
      return fromRow(o.data, h.data, c.data);
    },
    async createOrder(b) { const { data, error } = await sb.from('orders').insert(clean(b)).select().single(); fail(error); return this.getOrder(data.id); },
    async updateOrder(id, b) { const { error } = await sb.from('orders').update(clean(b)).eq('id', id); fail(error); return this.getOrder(id); },
    async setStatus(id, status, note) { const { error } = await sb.rpc('set_order_status', { p_order: id, p_status: status, p_note: note || '' }); fail(error); return this.getOrder(id); },
    async addOwnerComment(id, text, updateId) {
      if (!text.trim()) throw new Error('Write a message first');
      const { error } = await sb.from('comments').insert({ order_id: id, author: 'owner', name: 'DÈFOLD', body: text.trim(), update_id: updateId || null }); fail(error); return this.getOrder(id);
    },
    photoUrl(path) { return cfg.url.replace(/\/$/, '') + '/storage/v1/object/public/order-photos/' + path; },
    async postUpdate(id, status, note, files) {
      const paths = [];
      for (const f of [...(files || [])].slice(0, 6)) {
        const blob = await shrinkImage(f);
        const hex = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
        const path = id + '/' + hex + '.jpg';
        const { error } = await sb.storage.from('order-photos').upload(path, blob, { contentType: 'image/jpeg' }); fail(error);
        paths.push(path);
      }
      const { error } = await sb.rpc('post_order_update', { p_order: id, p_status: status || '', p_note: note || '', p_photos: paths }); fail(error);
      return this.getOrder(id);
    },
    async lookup(number, contact) {
      const { data, error } = await sb.rpc('lookup_order', { p_number: parseInt(number, 10) || 0, p_contact: contact }); fail(error);
      if (!data) throw new Error("We couldn't find that order. Check the number and the email or phone you ordered with.");
      return data;
    },
    async submitRequest(b) {
      const { data, error } = await sb.rpc('submit_order_request', { p_name: b.name || '', p_phone: b.phone || '', p_email: b.email || '',
        p_service: b.service, p_piece: b.piece || '', p_details: b.details || '', p_needed_by: b.neededBy || null });
      fail(error); return data;
    },
    async requestStatus(token) { const { data, error } = await sb.rpc('request_status', { p_token: token }); fail(error); if (!data) throw new Error('Request not found'); return data; },
    async listRequests() {
      const { data, error } = await sb.from('order_requests').select('*').order('created_at', { ascending: false }); fail(error);
      return data.map((r) => ({ id: r.id, number: r.number, name: r.name, phone: r.phone, email: r.email, service: r.service, piece: r.piece,
        details: r.details, neededBy: r.needed_by, status: r.status, reply: r.reply, orderId: r.order_id, createdAt: r.created_at, decidedAt: r.decided_at }));
    },
    async decideRequest(id, accept, reply) { const { data, error } = await sb.rpc('decide_order_request', { p_request: id, p_accept: accept, p_reply: reply || '' }); fail(error); return data; },
    async publicStats() { const { data, error } = await sb.rpc('public_stats'); fail(error); return data; },
    async track(token) { const { data, error } = await sb.rpc('track_order', { p_token: token }); fail(error); if (!data) throw new Error('Order not found'); return { ...data, advancePaid: n(data.advancePaid), total: n(data.total), balance: n(data.total) - n(data.advancePaid) }; },
    async addCustomerComment(token, text, updateId) { const { data, error } = await sb.rpc('add_customer_comment', { p_token: token, p_text: text, p_update: updateId || null }); fail(error); return { ...data, advancePaid: n(data.advancePaid), total: n(data.total), balance: n(data.total) - n(data.advancePaid) }; },
  };
})();
