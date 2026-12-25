/* 学习站通用逻辑：数据由 data.js 注入 window.SITE_DATA */
(function () {
  const D = window.SITE_DATA;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const key = (k) => 'learn_' + D.key + '_' + k;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(key(k))); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) {} }
  };

  /* 主题 */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $('#themeToggle').textContent = t === 'dark' ? '☀️' : '🌙';
    store.set('theme', t);
  }
  applyTheme(store.get('theme', 'light'));
  $('#themeToggle').addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  /* 头图与进度 */
  $('#heroStats').innerHTML = D.stats.map(s => '<div class="stat"><b>' + s.n + '</b><span>' + s.label + '</span></div>').join('');
  let done = store.get('done', []);
  let quiz = store.get('quiz', {});
  function renderProgress() {
    const pct = D.courses.length ? Math.round(done.length / D.courses.length * 100) : 0;
    $('#progressText').textContent = '已学 ' + done.length + ' / ' + D.courses.length + ' 章';
    $('#progressPct').textContent = pct + '%';
    $('#progressBar').style.width = pct + '%';
  }

  /* 高亮：按词法扫描，避免标签嵌套污染 */
  function esc(s) { return s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
  function highlight(code) {
    const kw = new Set(D.keywords || []);
    const fn = new Set(D.builtins || []);
    const cp = D.commentPrefix || '#';
    let out = '', i = 0, n = code.length;
    while (i < n) {
      // 注释
      if (code.startsWith(cp, i)) {
        let j = code.indexOf('\n', i); if (j < 0) j = n;
        out += '<span class="c">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
      }
      // 字符串
      const ch = code[i];
      if (ch === '"' || ch === "'" || ch === '`') {
        let j = i + 1;
        while (j < n) {
          if (code[j] === '\\') { j += 2; continue; }
          if (code[j] === ch) { j++; break; }
          j++;
        }
        out += '<span class="s">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
      }
      // 标识符
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1; while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++;
        const w = code.slice(i, j);
        const cls = kw.has(w) ? 'k' : (fn.has(w) ? 'f' : '');
        out += cls ? '<span class="' + cls + '">' + esc(w) + '</span>' : esc(w);
        i = j; continue;
      }
      // 数字
      if (/[0-9]/.test(ch)) {
        let j = i + 1; while (j < n && /[0-9a-fA-FxX._]/.test(code[j])) j++;
        out += '<span class="n">' + esc(code.slice(i, j)) + '</span>'; i = j; continue;
      }
      out += esc(ch); i++;
    }
    return out;
  }

  /* 课程卡片 */
  let level = '全部', q = '';
  $('#filters').innerHTML = ['全部'].concat(D.levels).map((l, i) =>
    '<button class="chip' + (i === 0 ? ' on' : '') + '" data-level="' + l + '">' + l + '</button>').join('');
  $$('.chip').forEach(b => b.addEventListener('click', () => {
    level = b.dataset.level;
    $$('.chip').forEach(x => x.classList.toggle('on', x === b));
    renderCourses();
  }));
  $('#search').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); renderCourses(); });

  function renderCourses() {
    const list = D.courses.filter(c =>
      (level === '全部' || c.level === level) &&
      (!q || (c.title + c.summary + c.points.join(' ')).toLowerCase().includes(q))
    );
    $('#courseGrid').innerHTML = list.map(c => {
      const idx = D.courses.indexOf(c);
      const isDone = done.includes(c.id);
      return '<button class="card" data-id="' + c.id + '">' +
        '<span class="num">CHAPTER ' + String(idx + 1).padStart(2, '0') + '</span>' +
        '<h3>' + c.title + '</h3><p>' + c.summary + '</p>' +
        '<div class="meta"><span class="badge">' + c.level + '</span>' +
        '<span>' + (isDone ? '<span class="done-mark">✓ 已学</span>' : (quiz[c.id] ? '✓ 已测验' : '未开始')) + '</span></div></button>';
    }).join('');
    $('#empty').hidden = list.length > 0;
    $$('.card').forEach(el => el.addEventListener('click', () => openDrawer(el.dataset.id)));
  }

  /* 详情抽屉 */
  function openDrawer(id) {
    const c = D.courses.find(x => x.id === id);
    const isDone = done.includes(id);
    const qz = c.quiz;
    $('#drawerBody').innerHTML =
      '<div class="drawer-head"><div><span class="badge">' + c.level + ' · ' + c.time + '</span>' +
      '<h2>' + c.title + '</h2></div>' +
      '<button class="icon-btn" id="closeDrawer" aria-label="关闭">✕</button></div>' +
      '<p class="summary">' + c.summary + '</p>' +
      '<div class="block-title">核心知识点</div><ul class="points">' +
      c.points.map(p => '<li>' + p + '</li>').join('') + '</ul>' +
      '<div class="block-title">示例代码</div>' +
      '<div class="code-box"><div class="code-head"><span>' + D.codeLang + '</span>' +
      '<button class="copy-btn" id="copyBtn">复制代码</button></div>' +
      '<pre><code>' + highlight(c.code) + '</code></pre></div>' +
      '<div class="block-title">随堂测验</div>' +
      '<div class="quiz"><h4>' + qz.q + '</h4><div id="opts">' +
      qz.options.map((o, i) => '<button class="opt" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + o + '</button>').join('') +
      '</div><div class="explain" id="explain">' + qz.explain + '</div></div>' +
      '<div class="drawer-actions"><button class="btn primary" id="markBtn">' + (isDone ? '✓ 已标记学完（点击取消）' : '标记这一章为已学') + '</button>' +
      '<button class="btn" id="nextBtn">下一章 →</button></div>';

    $('#closeDrawer').addEventListener('click', closeDrawer);
    $('#copyBtn').addEventListener('click', () => {
      const t = $('#copyBtn');
      navigator.clipboard.writeText(c.code).then(() => { t.textContent = '已复制 ✓'; setTimeout(() => t.textContent = '复制代码', 1600); })
        .catch(() => { t.textContent = '复制失败'; });
    });
    $$('#opts .opt').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.i);
      $$('#opts .opt').forEach(x => x.classList.remove('right', 'wrong'));
      b.classList.add(i === qz.answer ? 'right' : 'wrong');
      if (i === qz.answer) $$('#opts .opt')[qz.answer].classList.add('right');
      $('#explain').classList.add('on');
      quiz[id] = true; store.set('quiz', quiz); renderCourses();
    }));
    $('#markBtn').addEventListener('click', () => {
      done = done.includes(id) ? done.filter(x => x !== id) : done.concat([id]);
      store.set('done', done); renderProgress(); renderCourses(); openDrawer(id);
    });
    $('#nextBtn').addEventListener('click', () => {
      const i = D.courses.findIndex(x => x.id === id);
      openDrawer(D.courses[(i + 1) % D.courses.length].id);
    });
    $('#drawer').classList.add('on'); $('#mask').classList.add('on');
    $('#drawer').scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    $('#drawer').classList.remove('on'); $('#mask').classList.remove('on');
    document.body.style.overflow = '';
  }
  $('#mask').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* 路线图 */
  $('#roadList').innerHTML = D.roadmap.map((r, i) =>
    '<div class="road-item"><b>STEP ' + (i + 1) + '</b><h4>' + r.title + '</h4><p>' + r.desc + '</p></div>').join('');

  renderProgress();
  renderCourses();
})();
