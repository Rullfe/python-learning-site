/* 账号登录 + TOTP 双因素绑定（原生 JS，无框架） */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const mask = $('#authMask');
  const modal = $('#authModal');
  const btn = $('#accountBtn');
  const state = { user: null, tab: 'login', step: 1, setup: null, busy: false, mode: 'kv' };

  async function post(path, data) {
    const r = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(data || {})
    });
    let j = {};
    try { j = await r.json(); } catch {}
    if (!r.ok || j.ok === false) throw new Error(j.error || ('请求失败 (' + r.status + ')'));
    return j;
  }

  function setUser(user) {
    state.user = user;
    const avatar = $('.avatar', btn);
    const uname = $('.uname', btn);
    if (user) {
      avatar.textContent = String(user.username || 'U').slice(0, 1).toUpperCase();
      uname.textContent = user.username;
      btn.classList.add('signed');
      btn.setAttribute('aria-label', '账户：' + user.username);
    } else {
      avatar.textContent = '👤';
      uname.textContent = '登录 / 注册';
      btn.classList.remove('signed');
      btn.setAttribute('aria-label', '登录或账户');
    }
    window.dispatchEvent(new CustomEvent('learn-auth-changed', { detail: { user } }));
  }

  async function refresh() {
    try {
      const r = await fetch('/api/auth/me', { credentials: 'same-origin' });
      const j = await r.json();
      state.mode = j.mode || 'kv';
      setUser(j.user || null);
    } catch { setUser(null); }
  }

  function open(html) {
    state.busy = false;
    modal.innerHTML = html;
    mask.classList.add('open');
    document.body.style.overflow = 'hidden';
    bind();
    const first = $('.auth-input, .otp-input', modal);
    if (first) first.focus();
  }
  function close() {
    mask.classList.remove('open');
    document.body.style.overflow = '';
    modal.innerHTML = '';
  }

  const head = (kicker, title, desc) => `
    <div class="auth-head">
      <button class="auth-close" data-close aria-label="关闭">✕</button>
      <div class="kicker">${esc(kicker)}</div>
      <h2>${esc(title)}</h2>
      <p>${esc(desc)}</p>
    </div>`;
  const msgBox = () => `<div class="auth-msg" id="authMsg"></div>`;
  const field = (label, id, type, ph, hint) => `
    <div class="auth-field">
      <label for="${id}">${esc(label)}</label>
      <input class="auth-input" id="${id}" type="${type}" placeholder="${esc(ph)}" autocomplete="${id === 'aPassword' ? 'current-password' : id === 'rPassword' ? 'new-password' : 'username'}" />
      ${hint ? `<div class="auth-hint">${esc(hint)}</div>` : ''}
    </div>`;
  const otp = () => `<div class="auth-field">
      <label>6 位动态验证码</label>
      <div class="otp-row">${Array.from({ length: 6 }, (_, i) => `<input class="otp-input" inputmode="numeric" autocomplete="one-time-code" maxlength="1" data-otp="${i}" aria-label="第 ${i + 1} 位" />`).join('')}</div>
      <div class="auth-hint">打开验证器 App，输入当前显示的 6 位数字；每 30 秒更新一次。</div>
    </div>`;
  const steps = (n) => `<div class="steps"><i class="on"></i><i class="${n >= 2 ? 'on' : ''}"></i><i class="${n >= 3 ? 'on' : ''}"></i></div>
    <div class="steps-label"><span>① 创建账号</span><span>② 绑定验证器</span><span>③ 完成</span></div>`;

  function loginView() {
    state.tab = 'login'; state.step = 1;
    open(head('SECURE SIGN IN', '欢迎回来', '登录需要密码 + 验证器动态码双重校验') +
      `<div class="auth-body">
        <div class="auth-tabs"><button data-tab="login" class="on">登录</button><button data-tab="register">注册新账号</button></div>
        ${msgBox()}
        ${field('用户名', 'aUser', 'text', '你的用户名')}
        ${field('密码', 'aPassword', 'password', '至少 8 位')}
        ${otp()}
        <button class="auth-btn" id="loginBtn">登录并验证 →</button>
        <div class="auth-foot">🔒 动态码由你的验证器 App 本地生成，本站不发送短信、不托管验证码。首次使用请先注册并绑定 2FA。</div>
      </div>`);
  }

  function registerView() {
    state.tab = 'register'; state.step = 1;
    open(head('CREATE ACCOUNT', '创建账号', '注册后必须绑定验证器，才能完成账号激活') +
      `<div class="auth-body">
        <div class="auth-tabs"><button data-tab="login">登录</button><button data-tab="register" class="on">注册新账号</button></div>
        ${steps(1)}${msgBox()}
        ${field('用户名', 'rUser', 'text', '3–24 位字母、数字或下划线')}
        ${field('密码', 'rPassword', 'password', '至少 8 位', '需同时包含字母与数字；密码经 PBKDF2 加盐哈希后保存。')}
        <button class="auth-btn" id="registerBtn">下一步：绑定 2FA →</button>
        <div class="auth-foot">🛡 本站强制双因素验证：账号创建后进入绑定流程，验证一次动态码即激活。</div>
      </div>`);
  }

  async function setupView() {
    state.step = 2;
    try {
      // 等待浏览器落盘 HttpOnly 绑定 Cookie，必要时重试一次
      await new Promise((r) => setTimeout(r, 120));
      let j;
      try { j = await post('/api/auth/2fa/setup', {}); }
      catch { await new Promise((r) => setTimeout(r, 350)); j = await post('/api/auth/2fa/setup', {}); }
      state.setup = j;
      const grouped = (j.secret || '').replace(/(.{4})/g, '$1 ').trim();
      open(head('STEP 2 · BIND AUTHENTICATOR', '绑定验证器', '用验证器 App 扫码，或手动输入下方密钥') +
        `<div class="auth-body">
          ${steps(2)}${msgBox()}
          <div class="qr-box"><canvas id="qrCanvas" width="176" height="176" aria-label="2FA 二维码"></canvas></div>
          <div class="secret-box"><div class="cap">手动输入密钥（Base32）</div><code>${esc(grouped)}</code></div>
          <div class="auth-inline">
            <button class="btn" id="copySecret">复制密钥</button>
            <button class="btn" id="copyUri">复制 otpauth 链接</button>
          </div>
          ${otp()}
          <button class="auth-btn" id="verifyBtn">验证动态码并激活账号 →</button>
          <div class="auth-foot">支持 Google Authenticator、Microsoft Authenticator、1Password、Authy 等兼容 TOTP 的应用。密钥仅在本次绑定中展示，请妥善保存。</div>
        </div>`);
      try {
        await window.QRCode.toCanvas($('#qrCanvas'), j.uri, {
          width: 176, margin: 1, errorCorrectionLevel: 'M',
          color: { dark: '#101722ff', light: '#ffffffff' }
        });
      } catch {}
    } catch (e) { registerView(); showError(e.message); }
  }

  function doneView(username) {
    state.step = 3;
    open(head('ALL SET', '绑定成功', '双因素验证已启用，账号可以使用了') +
      `<div class="auth-body">
        ${steps(3)}
        <div class="auth-done">
          <div class="badge-ok">✓</div>
          <h3>欢迎，${esc(username)}！</h3>
          <p>以后登录需要同时输入密码与验证器动态码。<br />学习进度仍保存在本机浏览器。</p>
          <button class="auth-btn" data-close>开始学习 →</button>
        </div>
      </div>`);
  }

  function accountView() {
    if (!state.user) return loginView();
    open(head('ACCOUNT', '我的账号', '当前登录状态与双因素保护') +
      `<div class="auth-body">
        <div class="user-menu">
          <div class="row"><span class="avatar" style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--gradient);color:#fff;font-weight:800">${esc(String(state.user.username).slice(0, 1).toUpperCase())}</span>
            <div><b>${esc(state.user.username)}</b><div class="meta">🛡 已启用 TOTP 双因素验证</div></div></div>
        </div>
        <div class="auth-foot">账号凭据保存在 Cloudflare 边缘存储，登录会话为 HttpOnly 签名 Cookie，7 天有效。</div>
        <button class="auth-btn ghost" id="logoutBtn" style="margin-top:18px">退出登录</button>
      </div>`);
  }

  function showError(text) {
    const el = $('#authMsg');
    if (!el) return;
    el.className = 'auth-msg on err';
    el.textContent = text;
  }
  function showOk(text) {
    const el = $('#authMsg');
    if (!el) return;
    el.className = 'auth-msg on ok';
    el.textContent = text;
  }
  function busy(on, label) {
    state.busy = on;
    $$('.auth-btn', modal).forEach((b) => { b.disabled = on; });
    if (label) {
      const b = $('.auth-btn:not(.ghost)', modal);
      if (b && on) b.dataset.label = b.textContent, b.textContent = label;
      if (b && !on && b.dataset.label) b.textContent = b.dataset.label;
    }
  }
  function otpValue() { return $$('.otp-input', modal).map((i) => i.value).join(''); }
  function bindOtp() {
    $$('.otp-input', modal).forEach((input, i, all) => {
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '').slice(-1);
        if (input.value && all[i + 1]) all[i + 1].focus();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !input.value && all[i - 1]) all[i - 1].focus();
        if (e.key === 'ArrowLeft' && all[i - 1]) all[i - 1].focus();
        if (e.key === 'ArrowRight' && all[i + 1]) all[i + 1].focus();
        if (e.key === 'Enter') $('.auth-btn:not(.ghost)', modal)?.click();
      });
      input.addEventListener('paste', (e) => {
        const s = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
        if (!s) return;
        e.preventDefault();
        s.split('').forEach((ch, k) => { if (all[k]) all[k].value = ch; });
        (all[Math.min(s.length, 5)] || all[5]).focus();
      });
    });
  }

  function bind() {
    $$('[data-close]', modal).forEach((b) => b.addEventListener('click', close));
    $$('[data-tab]', modal).forEach((b) => b.addEventListener('click', () => {
      b.dataset.tab === 'login' ? loginView() : registerView();
    }));
    bindOtp();

    const reg = $('#registerBtn');
    if (reg) reg.onclick = async () => {
      if (state.busy) return;
      const username = $('#rUser').value.trim(), password = $('#rPassword').value;
      if (!username || !password) return showError('请填写用户名和密码');
      busy(true, '正在创建账号…');
      try {
        await post('/api/auth/register', { username, password });
        await setupView();
      } catch (e) { busy(false); showError(e.message); }
    };

    const ver = $('#verifyBtn');
    if (ver) ver.onclick = async () => {
      if (state.busy) return;
      const code = otpValue();
      if (code.length !== 6) return showError('请输入完整的 6 位动态码');
      busy(true, '正在校验动态码…');
      try {
        const j = await post('/api/auth/2fa/verify', { code });
        setUser(j.user);
        doneView(j.user.username);
      } catch (e) {
        busy(false); showError(e.message);
        $$('.otp-input', modal).forEach((i) => (i.value = ''));
        $('.otp-input', modal)?.focus();
      }
    };

    const login = $('#loginBtn');
    if (login) login.onclick = async () => {
      if (state.busy) return;
      const username = $('#aUser').value.trim(), password = $('#aPassword').value, code = otpValue();
      if (!username || !password) return showError('请填写用户名和密码');
      if (code.length !== 6) return showError('请输入验证器上的 6 位动态码');
      busy(true, '正在验证身份…');
      try {
        const j = await post('/api/auth/login', { username, password, code });
        setUser(j.user);
        showOk('登录成功，正在进入…');
        setTimeout(close, 650);
      } catch (e) {
        busy(false); showError(e.message);
        $$('.otp-input', modal).forEach((i) => (i.value = ''));
        $('.otp-input', modal)?.focus();
      }
    };

    const logout = $('#logoutBtn');
    if (logout) logout.onclick = async () => {
      try { await post('/api/auth/logout', {}); } catch {}
      setUser(null);
      close();
    };

    const cs = $('#copySecret');
    if (cs) cs.onclick = () => copy(state.setup?.secret, cs, '密钥已复制');
    const cu = $('#copyUri');
    if (cu) cu.onclick = () => copy(state.setup?.uri, cu, '链接已复制');
  }

  function copy(text, el, okText) {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      const old = el.textContent;
      el.textContent = okText;
      setTimeout(() => (el.textContent = old), 1500);
    }).catch(() => showError('复制失败，请手动选中密钥'));
  }

  btn.addEventListener('click', () => state.user ? accountView() : loginView());
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mask.classList.contains('open')) close(); });

  window.LearnAuth = { refresh, openLogin: loginView, get currentUser() { return state.user; }, get mode() { return state.mode; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
})();
