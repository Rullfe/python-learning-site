/**
 * Cloudflare Pages Advanced Mode Worker
 * - /api/*  由边缘函数处理（课程数据、章节、搜索、健康检查）
 * - 其它路径 走静态资源，未命中时回退到 index.html（前端路由）
 */
const SECURITY = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
  'permissions-policy': 'geolocation=(), camera=(), microphone=()'
};

const json = (data, init = {}) =>
  new Response(JSON.stringify(data, null, init.pretty ? 2 : 0), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': init.cache || 'no-store',
      ...SECURITY
    }
  });

async function loadCourse(env, origin) {
  const res = await env.ASSETS.fetch(new Request(new URL('/content/course.json', origin), { cf: { cacheEverything: true } }));
  if (!res.ok) throw new Error('course.json 不可用: ' + res.status);
  return res.json();
}

async function api(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const started = Date.now();

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { allow: 'GET,HEAD,OPTIONS', ...SECURITY } });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ ok: false, error: 'method_not_allowed' }, { status: 405, headers: SECURITY });
  }

  try {
    // 健康检查 / 边缘信息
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

    // 整份课程数据
    if (path === '/api/course') {
      const course = await loadCourse(env, url.origin);
      return json({ ok: true, course }, { cache: 'public, max-age=300', pretty: url.searchParams.has('pretty') });
    }

    // 章节目录
    if (path === '/api/chapters') {
      const course = await loadCourse(env, url.origin);
      return json({
        ok: true,
        total: course.chapters.length,
        chapters: course.chapters.map((c, i) => ({
          index: i + 1,
          id: c.id,
          title: c.title,
          part: c.part,
          tag: c.tag,
          minutes: c.minutes,
          url: '/ch/' + c.id
        }))
      }, { cache: 'public, max-age=300' });
    }

    // 单章内容
    if (path.startsWith('/api/chapter/')) {
      const id = decodeURIComponent(path.slice('/api/chapter/'.length));
      const course = await loadCourse(env, url.origin);
      const idx = course.chapters.findIndex((c) => c.id === id);
      if (idx < 0) return json({ ok: false, error: 'chapter_not_found', id }, { status: 404 });
      return json({ ok: true, chapter: course.chapters[idx], prev: course.chapters[idx - 1]?.id || null, next: course.chapters[idx + 1]?.id || null }, { cache: 'public, max-age=300' });
    }

    // 全文搜索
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
            id: c.id,
            title: c.title,
            url: '/ch/' + c.id,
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

    // 前端路由回退：非静态资源 404 → index.html
    const accept = request.headers.get('accept') || '';
    const isAsset = /\.[a-z0-9]{2,5}$/i.test(url.pathname);
    if (res.status === 404 && !isAsset && accept.includes('text/html') && request.method === 'GET') {
      const fallback = await env.ASSETS.fetch(new Request(new URL('/index.html', url.origin), request));
      if (fallback.ok) res = fallback;
    }

    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(SECURITY)) headers.set(k, v);
    if (url.pathname === '/' || url.pathname.endsWith('.html')) {
      headers.set('cache-control', 'public, max-age=60, stale-while-revalidate=300');
    } else if (isAsset) {
      headers.set('cache-control', 'public, max-age=86400');
    }
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
};
