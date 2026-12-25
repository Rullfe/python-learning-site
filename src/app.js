/* 学习站前端逻辑：路由 / 渲染 / 代码高亮 / 测验 / 进度 / 搜索 */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // #rrggbb → rgba(...)，用于按主题色生成浅底色
  function hexToRgba(hex, a) {
    const h = String(hex).replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return 'rgba(55,118,171,' + a + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  const store = {    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  let COURSE = null;
  let META = { title: '学习站', accent: '#3776ab' };
  const THEME_KEY = 'learn.theme';
  const PKEY = () => 'learn.progress.' + (COURSE?.id || 'x');

  /* ---------- 主题 ---------- */
  function initTheme() {
    const saved = store.get(THEME_KEY, null);
    const dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    updateThemeBtn();
  }
  function updateThemeBtn() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const b = $('#themeBtn');
    if (b) b.innerHTML = dark
      ? '<span class="ico">☀</span><span class="txt">浅色</span>'
      : '<span class="ico">🌙</span><span class="txt">深色</span>';
  }
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set(THEME_KEY, next);
    updateThemeBtn();
  }

  /* ---------- 进度 ---------- */
  function progress() { return store.get(PKEY(), { done: {}, quiz: {} }); }
  function saveProgress(p) { store.set(PKEY(), p); }
  function markDone(id, done) {
    const p = progress();
    if (done) p.done[id] = true; else delete p.done[id];
    saveProgress(p);
    renderSidebar(currentViewId());
  }
  function currentViewId() {
    const r = parseRoute();
    if (r.view === 'chapter') return r.id;
    if (r.view === 'chapters') return 'chapters';
    return null;
  }
  function doneCount() { return Object.keys(progress().done).length; }

  /* ---------- 代码高亮 ---------- */
  const KW = {
    python: 'False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|self|print|len|range|int|str|float|list|dict|set|tuple|bool|enumerate|zip|sum|min|max|abs|sorted|open|isinstance|super|type|input|map|filter|any|all|round',
    cpp: 'alignas|alignof|and|asm|auto|bool|break|case|catch|char|class|const|constexpr|continue|decltype|default|delete|do|double|else|enum|explicit|export|extern|false|float|for|friend|goto|if|inline|int|long|mutable|namespace|new|noexcept|nullptr|operator|private|protected|public|register|return|short|signed|sizeof|static|static_cast|struct|switch|template|this|throw|true|try|typedef|typename|union|unsigned|using|virtual|void|volatile|while|std|cout|cin|endl|string|vector|push_back|size|begin|end|printf|include|define|ifndef|endif|pragma'
  };
  // 每种语言按优先级排列的词法规则：注释 → 字符串（含多行）→ 预处理 → 数字
  const RULES = {
    python: [
      ['com', '#[^\\n]*'],
      ['str', '"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'']
    ],
    cpp: [
      ['pre', '^[ \\t]*#[ \\t]*\\w+[^\\n]*'],
      ['com', '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/'],
      ['str', '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'']
    ]
  };

  function highlight(code, lang) {
    const text = esc(code);
    if (!RULES[lang]) {
      // bash / text / json：只把 # 注释染色
      return text.replace(/(#[^\n]*)/g, '<span class="tok-com">$1</span>');
    }
    const kw = new RegExp('\\b(' + (KW[lang] || KW.python) + ')\\b', 'g');
    const rules = [...RULES[lang], ['num', '\\b\\d[\\d_.\']*\\b']];
    const re = new RegExp(rules.map((r) => '(' + r[1] + ')').join('|'), 'gm');
    const kinds = rules.map((r) => r[0]);

    // 未命中 token 的普通文本：只做关键字与函数名着色
    const plain = (chunk) =>
      chunk
        .replace(kw, '<span class="tok-kw">$1</span>')
        .replace(/([A-Za-z_]\w*)(?=\()/g, '<span class="tok-fn">$1</span>');

    const out = [];
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      out.push(plain(text.slice(last, m.index)));
      const hit = kinds.findIndex((_, i) => m[i + 1] !== undefined);
      out.push('<span class="tok-' + kinds[hit] + '">' + m[0] + '</span>');
      last = m.index + m[0].length;
      if (m[0] === '') re.lastIndex++;
    }
    out.push(plain(text.slice(last)));
    return out.join('');
  }

  /* ---------- 首页 ---------- */
  function welcomeBar() {
    const u = window.LearnAuth?.currentUser;
    return u ? `<div class="welcome-bar"><span class="shield">🛡</span><span>已登录 <b>${esc(u.username)}</b>，双因素验证已开启。学习进度保存在本机浏览器。</span></div>` : '';
  }
  function renderHome() {
    const total = COURSE.chapters.length;
    const minutes = COURSE.chapters.reduce((a, c) => a + (c.minutes || 0), 0);
    const done = doneCount();
    const pct = total ? Math.round((done / total) * 100) : 0;
    const firstUndone = COURSE.chapters.find((c) => !progress().done[c.id]) || COURSE.chapters[0];
    return `
    ${welcomeBar()}
    <section class="hero">
      <div class="hero-art" aria-hidden="true"><div class="win">
        <div class="win-bar"><i></i><i></i><i></i><span>hello.py</span></div>
        <pre><span class="c"># 你的第一行 Python</span>
<span class="k">def</span> <span class="f">greet</span>(name):
    <span class="k">return</span> <span class="s">f"Hello, {name}!"</span>

<span class="k">print</span>(greet(<span class="s">"Python"</span>))</pre>
        <div class="out">Hello, Python!</div>
      </div></div>
      <span class="eyebrow">${esc(COURSE.badge || '零基础到上手')}</span>
      <h1>${COURSE.headline}</h1>
      <p>${COURSE.intro}</p>
      <div class="cta-row">
        <a class="btn primary" href="/ch/${firstUndone.id}">${done ? '继续学习' : '开始第 1 章'} →</a>
        <a class="btn" href="/chapters">全部章节目录</a>
        <button class="btn" id="randomBtn">随机练一章 🎲</button>
      </div>
      <div class="stat-grid">
        <div class="stat"><b>${total}</b><span>章节</span></div>
        <div class="stat"><b>${minutes}</b><span>预计分钟</span></div>
        <div class="stat"><b>${done}/${total}</b><span>已完成</span></div>
        <div class="stat"><b>${pct}%</b><span>学习进度</span></div>
      </div>
      <div class="progress-line"><i style="width:${pct}%"></i></div>
    </section>

    <div class="section-title"><h2>学习路径</h2><span>建议按顺序推进，每章末尾都有自测</span></div>
    <div class="cards">
      ${COURSE.chapters.map((c, i) => card(c, i)).join('')}
    </div>

    <div class="section-title"><h2>站点说明</h2><span>纯 JS + Cloudflare 边缘</span></div>
    <div class="note tip"><span class="note-ico">⚡</span><div>
      <b>没有构建框架，也没有后端数据库</b>
      <p>页面由原生 ES 模块驱动，部署在 Cloudflare Pages，<code class="inline">/api/*</code> 由同目录的 <code class="inline">_worker.js</code> 处理。学习进度保存在浏览器 localStorage，不上传任何数据。</p>
    </div></div>
    <div class="foot">
      <span class="edge"><i></i><span id="edgeInfo">边缘节点检测中…</span></span>
      <span class="dot-sep">·</span><span>${esc(COURSE.title)} · v${esc(COURSE.version || '1.0')}</span>
    </div>`;
  }
  function card(c, i) {
    const done = !!progress().done[c.id];
    return `<a class="card" href="/ch/${c.id}">
      <span class="tag">${esc(c.tag || '基础')}</span>
      <h3>${String(i + 1).padStart(2, '0')} · ${esc(c.title)}</h3>
      <p>${esc(c.summary || '')}</p>
      <div class="meta"><span>${c.minutes || 10} 分钟</span><span>${c.codeLines || 0} 行示例</span><span>${done ? '✓ 已完成' : '未学习'}</span></div>
    </a>`;
  }

  /* ---------- 目录页 ---------- */
  function renderChapters() {
    const groups = {};
    COURSE.chapters.forEach((c) => { (groups[c.part || '全部章节'] ||= []).push(c); });
    return `<div class="chapter-head"><div class="crumb">目录</div><h1>全部章节</h1>
      <div class="sub"><span>${COURSE.chapters.length} 章</span><span>共 ${COURSE.chapters.reduce((a, c) => a + (c.minutes || 0), 0)} 分钟</span></div></div>
      ${Object.entries(groups).map(([g, list]) => `
        <div class="section-title"><h2>${esc(g)}</h2><span>${list.length} 章</span></div>
        <div class="cards">${list.map((c) => card(c, COURSE.chapters.indexOf(c))).join('')}</div>`).join('')}`;
  }

  /* ---------- 章节页 ---------- */
  function renderChapter(id) {
    const idx = COURSE.chapters.findIndex((c) => c.id === id);
    if (idx < 0) return `<div class="chapter-head"><h1>没有找到这一章</h1></div><p><a href="/">返回首页</a></p>`;
    const c = COURSE.chapters[idx];
    const prev = COURSE.chapters[idx - 1];
    const next = COURSE.chapters[idx + 1];
    const done = !!progress().done[c.id];
    return `
    <div class="chapter-head">
      <div class="crumb"><a href="/chapters">目录</a> / ${esc(c.part || '章节')} / 第 ${idx + 1} 章</div>
      <h1>${esc(c.title)}</h1>
      <div class="sub"><span>⏱ ${c.minutes || 10} 分钟</span><span>🏷 ${esc(c.tag || '基础')}</span><span>🎯 ${esc(c.goal || '掌握本章核心用法')}</span></div>
    </div>
    <article>${(c.blocks || []).map((b) => renderBlock({ ...b, _cid: c.id })).join('')}</article>
    <div class="done-bar">
      <span>${done ? '✅ 这一章已标记为完成' : '学完了？标记一下，进度会保存到本地'}</span>
      <button class="btn ${done ? '' : 'primary'}" data-done="${c.id}">${done ? '取消完成' : '标记完成'}</button>
    </div>
    <nav class="pager">
      ${prev ? `<a href="/ch/${prev.id}"><span class="lbl">← 上一章</span>${esc(prev.title)}</a>` : `<span class="disabled"><span class="lbl">← 上一章</span>已经是第一章</span>`}
      ${next ? `<a class="next" href="/ch/${next.id}"><span class="lbl">下一章 →</span>${esc(next.title)}</a>` : `<span class="disabled next"><span class="lbl">下一章 →</span>全部学完了 🎉</span>`}
    </nav>`;
  }

  function renderBlock(b) {
    switch (b.type) {
      case 'h2': return `<h2 id="${esc(b.id || slug(b.text))}">${esc(b.text)}</h2>`;
      case 'h3': return `<h3>${esc(b.text)}</h3>`;
      case 'p': return `<p>${inline(b.text)}</p>`;
      case 'list': return `<${b.ordered ? 'ol' : 'ul'}>${b.items.map((x) => `<li>${inline(x)}</li>`).join('')}</${b.ordered ? 'ol' : 'ul'}>`;
      case 'code': return `<div class="code-block" data-lang="${esc(b.lang || 'python')}">
          <div class="code-head"><span class="dots"><i></i><i></i><i></i></span><span class="name">${esc(b.name || b.lang || 'code')}</span>
          <button class="copy" data-copy>复制</button></div>
          <pre><code>${highlight(b.code, b.lang || 'python')}</code></pre></div>`;
      case 'note': return `<div class="note ${esc(b.kind || 'tip')}"><span class="note-ico">${b.kind === 'danger' ? '⛔' : b.kind === 'warn' ? '⚠️' : '💡'}</span><div><b>${esc(b.title || '提示')}</b><p>${inline(b.text)}</p></div></div>`;
      case 'table': return `<div class="table-wrap"><table><thead><tr>${b.head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead>
          <tbody>${b.rows.map((r) => `<tr>${r.map((d) => `<td>${inline(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'quiz': return renderQuiz(b, b._cid);
      default: return '';
    }
  }

  // 行内语法：`code`、**bold**
  function inline(t) {
    if (!t) return '';
    return esc(t)
      .replace(/`([^`]+)`/g, '<code class="inline">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  }
  const slug = (s) => String(s).toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, '-');

  /* ---------- 测验 ---------- */
  function renderQuiz(b, cid) {
    const saved = (progress().quiz || {})[cid] || [];
    const total = b.questions.length;
    const answered = saved.filter((x) => x !== null && x !== undefined).length;
    return `<div class="quiz" data-quiz="${esc(cid)}">
      <div class="quiz-head"><b>🧠 本章自测</b><span>${answered}/${total} 已作答</span></div>
      ${b.questions.map((q, qi) => `
        <div class="q" data-q="${qi}">
          <div class="q-text">${qi + 1}. ${esc(q.q)}</div>
          ${q.options.map((o, oi) => {
            const picked = saved[qi];
            const cls = picked === undefined || picked === null ? '' : (oi === q.answer ? 'right' : (oi === picked ? 'wrong' : ''));
            return `<button class="opt ${cls}" data-opt="${oi}"><span class="k">${'ABCD'[oi]}</span><span>${inline(o)}</span></button>`;
          }).join('')}
          <div class="explain ${saved[qi] !== undefined && saved[qi] !== null ? 'show' : ''}"><b>解析：</b>${inline(q.explain || '正确答案是 ' + 'ABCD'[q.answer])}</div>
        </div>`).join('')}
    </div>`;
  }

  function bindQuiz() {
    $$('.quiz').forEach((quiz) => {
      const cid = quiz.dataset.quiz;
      quiz.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-opt]');
        if (!btn) return;
        const qEl = btn.closest('.q');
        const qi = +qEl.dataset.q;
        const picked = +btn.dataset.opt;
        const chapter = COURSE.chapters.find((c) => c.id === cid);
        const block = (chapter.blocks || []).find((b) => b.type === 'quiz');
        const ans = block.questions[qi].answer;
        const p = progress();
        p.quiz = p.quiz || {};
        const arr = p.quiz[cid] || new Array(block.questions.length).fill(null);
        arr[qi] = picked;
        p.quiz[cid] = arr;
        saveProgress(p);
        $$('.opt', qEl).forEach((o) => o.classList.remove('right', 'wrong'));
        $$('.opt', qEl).forEach((o) => {
          const oi = +o.dataset.opt;
          if (oi === ans) o.classList.add('right');
          if (oi === picked && picked !== ans) o.classList.add('wrong');
        });
        $('.explain', qEl).classList.add('show');
        const head = $('.quiz-head span', quiz);
        if (head) head.textContent = `${arr.filter((x) => x !== null).length}/${block.questions.length} 已作答`;
        // 全部答完即标记完成
        if (arr.every((x) => x !== null)) {
          markDone(cid, true);
          toast(picked === ans && arr.every((x, i) => x === block.questions[i].answer) ? '全部正确，本章已标记完成 🎉' : '已完成全部题目，本章记为完成');
        }
      });
    });
  }

  /* ---------- 侧栏 ---------- */
  function renderSidebar(activeId) {
    const groups = {};
    COURSE.chapters.forEach((c) => { (groups[c.part || '全部章节'] ||= []).push(c); });
    $('#sidebar').innerHTML = `
      <div class="side-group">
        <a class="side-link ${!activeId ? 'active' : ''}" href="/"><span class="num">⌂</span>首页与进度</a>
        <a class="side-link ${activeId === 'chapters' ? 'active' : ''}" href="/chapters"><span class="num">≡</span>全部章节</a>
      </div>
      ${Object.entries(groups).map(([g, list], gi) => `<div class="side-group"><h4>${esc(g)}</h4>
        ${list.map((c) => {
          const idx = COURSE.chapters.indexOf(c) + 1;
          const cls = [c.id === activeId ? 'active' : '', progress().done[c.id] ? 'done' : ''].join(' ');
          return `<a class="side-link ${cls}" href="/ch/${c.id}"><span class="num">${idx}</span><span>${esc(c.title)}</span><i class="dot"></i></a>`;
        }).join('')}
      </div>`).join('')}
      <div class="side-group"><h4>本站</h4>
        <a class="side-link" href="/api/health" target="_blank"><span class="num">⚡</span>边缘 API 状态</a>
        <a class="side-link" href="/content/course.json" target="_blank"><span class="num">{}</span>课程数据 JSON</a>
      </div>`;
  }

  /* ---------- 搜索（客户端全文） ---------- */
  function buildIndex() {
    return COURSE.chapters.map((c) => {
      const text = [c.title, c.summary, c.goal, ...(c.blocks || []).flatMap((b) => [b.text, b.code, ...(b.items || []), ...(b.questions || []).map((q) => q.q)])].filter(Boolean).join(' ');
      return { id: c.id, title: c.title, text: text.toLowerCase() };
    });
  }
  function bindSearch() {
    const input = $('#search');
    const panel = $('#searchPanel');
    const idx = buildIndex();
    let timer;
    const run = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { panel.hidden = true; panel.innerHTML = ''; return; }
      const hits = [];
      idx.forEach((c) => {
        const pos = c.text.indexOf(q);
        if (pos >= 0 || c.title.toLowerCase().includes(q)) {
          const snippet = pos >= 0 ? c.text.slice(Math.max(0, pos - 24), pos + 48).replace(/\s+/g, ' ') : '';
          hits.push({ id: c.id, title: c.title, snippet });
        }
      });
      panel.hidden = false;
      panel.innerHTML = hits.length
        ? hits.slice(0, 8).map((h) => `<a href="/ch/${h.id}"><b>${esc(h.title)}</b><span class="hit">…${esc(h.snippet)}…</span></a>`).join('')
        : `<div class="empty">没有找到「${esc(input.value)}」，换个关键词试试</div>`;
    };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
    input.addEventListener('focus', run);
    document.addEventListener('click', (e) => { if (!e.target.closest('.search-wrap')) panel.hidden = true; });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
      if (e.key === 'Escape') panel.hidden = true;
    });
  }

  /* ---------- 复制 & 目录 ---------- */
  function bindCopy() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const code = btn.closest('.code-block').querySelector('code').textContent;
      navigator.clipboard?.writeText(code).then(() => {
        btn.textContent = '已复制';
        setTimeout(() => (btn.textContent = '复制'), 1400);
      }).catch(() => toast('复制失败，请手动选中'));
    });
  }

  /* ---------- 路由 ---------- */
  function parseRoute() {
    const p = location.pathname;
    if (p.startsWith('/ch/')) return { view: 'chapter', id: decodeURIComponent(p.slice(4)).replace(/\/$/, '') };
    if (p === '/chapters' || p === '/chapters/') return { view: 'chapters' };
    return { view: 'home' };
  }
  let toastTimer;
  function toast(msg) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function render() {
    const r = parseRoute();
    const view = $('#view');
    $('#sidebar').classList.remove('open');
    if (r.view === 'chapter') {
      view.className = 'container';
      view.innerHTML = renderChapter(r.id);
      renderSidebar(r.id);
      const c = COURSE.chapters.find((x) => x.id === r.id);
      document.title = (c ? c.title + ' · ' : '') + META.title;
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (r.view === 'chapters') {
      view.className = 'wide';
      view.innerHTML = renderChapters();
      renderSidebar('chapters');
      document.title = '全部章节 · ' + META.title;
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      view.className = 'wide';
      view.innerHTML = renderHome();
      renderSidebar(null);
      document.title = META.title;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const rb = $('#randomBtn');
      if (rb) rb.onclick = () => { location.href = '/ch/' + COURSE.chapters[Math.floor(Math.random() * COURSE.chapters.length)].id; };
    }
    bindQuiz();
    bindDone();
  }

  function bindDone() {
    $$('[data-done]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.done;
        const now = !progress().done[id];
        markDone(id, now);
        if (now) {
          const idx = COURSE.chapters.findIndex((c) => c.id === id);
          const next = COURSE.chapters[idx + 1];
          toast(next ? `已完成，下一章：${next.title}` : '全部章节完成 🎉');
          btn.textContent = '取消完成';
          btn.classList.remove('primary');
        } else { btn.textContent = '标记完成'; btn.classList.add('primary'); }
      };
    });
  }

  function navigate(href) {
    history.pushState({}, '', href);
    render();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    navigate(href);
  });
  window.addEventListener('popstate', render);
  window.addEventListener('learn-auth-changed', () => {
    if (COURSE && parseRoute().view === 'home') render();
  });

  async function boot() {
    initTheme();
    $('#themeBtn').onclick = toggleTheme;
    $('#menuBtn').onclick = () => $('#sidebar').classList.toggle('open');
    bindCopy();
    // 内容优先从边缘 API 拉取，失败回退静态 JSON
    let data = null;
    try {
      const r = await fetch('/api/course', { headers: { accept: 'application/json' } });
      if (r.ok) { const j = await r.json(); data = j.course || j; }
    } catch {}
    if (!data) {
      const r = await fetch('/content/course.json');
      data = await r.json();
    }
    COURSE = data;
    COURSE.chapters.forEach((c) => {
      (c.blocks || []).forEach((b) => {
        // 去掉模板字符串首尾的空行，避免代码块顶部出现空白
        if (b.type === 'code' && typeof b.code === 'string') b.code = b.code.replace(/^\n+/, '').replace(/\s+$/, '');
      });
      c.codeLines = (c.blocks || []).filter((b) => b.type === 'code').reduce((a, b) => a + b.code.split('\n').length, 0);
    });
    META = { title: COURSE.title, accent: COURSE.accent || '#3776ab' };
    if (COURSE.accent) {
      document.documentElement.style.setProperty('--accent', COURSE.accent);
      document.documentElement.style.setProperty('--accent-soft', hexToRgba(COURSE.accent, 0.12));
    }
    if (COURSE.accent2) document.documentElement.style.setProperty('--accent-2', COURSE.accent2);
    $('#siteTitle').textContent = COURSE.title;
    $('#siteSub').textContent = COURSE.subtitle || '';
    render();
    bindSearch();
    // 边缘信息
    fetch('/api/health').then((r) => r.json()).then((j) => {
      const el = $('#edgeInfo');
      if (el && j) el.textContent = `Edge · ${j.colo || 'CF'} · ${j.region || 'auto'}`;
    }).catch(() => {});
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
