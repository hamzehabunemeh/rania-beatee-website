// Admin panel API (raniabeaute.co/admin): sign-in with a one-time email code, then edit the
// Closet / Unseen catalogue. Saving writes one commit to the site's repository; the normal
// deploy on push then publishes it (about a minute).
//
// Needs (Worker → Settings → Variables and Secrets):
//   GITHUB_TOKEN  secret: fine-grained token, this repository only, "Contents: Read and write".
//   ADMIN_EMAILS  var (wrangler.jsonc): comma-separated emails allowed to sign in.
// Optional: ADMIN_SECRET (secret) to sign sessions; if missing, a key derived from GITHUB_TOKEN is used.
// Changing ADMIN_SECRET (or the token, when ADMIN_SECRET is unset) signs everyone out.

import { renderCloset, renderUnseen, inject, validate, imagePaths } from './catalog-render.js';

const COOKIE = 'rb_admin';
const SESSION_DAYS = 365;
const CODE_MINUTES = 10;
const FROM = { email: 'bookings@raniabeaute.co', name: 'Rania Beauté' };
const UPLOAD_MAX = 6 * 1024 * 1024;
const IMG_PATH = /^assets\/img\/(closet|unseen)\/[a-z0-9][a-z0-9-]{0,60}\.(jpg|webp)$/;

export async function handleAdmin(request, env, ctx, path) {
  try {
    // Only same-origin JSON calls from the panel (blocks cross-site form posts).
    if (request.method !== 'GET' && request.headers.get('x-rb-admin') !== '1') return json({ error: 'forbidden' }, 403);
    switch (path) {
      case 'login': return await login(request, env);
      case 'verify': return await verify(request, env);
      case 'logout': return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
    }
    const who = await session(request, env);
    if (!who) return json({ error: 'signed_out' }, 401);
    switch (path) {
      case 'me': return await me(env, who);
      case 'catalog': return await getCatalog(env);
      case 'upload': return await upload(request, env);
      case 'save': return await save(request, env, who);
    }
    return json({ error: 'not_found' }, 404);
  } catch (e) {
    console.error('admin error', path, e && e.stack || e);
    return json({ error: 'server', detail: String(e && e.message || e).slice(0, 200) }, 500);
  }
}

/* ---------------- sign-in ---------------- */

function allowed(env) {
  return String(env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
}

async function limited(env, key) {
  if (!env.ADMIN_LIMITER) return false;
  try { const { success } = await env.ADMIN_LIMITER.limit({ key }); return !success; } catch { return false; }
}

async function login(request, env) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
  const lang = body.lang === 'en' ? 'en' : 'ar';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'bad_email' }, 400);
  if (!allowed(env).includes(email)) return json({ error: 'not_allowed' }, 403);
  if (await limited(env, 'send:' + email)) return json({ error: 'slow_down' }, 429);

  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  const n = rand(12);
  const x = Date.now() + CODE_MINUTES * 60e3;
  const token = await sign(env, { t: 'code', e: email, x, n, h: await mac(env, `code|${email}|${n}|${code}`) });
  try {
    await env.EMAIL.send({
      to: email, from: FROM,
      subject: lang === 'ar' ? `رمز الدخول: ${code}` : `Your sign-in code: ${code}`,
      html: codeEmail(code, lang),
      text: (lang === 'ar' ? `رمز الدخول إلى لوحة تحكم الموقع: ${code}\nصالح لمدة ${CODE_MINUTES} دقائق.` : `Your code for the website dashboard: ${code}\nValid for ${CODE_MINUTES} minutes.`),
    });
  } catch (e) {
    console.error('code email failed', e && e.code, e && e.message);
    return json({ error: 'send_failed' }, 502);
  }
  return json({ ok: true, token });
}

async function verify(request, env) {
  const body = await request.json().catch(() => ({}));
  const code = String(body.code || '').replace(/\D/g, '');
  const p = await unsign(env, String(body.token || ''));
  if (!p || p.t !== 'code') return json({ error: 'expired' }, 400);
  if (Date.now() > p.x) return json({ error: 'expired' }, 400);
  if (await limited(env, 'try:' + p.e)) return json({ error: 'slow_down' }, 429);
  if (code.length !== 6 || !safeEq(p.h, await mac(env, `code|${p.e}|${p.n}|${code}`))) return json({ error: 'wrong_code' }, 400);
  if (!allowed(env).includes(p.e)) return json({ error: 'not_allowed' }, 403);
  const s = await newSession(env, p.e);
  return json({ ok: true, email: p.e }, 200, { 'set-cookie': s });
}

async function newSession(env, email) {
  const x = Date.now() + SESSION_DAYS * 864e5;
  return cookie(await sign(env, { t: 's', e: email, i: Date.now(), x }), SESSION_DAYS * 86400);
}

async function session(request, env) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)rb_admin=([^;]+)/);
  if (!m) return null;
  const p = await unsign(env, m[1]);
  if (!p || p.t !== 's' || Date.now() > p.x) return null;
  if (!allowed(env).includes(p.e)) return null;
  return p;
}

async function me(env, who) {
  // Sliding session: refresh the cookie once a month so it never runs out while in use.
  const headers = {};
  if (Date.now() - who.i > 30 * 864e5) headers['set-cookie'] = await newSession(env, who.e);
  return json({ ok: true, email: who.e }, 200, headers);
}

function cookie(v, maxAge) {
  return `${COOKIE}=${v}; Path=/api/admin; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}

/* ---------------- catalogue ---------------- */

async function getCatalog(env) {
  const gh = github(env);
  const f = await gh(`contents/data/catalog.json?ref=${encodeURIComponent(branch(env))}`);
  return json({ catalog: JSON.parse(b64decode(f.content)), sha: f.sha }, 200, { 'cache-control': 'no-store' });
}

// One photo file per call (keeps each request small and inside the Worker's sub-request limits).
async function upload(request, env) {
  const url = new URL(request.url);
  const path = url.searchParams.get('path') || '';
  if (!IMG_PATH.test(path)) return json({ error: 'bad_path' }, 400);
  const type = request.headers.get('content-type') || '';
  if (!/^image\/(jpeg|webp)$/.test(type)) return json({ error: 'bad_type' }, 400);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > UPLOAD_MAX) return json({ error: 'too_large' }, 413);
  const blob = await github(env)('git/blobs', { method: 'POST', body: { content: b64encode(buf), encoding: 'base64' } });
  return json({ ok: true, path, sha: blob.sha });
}

async function save(request, env, who) {
  const body = await request.json();
  const cat = body.catalog;
  validate(cat);
  const uploads = Array.isArray(body.uploads) ? body.uploads : [];
  for (const u of uploads) if (!u || !IMG_PATH.test(u.path) || !/^[0-9a-f]{40}$/.test(u.sha)) return json({ error: 'bad_upload' }, 400);

  const gh = github(env);
  const br = branch(env);
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await gh(`git/ref/heads/${br}`);
    const head = ref.object.sha;
    const cur = await gh(`contents/data/catalog.json?ref=${head}`);
    if (body.sha && cur.sha !== body.sha) return json({ error: 'changed_elsewhere' }, 409);
    const old = JSON.parse(b64decode(cur.content));

    // Every photo must be either already on the site or uploaded just now.
    const known = imagePaths(old);
    const up = new Map(uploads.map(u => [u.path, u.sha]));
    const now = imagePaths(cat);
    for (const p of now) if (!known.has(p) && !up.has(p)) return json({ error: 'missing_photo', path: p }, 400);

    cat.version = (old.version | 0) + 1;
    cat.updatedAt = new Date().toISOString();

    const [closet, unseen] = await Promise.all([raw(gh, 'closet.html', head), raw(gh, 'unseen.html', head)]);
    const tree = [
      { path: 'data/catalog.json', mode: '100644', type: 'blob', content: JSON.stringify(cat, null, 1) + '\n' },
      { path: 'closet.html', mode: '100644', type: 'blob', content: inject(closet, renderCloset(cat)) },
      { path: 'unseen.html', mode: '100644', type: 'blob', content: inject(unseen, renderUnseen(cat)) },
    ];
    for (const p of now) if (up.has(p) && !known.has(p)) tree.push({ path: p, mode: '100644', type: 'blob', sha: up.get(p) });
    // Photos that are no longer used anywhere are removed from the site.
    for (const p of known) if (!now.has(p)) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });

    const commit = await gh(`git/commits/${head}`);
    const t = await gh('git/trees', { method: 'POST', body: { base_tree: commit.tree.sha, tree } });
    const c = await gh('git/commits', { method: 'POST', body: { message: summary(old, cat), tree: t.sha, parents: [head] } });
    const r = await gh(`git/refs/heads/${br}`, { method: 'PATCH', body: { sha: c.sha, force: false }, okStatus: [422] });
    if (r && r.__status === 422) continue; // someone pushed in between; rebuild on the new head
    const fresh = await gh(`contents/data/catalog.json?ref=${c.sha}`);
    return json({ ok: true, version: cat.version, sha: fresh.sha });
  }
  return json({ error: 'busy' }, 409);
}

function summary(a, b) {
  const n = c => c.closet.sections.reduce((s, x) => s + x.items.length, 0);
  const parts = [];
  const dc = n(b) - n(a), du = b.unseen.items.length - a.unseen.items.length;
  if (dc) parts.push(`Closet ${dc > 0 ? '+' : ''}${dc}`);
  if (du) parts.push(`Unseen ${du > 0 ? '+' : ''}${du}`);
  return `Update shop catalogue${parts.length ? ' (' + parts.join(', ') + ')' : ''}`;
}

/* ---------------- GitHub ---------------- */

function branch(env) { return env.GITHUB_BRANCH || 'main'; }

function github(env) {
  if (!env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
  const base = `${env.GITHUB_API || 'https://api.github.com'}/repos/${env.GITHUB_REPO}/`;
  return async (path, opts = {}) => {
    const res = await fetch(base + path, {
      method: opts.method || 'GET',
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: opts.raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'raniabeaute-site',
        ...(opts.body ? { 'content-type': 'application/json' } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    if (opts.okStatus && opts.okStatus.includes(res.status)) return { __status: res.status };
    if (!res.ok) throw new Error(`GitHub ${res.status} on ${path.split('?')[0]}: ${(await res.text()).slice(0, 160)}`);
    return opts.raw ? res.text() : res.json();
  };
}
function raw(gh, path, ref) { return gh(`contents/${path}?ref=${ref}`, { raw: true }); }

/* ---------------- crypto + helpers ---------------- */

let keyCache = null;
async function key(env) {
  const secret = env.ADMIN_SECRET || ('rb-admin-v1:' + (env.GITHUB_TOKEN || ''));
  if (!secret || secret === 'rb-admin-v1:') throw new Error('no signing secret');
  if (keyCache && keyCache.s === secret) return keyCache.k;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  keyCache = { s: secret, k };
  return k;
}
async function mac(env, s) {
  return b64url(await crypto.subtle.sign('HMAC', await key(env), new TextEncoder().encode(s)));
}
async function sign(env, obj) {
  const p = b64url(new TextEncoder().encode(JSON.stringify(obj)));
  return p + '.' + await mac(env, 'tok|' + p);
}
async function unsign(env, tok) {
  const [p, s] = tok.split('.');
  if (!p || !s || !safeEq(s, await mac(env, 'tok|' + p))) return null;
  try { return JSON.parse(new TextDecoder().decode(fromB64url(p))); } catch { return null; }
}
function safeEq(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function rand(n) { return b64url(crypto.getRandomValues(new Uint8Array(n))); }
function b64url(buf) {
  return b64encode(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, c => c.charCodeAt(0));
}
function b64encode(buf) {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64decode(s) {
  return new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g, '')), c => c.charCodeAt(0)));
}
function json(obj, status = 200, headers = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
}

function codeEmail(code, lang) {
  const ar = lang === 'ar';
  return `<div style="font-family:Arial,Helvetica,sans-serif;background:#FAF6F2;padding:28px" dir="${ar ? 'rtl' : 'ltr'}">
<div style="max-width:480px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #EAD9D2;text-align:center">
<div style="background:#B50438;color:#fff;padding:20px;font-size:18px;letter-spacing:4px">RANIA BEAUTÉ</div>
<p style="color:#2A2224;font-size:16px;margin:28px 24px 8px">${ar ? 'رمز الدخول إلى لوحة تحكم الموقع' : 'Your code for the website dashboard'}</p>
<div style="font-size:38px;letter-spacing:10px;color:#6E0A26;font-weight:bold;margin:10px 0 18px;direction:ltr">${code}</div>
<p style="color:#6b5a5e;font-size:13px;margin:0 24px 26px">${ar ? `صالح لمدة ${CODE_MINUTES} دقائق. إذا ما طلبتي الرمز، تجاهلي هذا الإيميل.` : `Valid for ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`}</p>
</div></div>`;
}
