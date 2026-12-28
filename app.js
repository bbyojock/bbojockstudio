/* ==========================================================================
   bbojockstudio — app.js
   라우터 · 프로젝트 카드/상세 · 체험하기 포털 · 로컬 계정 인증
   ========================================================================== */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────────────────
     인증 설정
     AUTH_ENDPOINT가 null이면 이 브라우저(localStorage)에만 저장되는 로컬 계정으로 동작합니다.
     실제 인증 서버(Cloudflare Workers + D1, Firebase Auth 등)로 옮길 때는 엔드포인트 주소를 넣고
     서버에서 아래 계약대로 응답하면 됩니다.
       POST {AUTH_ENDPOINT}/signup  body {email, password, name} → 200 {user:{email, name}}
       POST {AUTH_ENDPOINT}/login   body {email, password}       → 200 {user:{email, name}}
       POST {AUTH_ENDPOINT}/logout                               → 200 {}
       GET  {AUTH_ENDPOINT}/me      (세션 쿠키)                    → 200 {user:{email, name}}
     ───────────────────────────────────────────────────────────────────── */
  var AUTH_ENDPOINT = null;

  var STORE_USERS = 'bbojockstudio.users.v1';
  var STORE_SESSION = 'bbojockstudio.session.v1';
  var HASH_ITERATIONS = 120000;

  var CATEGORY = {
    game: { label: '게임', en: 'GAMES' },
    film: { label: '영화·영상', en: 'FILMS & SERIES' },
    app: { label: '앱·서비스', en: 'APPS & SERVICES' }
  };
  var STATUS_TEXT = {
    'LIVE': '바로 실행',
    'COMING SOON': '출시 예정',
    'BETA': '베타',
    'ARCHIVE': '완결·보관',
    'TRAILER': '트레일러'
  };
  var ROUTE_META = {
    home: {
      title: 'bbojockstudio — 게임·영화·영상·웹 서비스 제작 스튜디오',
      desc: 'bbojockstudio는 게임, 영화·영상, 웹 서비스를 직접 기획·제작·출시하는 독립 제작 스튜디오입니다. ELDORIA, GOAT RAMPAGE, RIDGELINE, tact, 단금(鍛金), EDURIX, SCHUB 등 직접 만든 프로젝트를 소개합니다.'
    },
    about: {
      title: '소개 | bbojockstudio',
      desc: 'bbojockstudio는 게임, 영화·영상, 웹 서비스를 직접 기획·제작·출시하는 독립 제작 스튜디오입니다. 분야별 역량과 작업 원칙을 소개합니다.'
    },
    games: {
      title: '게임 | bbojockstudio',
      desc: 'bbojockstudio의 게임 — ELDORIA, GOAT RAMPAGE, RIDGELINE, tact, WildRPG, 진즈키우기. 브라우저에서 바로 실행되는 게임을 만듭니다.'
    },
    films: {
      title: '영화·영상 | bbojockstudio',
      desc: 'bbojockstudio의 영화·영상 — 6부작 AI 사극 단금(鍛金), 여행 다큐 걸어서 오사카 속으로, 공포 단편 남산.'
    },
    apps: {
      title: '앱·서비스 | bbojockstudio',
      desc: 'bbojockstudio의 앱·서비스 — 교사용 학급 관리 EDURIX, 학생회 AI 워크스페이스 SCHUB, 비행 경로 기록 Flight Log.'
    },
    experience: {
      title: '체험하기 | bbojockstudio',
      desc: 'bbojockstudio의 모든 프로젝트를 한곳에서 실행하고 확인하는 체험 포털.'
    },
    'login-gate': {
      title: '체험하기 | bbojockstudio',
      desc: '로그인 후 체험하기에서 bbojockstudio의 라이브 프로젝트를 바로 실행할 수 있습니다.'
    }
  };

  var PROJECTS = Array.isArray(window.BBOJOCK_PROJECTS) ? window.BBOJOCK_PROJECTS.slice() : [];

  /* ── 작은 도우미 ─────────────────────────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(url) {
    return (typeof url === 'string' && /^https:\/\//i.test(url)) ? url : null;
  }
  function statusClass(status) {
    return 'status-' + String(status || '').toLowerCase().replace(/\s+/g, '-');
  }
  function badgeHTML(status) {
    return '<span class="status-badge ' + statusClass(status) + '"><i></i>' + esc(status) + '</span>';
  }
  function getProject(id) {
    for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].id === id) return PROJECTS[i];
    return null;
  }

  /* ── 상태 ─────────────────────────────────────────────────────────── */
  var auth = { user: null };
  var portalFilter = 'all';
  var portalQuery = '';
  var currentRoute = 'home';
  var lastFocus = null;
  var authMode = 'login';
  var toastTimer = null;

  var els = {};

  /* ══════════════════════════════════════════════════════════════════
     인증 — 브라우저 로컬 계정 (PBKDF2-SHA-256 salted hash)
     ══════════════════════════════════════════════════════════════════ */
  function readUsers() {
    try { return JSON.parse(localStorage.getItem(STORE_USERS) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function writeUsers(users) {
    localStorage.setItem(STORE_USERS, JSON.stringify(users));
  }
  function readSession() {
    try { return JSON.parse(localStorage.getItem(STORE_SESSION) || 'null'); }
    catch (e) { return null; }
  }
  function writeSession(session) {
    try {
      if (session) localStorage.setItem(STORE_SESSION, JSON.stringify(session));
      else localStorage.removeItem(STORE_SESSION);
    } catch (e) { /* 저장 공간을 쓸 수 없으면 세션만 유지 */ }
  }
  function hasSubtleCrypto() {
    return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
  }
  function bytesToHex(buffer) {
    var bytes = new Uint8Array(buffer);
    var out = '';
    for (var i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
    return out;
  }
  function randomSaltHex() {
    var salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    return bytesToHex(salt);
  }
  async function hashPassword(password, saltHex) {
    if (!hasSubtleCrypto()) {
      throw new Error('이 브라우저에서는 보안 해시(Web Crypto)를 사용할 수 없습니다. HTTPS 또는 localhost에서 열어 주세요.');
    }
    var enc = new TextEncoder();
    var salt = new Uint8Array(saltHex.match(/.{2}/g).map(function (h) { return parseInt(h, 16); }));
    var key = await window.crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    var bits = await window.crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: salt, iterations: HASH_ITERATIONS, hash: 'SHA-256' },
      key,
      256
    );
    return 'pbkdf2-sha256$' + HASH_ITERATIONS + '$' + bytesToHex(bits);
  }
  async function apiAuth(path, body) {
    var res = await fetch(AUTH_ENDPOINT + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    var data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) throw new Error((data && data.message) || '인증 서버 요청에 실패했습니다.');
    return data || {};
  }
  async function signUp(email, password, name) {
    if (AUTH_ENDPOINT) {
      var out = await apiAuth('/signup', { email: email, password: password, name: name });
      return out.user || { email: email, name: name || email.split('@')[0] };
    }
    var users = readUsers();
    if (users[email]) throw new Error('이미 가입된 이메일입니다. 로그인 탭에서 로그인해 주세요.');
    var salt = randomSaltHex();
    var hash = await hashPassword(password, salt);
    users[email] = {
      email: email,
      name: name || email.split('@')[0],
      salt: salt,
      hash: hash,
      createdAt: new Date().toISOString()
    };
    writeUsers(users);
    return users[email];
  }
  async function signIn(email, password) {
    if (AUTH_ENDPOINT) {
      var out = await apiAuth('/login', { email: email, password: password });
      return out.user || { email: email };
    }
    var users = readUsers();
    var user = users[email];
    if (!user) throw new Error('가입된 계정을 찾을 수 없습니다. 회원가입을 먼저 해 주세요.');
    var hash = await hashPassword(password, user.salt);
    if (hash !== user.hash) throw new Error('비밀번호가 일치하지 않습니다.');
    return user;
  }
  async function signOut() {
    if (AUTH_ENDPOINT) { try { await apiAuth('/logout', {}); } catch (e) { /* 무시 */ } }
    writeSession(null);
    auth.user = null;
  }

  /* ── 로그인 상태를 화면 전체에 반영 ──────────────────────────────── */
  function displayName(user) {
    if (!user) return '';
    return user.name || (user.email ? user.email.split('@')[0] : '회원');
  }
  function updateAuthUI() {
    var loggedIn = !!auth.user;

    if (els.navExperience) els.navExperience.hidden = !loggedIn;

    if (els.headerActions) {
      if (loggedIn) {
        els.headerActions.innerHTML =
          '<span class="account-badge" title="' + esc(auth.user.email || '') + '">' +
            '<span class="dot"></span><span class="name">' + esc(displayName(auth.user)) + '</span>' +
          '</span>' +
          '<button class="btn btn-sm btn-outline" type="button" data-action="logout">로그아웃</button>';
      } else {
        els.headerActions.innerHTML =
          '<button class="btn btn-sm btn-outline" type="button" data-action="open-login">로그인</button>';
      }
    }

    if (els.heroNote) {
      els.heroNote.innerHTML = loggedIn
        ? '<strong>체험하기</strong>가 상단 메뉴에 열려 있습니다. 라이브 프로젝트를 바로 실행해 보세요.'
        : '로그인하면 상단 메뉴에 <strong>체험하기</strong>가 열립니다.';
    }

    if (els.ctaActions) {
      els.ctaActions.innerHTML = loggedIn
        ? '<a class="btn btn-light" href="#/experience">체험하기 열기</a>'
        : '<button class="btn btn-light" type="button" data-action="open-login">로그인</button>' +
          '<button class="btn btn-ghost-light" type="button" data-action="open-signup">회원가입</button>';
    }

    if (els.portalAccountName) els.portalAccountName.textContent = loggedIn ? displayName(auth.user) : '-';
    if (els.portalAccountEmail) els.portalAccountEmail.textContent = loggedIn ? (auth.user.email || '') : '-';

    $$('[data-gate-notice]').forEach(function (box) {
      var btn = $('button[data-action="gate-experience"]', box);
      var sub = $('.gate-notice-sub', box);
      if (btn) btn.textContent = loggedIn ? '체험하기로 이동' : '체험하기 열기';
      if (sub) sub.textContent = loggedIn
        ? '상단 메뉴의 체험하기에서 바로 실행할 수 있습니다.'
        : '로그인하면 상단 메뉴에 체험하기가 열립니다.';
    });
  }

  /* ══════════════════════════════════════════════════════════════════
     카드 / 상세 렌더링
     ══════════════════════════════════════════════════════════════════ */
  function plateHTML(p) {
    var cat = CATEGORY[p.category] || { label: '', en: '' };
    return '<span class="work-plate">' +
      '<span class="work-plate-top"><span>' + esc(cat.en) + '</span><span>' + esc(p.status) + '</span></span>' +
      '<span class="work-plate-title">' + esc(p.title) + '</span>' +
      '<span class="work-plate-sub">' + esc(p.subtitle || '') + '</span>' +
      '</span>';
  }
  function mediaHTML(p) {
    if (p.image) {
      return '<img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.title) + '" width="960" height="540" loading="lazy" decoding="async">';
    }
    return plateHTML(p);
  }

  /* context: 'public' — 공개 페이지 카드 (상세 모달만)
      context: 'portal' — 체험하기 포털 카드 (라이브 프로젝트는 외부 링크) */
  function cardHTML(p, context) {
    var url = safeUrl(p.url);
    var cat = CATEGORY[p.category] || { label: p.category, en: '' };
    var isPortal = context === 'portal';

    var mediaTag;
    if (isPortal && url) {
      mediaTag = '<a class="work-card-media" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(p.title) + ' 새 탭에서 열기">' + mediaHTML(p) + '</a>';
    } else {
      mediaTag = '<button class="work-card-media" type="button" data-detail="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' 상세 보기">' + mediaHTML(p) + '</button>';
    }

    var actions;
    if (isPortal) {
      if (url) {
        actions =
          '<a class="work-card-link is-live" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">바로 체험하기 <span aria-hidden="true">↗</span></a>' +
          '<button class="work-card-link" type="button" data-detail="' + esc(p.id) + '">상세</button>';
      } else {
        actions =
          '<button class="work-card-link" type="button" data-detail="' + esc(p.id) + '">상세 보기 <span aria-hidden="true">→</span></button>' +
          '<span class="work-card-note">' + esc(STATUS_TEXT[p.status] || p.status) + '</span>';
      }
    } else {
      actions =
        '<button class="work-card-link" type="button" data-detail="' + esc(p.id) + '">상세 보기 <span aria-hidden="true">→</span></button>' +
        '<span class="work-card-note">' + (url ? 'LIVE · 로그인 후 실행' : esc(STATUS_TEXT[p.status] || p.status)) + '</span>';
    }

    var tags = (p.tags || []).slice(0, 4).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');

    return '<article class="work-card" data-project="' + esc(p.id) + '">' +
      mediaTag +
      '<div class="work-card-body">' +
        '<div class="work-meta-row"><span class="work-cat">' + esc(cat.label) + '</span>' + badgeHTML(p.status) + '</div>' +
        '<h3 class="work-card-title">' + esc(p.title) + '</h3>' +
        '<p class="work-card-sub">' + esc(p.subtitle || '') + '</p>' +
        '<p class="work-card-summary">' + esc(p.summary || '') + '</p>' +
        (tags ? '<ul class="work-tags">' + tags + '</ul>' : '') +
        '<div class="work-card-actions">' + actions + '</div>' +
      '</div>' +
    '</article>';
  }

  function renderHomeFeatured() {
    if (!els.homeFeatured) return;
    var featured = PROJECTS.filter(function (p) { return p.featured; }).slice(0, 6);
    els.homeFeatured.innerHTML = featured.map(function (p) { return cardHTML(p, 'public'); }).join('');
  }
  function renderCategoryGrids() {
    ['game', 'film', 'app'].forEach(function (cat) {
      var grid = document.getElementById('grid-' + cat + 's');
      if (!grid) return;
      grid.innerHTML = PROJECTS.filter(function (p) { return p.category === cat; })
        .map(function (p) { return cardHTML(p, 'public'); }).join('');
    });
  }
  function setTabCounts() {
    var counts = { all: PROJECTS.length, game: 0, film: 0, app: 0 };
    PROJECTS.forEach(function (p) { if (counts[p.category] != null) counts[p.category]++; });
    $$('[data-count]').forEach(function (el) {
      var key = el.getAttribute('data-count');
      el.textContent = String(counts[key] != null ? counts[key] : 0);
    });
  }
  function renderPortal() {
    if (!els.experienceGrid) return;
    var q = portalQuery.trim().toLowerCase();
    var list = PROJECTS.filter(function (p) {
      if (portalFilter !== 'all' && p.category !== portalFilter) return false;
      if (!q) return true;
      var haystack = [p.title, p.subtitle, p.summary, (p.tags || []).join(' '), (CATEGORY[p.category] || {}).label || ''].join(' ').toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    els.experienceGrid.innerHTML = list.map(function (p) { return cardHTML(p, 'portal'); }).join('');
    if (els.experienceEmpty) els.experienceEmpty.hidden = list.length !== 0;
    if (els.experienceGrid) els.experienceGrid.hidden = list.length === 0;
    if (els.portalResultCount) els.portalResultCount.textContent = list.length + '개 프로젝트';

    $$('[data-filter-cat]').forEach(function (tab) {
      var active = tab.getAttribute('data-filter-cat') === portalFilter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  /* ── 상세 모달 ───────────────────────────────────────────────────── */
  function detailHTML(p) {
    var url = safeUrl(p.url);
    var cat = CATEGORY[p.category] || { label: p.category, en: '' };
    var loggedIn = !!auth.user;

    var cover = p.image
      ? '<div class="detail-cover"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.title) + '" width="960" height="540"></div>'
      : '<div class="detail-cover">' + plateHTML(p) + '</div>';

    var list = (p.details || []).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('');
    var tags = (p.tags || []).map(function (t) { return '#' + esc(t); }).join('  ');

    var actions;
    if (url) {
      actions = loggedIn
        ? '<a class="btn btn-dark btn-sm" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">바로 체험하기 <span aria-hidden="true">↗</span></a>' +
          '<span class="detail-locked-note">새 탭에서 열립니다.</span>'
        : '<button class="btn btn-dark btn-sm" type="button" data-action="gate-experience">로그인하고 체험하기</button>' +
          '<span class="detail-locked-note">로그인하면 체험하기에서 새 탭으로 바로 열립니다.</span>';
    } else {
      actions = '<span class="detail-locked-note">' +
        (p.status === 'COMING SOON' ? '공개 전 작품입니다. 출시되면 체험하기에서 바로 열 수 있습니다.'
          : p.status === 'BETA' ? '비공개 베타 단계입니다. 공개 데모가 준비되면 체험하기에서 열 수 있습니다.'
          : '완결·보관된 작품입니다. 공개 주소가 준비되면 체험하기에서 바로 열 수 있습니다.') +
        '</span>';
    }

    return cover +
      '<div class="detail-body">' +
        '<div class="detail-meta"><span>' + esc(cat.label) + ' · ' + esc(cat.en) + '</span>' + badgeHTML(p.status) + '</div>' +
        '<h2 id="detailTitle">' + esc(p.title) + '</h2>' +
        '<p class="detail-sub">' + esc(p.subtitle || '') + '</p>' +
        '<p class="detail-summary">' + esc(p.summary || '') + '</p>' +
        (list ? '<ul class="detail-list">' + list + '</ul>' : '') +
        '<div class="detail-facts">' +
          (p.meta ? '<span>정보 <strong>' + esc(p.meta) + '</strong></span>' : '') +
          '<span>상태 <strong>' + esc(STATUS_TEXT[p.status] || p.status) + '</strong></span>' +
          (tags ? '<span>태그 <strong>' + tags + '</strong></span>' : '') +
        '</div>' +
        '<div class="detail-actions">' + actions + '</div>' +
      '</div>';
  }
  function openDetail(id) {
    var p = getProject(id);
    if (!p || !els.detailBody || !els.detailModal) return;
    els.detailBody.innerHTML = detailHTML(p);
    openModal(els.detailModal);
  }
  function closeDetail() {
    if (els.detailModal) closeModal(els.detailModal);
  }

  /* ── 모달 공통 ───────────────────────────────────────────────────── */
  function anyModalOpen() {
    return (els.authModal && !els.authModal.hidden) || (els.detailModal && !els.detailModal.hidden);
  }
  function syncBodyScrollLock() {
    document.body.style.overflow = anyModalOpen() ? 'hidden' : '';
  }
  function openModal(modal) {
    if (!anyModalOpen()) lastFocus = document.activeElement;
    modal.hidden = false;
    syncBodyScrollLock();
    var focusable = modal.querySelector('input:not([hidden]), button:not([hidden]), a[href], [tabindex]:not([tabindex="-1"])');
    var target = modal.querySelector('.modal-close') || focusable;
    if (target) target.focus({ preventScroll: true });
  }
  function closeModal(modal) {
    modal.hidden = true;
    syncBodyScrollLock();
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* 무시 */ }
    }
    lastFocus = null;
  }
  function trapFocus(e) {
    if (e.key !== 'Tab') return;
    var modal = !els.authModal.hidden ? els.authModal : (!els.detailModal.hidden ? els.detailModal : null);
    if (!modal) return;
    var focusables = $$('a[href], button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])', modal)
      .filter(function (el) { return el.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ── 인증 모달 ───────────────────────────────────────────────────── */
  function setAuthError(message) {
    if (!els.authError) return;
    if (message) { els.authError.textContent = message; els.authError.hidden = false; }
    else { els.authError.textContent = ''; els.authError.hidden = true; }
  }
  function switchAuthTab(mode) {
    authMode = mode === 'signup' ? 'signup' : 'login';
    var isSignup = authMode === 'signup';

    $$('.auth-tab', els.authModal).forEach(function (tab) {
      var active = tab.getAttribute('data-auth-tab') === authMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (els.fieldName) els.fieldName.hidden = !isSignup;
    if (els.passwordHint) els.passwordHint.hidden = !isSignup;
    if (els.authTitle) els.authTitle.textContent = isSignup ? '회원가입' : '로그인';
    if (els.authLead) {
      els.authLead.innerHTML = isSignup
        ? '계정을 만들면 상단 메뉴에 <strong>체험하기</strong>가 열립니다.'
        : '로그인하면 상단 메뉴에 <strong>체험하기</strong>가 열립니다.';
    }
    if (els.authSubmit) els.authSubmit.textContent = isSignup ? '회원가입' : '로그인';
    if (els.authPassword) {
      els.authPassword.setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
      els.authPassword.placeholder = isSignup ? '8자 이상, 영문 + 숫자' : '비밀번호';
      els.authPassword.classList.remove('is-invalid');
    }
    if (els.authEmail) els.authEmail.classList.remove('is-invalid');
    setAuthError('');
  }
  function openAuthModal(mode) {
    if (!els.authModal) return;
    switchAuthTab(mode || 'login');
    openModal(els.authModal);
    if (els.authEmail) els.authEmail.focus({ preventScroll: true });
  }
  function closeAuthModal() {
    if (els.authModal) closeModal(els.authModal);
  }
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }
  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError('');
    if (!els.authForm) return;

    var email = (els.authEmail.value || '').trim().toLowerCase();
    var password = els.authPassword.value || '';
    var name = els.authName ? (els.authName.value || '').trim() : '';
    var isSignup = authMode === 'signup';

    els.authEmail.classList.remove('is-invalid');
    els.authPassword.classList.remove('is-invalid');

    if (!validateEmail(email)) {
      els.authEmail.classList.add('is-invalid');
      setAuthError('올바른 이메일 주소를 입력해 주세요.');
      els.authEmail.focus();
      return;
    }
    if (password.length < 8) {
      els.authPassword.classList.add('is-invalid');
      setAuthError('비밀번호는 8자 이상이어야 합니다.');
      els.authPassword.focus();
      return;
    }
    if (isSignup && !/[A-Za-z]/.test(password)) {
      els.authPassword.classList.add('is-invalid');
      setAuthError('비밀번호에 영문을 1자 이상 포함해 주세요.');
      els.authPassword.focus();
      return;
    }
    if (isSignup && !/[0-9]/.test(password)) {
      els.authPassword.classList.add('is-invalid');
      setAuthError('비밀번호에 숫자를 1자 이상 포함해 주세요.');
      els.authPassword.focus();
      return;
    }

    var originalLabel = els.authSubmit.textContent;
    els.authSubmit.disabled = true;
    els.authSubmit.textContent = '처리 중…';

    try {
      var user = isSignup ? await signUp(email, password, name) : await signIn(email, password);
      auth.user = { email: user.email || email, name: user.name || name || email.split('@')[0] };
      if (!AUTH_ENDPOINT) writeSession({ email: auth.user.email, at: Date.now() });

      els.authForm.reset();
      closeAuthModal();
      updateAuthUI();
      renderHomeFeatured();
      renderCategoryGrids();
      showToast(displayName(auth.user) + '님, 환영합니다. 체험하기가 열렸습니다.');
      if (location.hash !== '#/experience') location.hash = '#/experience';
      else handleRoute();
    } catch (err) {
      setAuthError(err && err.message ? err.message : '요청을 처리하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      els.authSubmit.disabled = false;
      els.authSubmit.textContent = originalLabel;
    }
  }
  async function handleLogout() {
    await signOut();
    updateAuthUI();
    renderHomeFeatured();
    renderCategoryGrids();
    closeDetail();
    showToast('로그아웃되었습니다.');
    if (currentRoute === 'experience') {
      location.hash = '#/';
    } else {
      handleRoute();
    }
  }

  /* ── 토스트 ──────────────────────────────────────────────────────── */
  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.hidden = true; }, 3400);
  }

  /* ══════════════════════════════════════════════════════════════════
     라우터
     ══════════════════════════════════════════════════════════════════ */
  var HASH_TO_ROUTE = {
    '': 'home', 'home': 'home',
    'about': 'about',
    'games': 'games',
    'films': 'films',
    'apps': 'apps',
    'experience': 'experience'
  };
  var NAV_KEY_BY_ROUTE = { home: 'home', about: 'about', games: 'games', films: 'films', apps: 'apps', experience: 'experience' };
  var VIEW_BY_ROUTE = {
    home: 'view-home', about: 'view-about', games: 'view-games', films: 'view-films',
    apps: 'view-apps', experience: 'view-experience', 'login-gate': 'view-login-gate'
  };

  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '').replace(/\/+$/, '').split('?')[0];
    return HASH_TO_ROUTE[raw] || null;
  }
  function handleRoute() {
    var route = parseHash();
    if (!route) {
      if (location.hash && location.hash !== '#/' && location.hash !== '#') {
        history.replaceState(null, '', '#/');
      }
      route = 'home';
    }
    var resolved = route;
    if (route === 'experience' && !auth.user) resolved = 'login-gate';
    currentRoute = route;

    // 뷰 전환
    Object.keys(VIEW_BY_ROUTE).forEach(function (key) {
      var el = document.getElementById(VIEW_BY_ROUTE[key]);
      if (el) el.hidden = key !== resolved;
    });

    // 내비게이션 활성 표시
    var navKey = NAV_KEY_BY_ROUTE[route] || '';
    $$('.primary-nav a[data-nav]').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-nav') === navKey);
    });

    // 모바일 메뉴 닫기
    if (els.primaryNav) els.primaryNav.classList.remove('is-open');
    if (els.navToggle) els.navToggle.setAttribute('aria-expanded', 'false');

    // SEO 메타
    var meta = ROUTE_META[resolved] || ROUTE_META.home;
    document.title = meta.title;
    var descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.desc);

    if (resolved === 'experience') {
      if (els.portalAccountName) els.portalAccountName.textContent = displayName(auth.user);
      if (els.portalAccountEmail) els.portalAccountEmail.textContent = auth.user.email || '';
      renderPortal();
    }

    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }

  /* ── 클릭 위임 ───────────────────────────────────────────────────── */
  function handleDocumentClick(e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    var detailBtn = target.closest('[data-detail]');
    if (detailBtn) {
      e.preventDefault();
      openDetail(detailBtn.getAttribute('data-detail'));
      return;
    }

    var filterBtn = target.closest('[data-filter-cat]');
    if (filterBtn) {
      portalFilter = filterBtn.getAttribute('data-filter-cat') || 'all';
      renderPortal();
      return;
    }

    var authTab = target.closest('[data-auth-tab]');
    if (authTab) {
      switchAuthTab(authTab.getAttribute('data-auth-tab'));
      return;
    }

    var actionEl = target.closest('[data-action]');
    if (actionEl) {
      var action = actionEl.getAttribute('data-action');
      if (action === 'open-login') { e.preventDefault(); openAuthModal('login'); }
      else if (action === 'open-signup') { e.preventDefault(); openAuthModal('signup'); }
      else if (action === 'close-auth') { closeAuthModal(); }
      else if (action === 'close-detail') { closeDetail(); }
      else if (action === 'logout') { e.preventDefault(); handleLogout(); }
      else if (action === 'gate-experience') {
        e.preventDefault();
        var fromDetail = !!(els.detailModal && !els.detailModal.hidden);
        if (auth.user) {
          if (fromDetail) closeDetail();
          if (location.hash !== '#/experience') location.hash = '#/experience';
          else handleRoute();
        } else {
          if (fromDetail) closeDetail();
          openAuthModal('login');
        }
      }
      return;
    }

    // 모바일 메뉴 안의 링크를 누르면 메뉴를 닫는다
    if (target.closest('.primary-nav a') && els.primaryNav) {
      els.primaryNav.classList.remove('is-open');
      if (els.navToggle) els.navToggle.setAttribute('aria-expanded', 'false');
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      if (els.detailModal && !els.detailModal.hidden) { closeDetail(); return; }
      if (els.authModal && !els.authModal.hidden) { closeAuthModal(); return; }
      if (els.primaryNav && els.primaryNav.classList.contains('is-open')) {
        els.primaryNav.classList.remove('is-open');
        if (els.navToggle) els.navToggle.setAttribute('aria-expanded', 'false');
      }
    }
    trapFocus(e);
  }

  /* ══════════════════════════════════════════════════════════════════
     초기화
     ══════════════════════════════════════════════════════════════════ */
  async function init() {
    els = {
      navExperience: document.getElementById('navExperience'),
      headerActions: document.getElementById('headerActions'),
      primaryNav: document.getElementById('primaryNav'),
      navToggle: document.getElementById('navToggle'),
      heroNote: document.getElementById('heroNote'),
      ctaActions: document.getElementById('ctaActions'),
      homeFeatured: document.getElementById('homeFeatured'),
      experienceGrid: document.getElementById('experienceGrid'),
      experienceEmpty: document.getElementById('experienceEmpty'),
      portalTabs: document.getElementById('portalTabs'),
      portalSearch: document.getElementById('portalSearch'),
      portalResultCount: document.getElementById('portalResultCount'),
      portalAccountName: document.getElementById('portalAccountName'),
      portalAccountEmail: document.getElementById('portalAccountEmail'),
      authModal: document.getElementById('authModal'),
      authForm: document.getElementById('authForm'),
      authTitle: document.getElementById('authTitle'),
      authLead: document.getElementById('authLead'),
      authSubmit: document.getElementById('authSubmit'),
      authError: document.getElementById('authError'),
      authName: document.getElementById('authName'),
      authEmail: document.getElementById('authEmail'),
      authPassword: document.getElementById('authPassword'),
      passwordHint: document.getElementById('passwordHint'),
      fieldName: document.getElementById('fieldName'),
      detailModal: document.getElementById('detailModal'),
      detailBody: document.getElementById('detailBody'),
      toast: document.getElementById('toast')
    };

    // 세션 복원 (로컬 모드)
    if (!AUTH_ENDPOINT) {
      var session = readSession();
      if (session && session.email) {
        var users = readUsers();
        if (users[session.email]) {
          auth.user = { email: users[session.email].email, name: users[session.email].name };
        } else {
          writeSession(null);
        }
      }
    } else {
      try {
        var me = await apiAuth('/me');
        if (me && me.user) auth.user = { email: me.user.email, name: me.user.name };
      } catch (e) { auth.user = null; }
    }

    // 렌더
    setTabCounts();
    renderHomeFeatured();
    renderCategoryGrids();
    updateAuthUI();
    renderPortal();
    handleRoute();

    // 이벤트
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('hashchange', handleRoute);
    if (els.authForm) els.authForm.addEventListener('submit', handleAuthSubmit);
    if (els.portalSearch) {
      els.portalSearch.addEventListener('input', function () {
        portalQuery = els.portalSearch.value || '';
        renderPortal();
      });
    }
    if (els.navToggle) {
      els.navToggle.addEventListener('click', function () {
        var open = !els.primaryNav.classList.contains('is-open');
        els.primaryNav.classList.toggle('is-open', open);
        els.navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    // 모달 바깥 클릭(백드롭)은 data-action으로 처리되지만, 패널 바깥 여백 클릭도 닫히게
    [els.authModal, els.detailModal].forEach(function (modal) {
      if (!modal) return;
      modal.addEventListener('mousedown', function (e) {
        if (e.target === modal) closeModal(modal);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
