// Rania Beauté Worker: serves the static site, and handles the booking form.
// POST /api/booking  ->  emails the request to Rania through Cloudflare Email Service.
// /api/admin/*  ->  the shop admin panel (see worker/admin.js).
// Everything else is served from the static assets as before.

import { handleAdmin } from './admin.js';

const TO = 'raniabeaute2023@outlook.com';
const FROM = { email: 'bookings@raniabeaute.co', name: 'Rania Beauté Website' };
const MAX_FILE = 8 * 1024 * 1024;   // per photo
const MAX_TOTAL = 20 * 1024 * 1024; // all photos (email limit is 25 MiB)
const FILE_FIELDS = ['attachment', 'beauty_mark_spot'];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/booking') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return handleBooking(request, env);
    }
    if (url.pathname.startsWith('/api/admin/')) return handleAdmin(request, env, ctx, url.pathname.slice('/api/admin/'.length));
    return env.ASSETS.fetch(request);
  },
};

async function handleBooking(request, env) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  const reply = (ok, status, error, code) => wantsJson
    ? Response.json(ok ? { ok: true } : { ok: false, error, code }, { status })
    : ok ? Response.redirect(new URL('/thanks', request.url).href, 303)
         : new Response('Sorry, your request could not be sent. Please message us on WhatsApp: +962 77 028 8888', { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

  let form;
  try { form = await request.formData(); } catch { return reply(false, 400, 'bad_form'); }

  // Spam trap: real people never fill this hidden field. Pretend it worked.
  if (String(form.get('_honey') || '').trim()) return reply(true, 200);

  const name = clean(form.get('Name'), 120);
  const phone = clean(form.get('Phone'), 60);
  if (!name || !phone) return reply(false, 400, 'missing_fields');

  // Text fields, in the order the form sends them
  const rows = [];
  for (const [key, value] of form.entries()) {
    if (typeof value !== 'string' || key.startsWith('_') || key === 'svc') continue;
    const v = clean(value, 4000);
    if (v) rows.push([clean(key, 80), v]);
  }

  // Photos
  const attachments = [];
  let total = 0;
  for (const field of FILE_FIELDS) {
    for (const f of form.getAll(field)) {
      if (typeof f === 'string' || !f.size) continue;
      if (!/^image\//.test(f.type || '')) continue;
      if (f.size > MAX_FILE || total + f.size > MAX_TOTAL) return reply(false, 413, 'file_too_large');
      total += f.size;
      attachments.push({
        content: await f.arrayBuffer(),
        filename: safeName(f.name, field === 'beauty_mark_spot' ? 'beauty-mark-spot.jpg' : 'photo.jpg'),
        type: f.type,
        disposition: 'attachment',
      });
    }
  }

  const email = clean(form.get('email'), 200);
  const services = clean(form.get('Services'), 300);
  const msg = {
    to: TO,
    from: FROM,
    subject: `New booking request · ${name}${services ? ' · ' + services : ''}`.slice(0, 200),
    html: renderHtml(rows, attachments.length),
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
  };
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg.replyTo = email;
  if (attachments.length) msg.attachments = attachments;

  try {
    await env.EMAIL.send(msg);
  } catch (e) {
    console.error('booking email failed', e && e.code, e && e.message);
    return reply(false, 502, 'send_failed', (e && e.code) || String((e && e.message) || '').slice(0, 120));
  }
  return reply(true, 200);
}

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}
function safeName(n, fallback) {
  const s = String(n || '').replace(/[^\w.\-]+/g, '_').slice(0, 80);
  return s && /\.\w+$/.test(s) ? s : fallback;
}
function esc(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function renderHtml(rows, photos) {
  const tr = rows.map(([k, v]) => {
    const val = /^https:\/\/(www\.)?raniabeaute\.co\//.test(v) ? `<a href="${esc(v)}">${esc(v)}</a>` : esc(v).replace(/\n/g, '<br>');
    return `<tr><td style="padding:10px 14px;border-bottom:1px solid #EAD9D2;color:#6E0A26;font-weight:600;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:10px 14px;border-bottom:1px solid #EAD9D2;color:#2A2224">${val}</td></tr>`;
  }).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;background:#FAF6F2;padding:24px">
<div style="max-width:640px;margin:auto;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #EAD9D2">
<div style="background:#B50438;color:#fff;padding:18px 22px;font-size:18px;letter-spacing:2px">RANIA BEAUTÉ · New booking request</div>
<table dir="auto" style="width:100%;border-collapse:collapse;font-size:15px">${tr}</table>
${photos ? `<p style="padding:12px 22px;color:#2A2224;margin:0">📎 ${photos} photo${photos > 1 ? 's' : ''} attached.</p>` : ''}
<p style="padding:12px 22px 18px;color:#6E0A26;font-size:13px;margin:0">Sent from the booking form on raniabeaute.co. Reply to this email to answer the client (if they gave an email).</p>
</div></div>`;
}
