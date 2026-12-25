/**
 * Cloudflare Pages Advanced Mode Worker
 * - /api/auth/*  账号 + TOTP 双因素认证（KV 持久化 / 加密 Cookie 降级）
 * - /api/*       课程数据、章节、搜索、健康检查
 * - 其它路径     静态资源，未命中回退 index.html
 */
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
  'permissions-policy': 'geolocation=(), camera=(), microphone=()'
};
const enc = new TextEncoder();
const COOKIE = { sess: 'ls_sess', setup: 'ls_setup', acct: 'ls_acct' };
const SESSION_AGE = 7 * 24 * 3600;
const SETUP_AGE = 15 * 60;

const json = (data, init = {}) => {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': init.cache || 'no-store',
    ...SECURITY
  });
  (init.cookies || []).forEach((c) => headers.append('set-cookie', c));
  return new Response(JSON.stringify(data, null, init.pretty ? 2 : 0), {
    status: init.status || 200, headers
  });
};
const cookie = (name, value, age) =>
  `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const clearCookie = (name) => `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
function readCookies(request) {
  const out = {};
  (request.headers.get('cookie') || '').split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > 0) {
      try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch {}
    }
  });
  return out;
}
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), (c) => c.charCodeAt(0));
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (s) => Uint8Array.from(s.match(/.{2}/g) || [], (x) => parseInt(x, 16));
const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));

/* ---------- 密钥派生 ---------- */
const KEY_CACHE = new Map();
async function keys(env) {
  const material = env.AUTH_SECRET || ('learn-site|' + (env.SITE_NAME || 'default'));
  if (KEY_CACHE.has(material)) return KEY_CACHE.get(material);
  const base = await crypto.subtle.digest('SHA-256', enc.encode(material));
  const sigDigest = await crypto.subtle.digest('SHA-256', enc.encode('sig|' + material));
  const encDigest = await crypto.subtle.digest('SHA-256', enc.encode('enc|' + material));
  const pair = {
    sig: await crypto.subtle.importKey('raw', sigDigest, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']),
    enc: await crypto.subtle.importKey('raw', encDigest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
  };
  void base;
  KEY_CACHE.set(material, pair);
  return pair;
}
async function signToken(env, payload) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', (await keys(env)).sig, enc.encode(body));
  return body + '.' + b64u(sig);
}
async function verifyToken(env, token) {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', (await keys(env)).sig, unb64u(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(unb64u(body)));
    if (!payload.exp || payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch { return null; }
}
const signed = (env, data, age) => signToken(env, { ...data, exp: Math.floor(Date.now() / 1000) + age });

async function seal(env, obj) {
  const iv = randomBytes(12);
  const buf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, (await keys(env)).enc, enc.encode(JSON.stringify(obj)));
  return b64u(iv) + '.' + b64u(buf);
}
async function unseal(env, text) {
  try {
    const [iv, data] = text.split('.');
    const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(iv) }, (await keys(env)).enc, unb64u(data));
    return JSON.parse(new TextDecoder().decode(buf));
  } catch { return null; }
}

/* ---------- 密码 / TOTP ---------- */
async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: 100000 }, key, 256);
  return hex(bits);
}
function equal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(bytes) {
  let bits = 0, value = 0, out = '';
  for (const b of bytes) {
    value = (value << 8) | b; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}
function base32Decode(str) {
  let bits = 0, value = 0; const out = [];
  for (const c of str.toUpperCase().replace(/=+$/, '').replace(/\s/g, '')) {
    const i = B32.indexOf(c); if (i < 0) continue;
    value = (value << 5) | i; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
async function totp(secret, counter) {
  const key = await crypto.subtle.importKey('raw', base32Decode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const msg = new Uint8Array(8);
  let c = counter;
  for (let i = 7; i >= 0; i--) { msg[i] = c & 255; c = Math.floor(c / 256); }
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
  const o = sig[19] & 15;
  const n = ((sig[o] & 127) << 24) | (sig[o + 1] << 16) | (sig[o + 2] << 8) | sig[o + 3];
  return String(n % 1000000).padStart(6, '0');
}
async function checkTotp(secret, code, lastCounter) {
  if (!/^\d{6}$/.test(code || '')) return null;
  const now = Math.floor(Date.now() / 30000);
  for (const c of [now - 1, now, now + 1]) {
    if (c <= (lastCounter || 0)) continue;
    if (equal(await totp(secret, c), code)) return c;
  }
  return null;
}

/* ---------- 用户存储（KV REST / 加密 Cookie 降级） ---------- */
const kvOn = (env) => !!(env.KV_NAMESPACE_ID && env.CF_API_TOKEN && env.CF_ACCOUNT_ID);
const userKey = (u) => 'u:' + String(u).toLowerCase();
async function kvGet(env, key) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/storage/kv/namespaces/${env.KV_NAMESPACE_ID}/values/${encodeURIComponent(key)}`, {
    headers: { authorization: 'Bearer ' + env.CF_API_TOKEN }
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('KV 读取失败: ' + r.status);
  try { return JSON.parse(await r.text()); } catch { return null; }
}
async function kvPut(env, key, value) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/storage/kv/namespaces/${env.KV_NAMESPACE_ID}/values/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { authorization: 'Bearer ' + env.CF_API_TOKEN, 'content-type': 'text/plain' },
    body: JSON.stringify(value)
  });
  if (!r.ok) throw new Error('KV 写入失败: ' + r.status);
}
async function loadUser(env, request, username) {
  if (kvOn(env)) return kvGet(env, userKey(username));
  const rec = await unseal(env, readCookies(request)[COOKIE.acct] || '');
  return rec && rec.u.toLowerCase() === String(username).toLowerCase() ? rec : null;
}
async function saveUser(env, rec) {
  if (kvOn(env)) return kvPut(env, userKey(rec.u), rec);
  return null;
}
const acctCookie = (env, rec) => seal(env, rec).then((v) => cookie(COOKIE.acct, v, 365 * 24 * 3600));

/* ---------- 认证 API ---------- */
function issuerOf(env, url) {
  return env.SITE_NAME || (url.hostname.includes('cpp') ? 'CppLab' : 'PyLab');
}
async function authApi(request, env, url) {
  const path = url.pathname.replace(/\/+$/, '');
  const jars = readCookies(request);
  const mode = kvOn(env) ? 'kv' : 'local';

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { allow: 'GET,POST,OPTIONS', ...SECURITY } });
  }

  if (path === '/api/auth/config' && request.method === 'GET') {
    return json({ ok: true, mode, twoFactorRequired: true, issuer: issuerOf(env, url) });
  }
  if (path === '/api/auth/me' && request.method === 'GET') {
    const p = await verifyToken(env, jars[COOKIE.sess]);
    return json({ ok: true, user: p ? { username: p.u } : null, mode });
  }
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, { status: 405 });

  let body = {};
  try { body = await request.json(); } catch {}
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const code = String(body.code || '').replace(/\s/g, '');

  try {
    if (path === '/api/auth/logout') {
      return json({ ok: true }, { cookies: [clearCookie(COOKIE.sess), clearCookie(COOKIE.setup)] });
    }

    /* 1. 注册：创建待绑定账号 */
    if (path === '/api/auth/register') {
      if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return json({ ok: false, error: '用户名需为 3–24 位字母、数字或下划线' }, { status: 400 });
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return json({ ok: false, error: '密码至少 8 位，且包含字母和数字' }, { status: 400 });
      }
      const exists = await loadUser(env, request, username);
      if (exists && exists.active) return json({ ok: false, error: '账号已存在，请直接登录' }, { status: 409 });
      const salt = hex(randomBytes(16));
      const rec = {
        u: username, salt, hash: await hashPassword(password, salt),
        secret: null, active: false, lastCounter: 0, created: new Date().toISOString()
      };
      const cookies = [cookie(COOKIE.setup, await signed(env, { u: username, stage: 'setup' }, SETUP_AGE), SETUP_AGE)];
      if (kvOn(env)) await saveUser(env, rec); else cookies.push(await acctCookie(env, rec));
      return json({ ok: true, next: '2fa-setup', username, mode }, { cookies });
    }

    /* 2. 生成 TOTP 密钥与 otpauth 链接 */
    if (path === '/api/auth/2fa/setup') {
      const p = await verifyToken(env, jars[COOKIE.setup]);
      if (!p || p.stage !== 'setup') return json({ ok: false, error: '绑定会话已过期，请重新注册' }, { status: 401 });
      const rec = await loadUser(env, request, p.u);
      if (!rec) return json({ ok: false, error: '账号不存在，请重新注册' }, { status: 404 });
      if (rec.active) return json({ ok: false, error: '该账号已完成 2FA 绑定，请直接登录' }, { status: 400 });
      if (!rec.secret) {
        rec.secret = base32Encode(randomBytes(20));
        const cookies = [];
        if (kvOn(env)) await saveUser(env, rec); else cookies.push(await acctCookie(env, rec));
        const issuer = issuerOf(env, url);
        const uri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(rec.u)}?secret=${rec.secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
        return json({ ok: true, secret: rec.secret, uri, issuer, username: rec.u, mode }, { cookies });
      }
      const issuer = issuerOf(env, url);
      const uri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(rec.u)}?secret=${rec.secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
      return json({ ok: true, secret: rec.secret, uri, issuer, username: rec.u, mode });
    }

    /* 3. 校验动态码，完成绑定并签发会话 */
    if (path === '/api/auth/2fa/verify') {
      const p = await verifyToken(env, jars[COOKIE.setup]);
      if (!p || p.stage !== 'setup') return json({ ok: false, error: '绑定会话已过期，请重新注册' }, { status: 401 });
      const rec = await loadUser(env, request, p.u);
      if (!rec || !rec.secret) return json({ ok: false, error: '请先获取绑定二维码' }, { status: 400 });
      const counter = await checkTotp(rec.secret, code, rec.lastCounter);
      if (counter === null) return json({ ok: false, error: '动态码不正确或已过期，请重试' }, { status: 400 });
      rec.active = true; rec.lastCounter = counter;
      const cookies = [cookie(COOKIE.sess, await signed(env, { u: rec.u }, SESSION_AGE), SESSION_AGE), clearCookie(COOKIE.setup)];
      if (kvOn(env)) await saveUser(env, rec); else cookies.push(await acctCookie(env, rec));
      return json({ ok: true, next: 'done', user: { username: rec.u }, mode }, { cookies });
    }

    /* 4. 登录：密码 + 6 位动态码 */
    if (path === '/api/auth/login') {
      if (!username || !password) return json({ ok: false, error: '请输入用户名和密码' }, { status: 400 });
      const rec = await loadUser(env, request, username);
      if (!rec || !rec.active || !rec.secret) return json({ ok: false, error: '账号不存在或尚未完成 2FA 绑定' }, { status: 404 });
      const h = await hashPassword(password, rec.salt);
      if (!equal(h, rec.hash)) return json({ ok: false, error: '密码不正确' }, { status: 401 });
      const counter = await checkTotp(rec.secret, code, rec.lastCounter);
      if (counter === null) return json({ ok: false, error: '动态码不正确或已被使用，请等待新验证码' }, { status: 401 });
      rec.lastCounter = counter;
      const cookies = [cookie(COOKIE.sess, await signed(env, { u: rec.u }, SESSION_AGE), SESSION_AGE)];
      if (kvOn(env)) await saveUser(env, rec); else cookies.push(await acctCookie(env, rec));
      return json({ ok: true, user: { username: rec.u }, mode }, { cookies });
    }

    return json({ ok: false, error: 'not_found', path }, { status: 404 });
  } catch (err) {
    return json({ ok: false, error: 'server_error', message: String(err && err.message || err) }, { status: 500 });
  }
}

/* ---------- 课程 API ---------- */
async function loadCourse(env, origin) {
  const res = await env.ASSETS.fetch(new Request(new URL('/content/course.json', origin), { cf: { cacheEverything: true } }));
  if (!res.ok) throw new Error('course.json 不可用: ' + res.status);
  return res.json();
}

async function api(request, env) {
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/auth/')) return authApi(request, env, url);

  const path = url.pathname.replace(/\/+$/, '');
  const started = Date.now();

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { allow: 'GET,HEAD,OPTIONS', ...SECURITY } });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ ok: false, error: 'method_not_allowed' }, { status: 405 });
  }

  try {
    if (path === '/api/health') {
      const cf = request.cf || {};
      return json({
        ok: true,
        service: 'learn-site-api',
        colo: cf.colo || 'UNKNOWN',
        country: cf.country || '',
        region: cf.region || '',
        city: cf.city || '',
        ray: request.headers.get('cf-ray') || '',
        now: new Date().toISOString(),
        latencyMs: Date.now() - started
      });
    }

    if (path === '/api/course') {
      const course = await loadCourse(env, url.origin);
      return json({ ok: true, course }, { cache: 'public, max-age=300', pretty: url.searchParams.has('pretty') });
    }

    if (path === '/api/chapters') {
      const course = await loadCourse(env, url.origin);
      return json({
        ok: true,
        total: course.chapters.length,
        chapters: course.chapters.map((c, i) => ({
          index: i + 1, id: c.id, title: c.title, part: c.part,
          tag: c.tag, minutes: c.minutes, url: '/ch/' + c.id
        }))
      }, { cache: 'public, max-age=300' });
    }

    if (path.startsWith('/api/chapter/')) {
      const id = decodeURIComponent(path.slice('/api/chapter/'.length));
      const course = await loadCourse(env, url.origin);
      const idx = course.chapters.findIndex((c) => c.id === id);
      if (idx < 0) return json({ ok: false, error: 'chapter_not_found', id }, { status: 404 });
      return json({ ok: true, chapter: course.chapters[idx], prev: course.chapters[idx - 1]?.id || null, next: course.chapters[idx + 1]?.id || null }, { cache: 'public, max-age=300' });
    }

    if (path === '/api/search') {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      if (!q) return json({ ok: true, q, hits: [] });
      const course = await loadCourse(env, url.origin);
      const hits = [];
      for (const c of course.chapters) {
        const chunks = [];
        const walk = (b) => {
          if (!b || typeof b !== 'object') return;
          if (b.text) chunks.push(b.text);
          if (b.code) chunks.push(b.code);
          if (Array.isArray(b.items)) chunks.push(b.items.join(' '));
          if (Array.isArray(b.questions)) b.questions.forEach((x) => chunks.push(x.q));
        };
        (c.blocks || []).forEach(walk);
        const text = [c.title, c.summary, ...chunks].join(' ').toLowerCase();
        const pos = text.indexOf(q);
        if (pos >= 0) {
          hits.push({
            id: c.id, title: c.title, url: '/ch/' + c.id,
            snippet: text.slice(Math.max(0, pos - 20), pos + 60).replace(/\s+/g, ' ')
          });
        }
      }
      return json({ ok: true, q, count: hits.length, hits: hits.slice(0, 20) });
    }

    return json({ ok: false, error: 'not_found', path }, { status: 404 });
  } catch (err) {
    return json({ ok: false, error: 'server_error', message: String(err && err.message || err) }, { status: 500 });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return api(request, env);

    let res = await env.ASSETS.fetch(request);

    const accept = request.headers.get('accept') || '';
    const isAsset = /\.[a-z0-9]{2,5}$/i.test(url.pathname);
    if (res.status === 404 && !isAsset && accept.includes('text/html') && request.method === 'GET') {
      const fallback = await env.ASSETS.fetch(new Request(new URL('/index.html', url.origin), request));
      if (fallback.ok) res = fallback;
    }

    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(SECURITY)) headers.set(k, v);
    if (url.pathname === '/' || url.pathname.endsWith('.html')) {
      headers.set('cache-control', 'no-cache');
    } else if (url.pathname === '/version.txt') {
      headers.set('cache-control', 'no-store');
    } else if (isAsset) {
      headers.set('cache-control', 'public, max-age=86400');
    }
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
};
