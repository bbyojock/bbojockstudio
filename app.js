/* ==========================================================================
   bbojockstudio — app.js
   라우터 · 프로젝트 카드/상세 · 체험하기 포털 · Firebase Authentication 인증 ·
   Firestore 공개 상태(관리자 ON/OFF · URL 자동 점검 결과)
   ========================================================================== */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────────────────
     Firebase 설정 (공개 웹 앱 구성)
     - Firebase 프로젝트: bbojockstudio (Spark 요금제) — 다른 프로젝트와 완전히 분리
     - 로그인 수단: Authentication → 이메일/비밀번호
     - 공개 상태 문서: Firestore `config/visibility` (공개 읽기, 관리자만 쓰기)
     - 승인된 도메인: localhost · bbojockstudio.firebaseapp.com · bbojockstudio.web.app ·
                      bbojockstudio.pages.dev
     - SDK: Firebase JS SDK v13.5.0 모듈식 ESM (gstatic CDN에서 동적 import, 빌드 도구 불필요)

     참고: Firebase 웹 앱의 apiKey는 앱을 식별하는 공개 값입니다(비밀 키가 아님).
     실제 보안은 Firebase Authentication(이메일/비밀번호 검증, ID 토큰 서명)과
     Firestore 보안 규칙(firestore.rules)이 담당합니다.
     서비스 계정 키 같은 비밀 값은 절대 넣지 않습니다.
     ───────────────────────────────────────────────────────────────────── */
  var FIREBASE_SDK_BASE = 'https://www.gstatic.com/firebasejs/13.5.0/';
  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBAkcYd2SaybZRUPOjPDwzNPCx-fkISIss',
    authDomain: 'bbojockstudio.firebaseapp.com',
    projectId: 'bbojockstudio',
    storageBucket: 'bbojockstudio.firebasestorage.app',
    messagingSenderId: '281509007176',
    appId: '1:281509007176:web:787d97aaec787133946d7d'
  };
  // 관리자 계정은 Firebase Auth UID로만 구분합니다(공개 저장소에 이메일을 넣지 않음).
  var ADMIN_UID = 'lirGrNpjG6QEwmVf2jjXR6ZREtC3';
  // 공개 상태 문서 경로: config/visibility
  // { hidden: { [id]: true }, autoHidden: { [id]: true },
  //   health: { [id]: { ok, status, error, checkedAt } } }
  var VISIBILITY_COLLECTION = 'config';
  var VISIBILITY_DOC = 'visibility';

  // 이전 로컬 데모 인증(localStorage)이 남긴 값 — 더 이상 쓰지 않아 첫 실행 때 정리
  var LEGACY_STORAGE_KEYS = ['bbojockstudio.users.v1', 'bbojockstudio.session.v1'];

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
      desc: 'bbojockstudio는 게임, 영화·영상, 웹 서비스를 직접 기획·제작·출시하는 독립 제작 스튜디오입니다. ELDORIA, GOAT RAMPAGE, RIDGELINE, Castle Defense, EDURIX, SCHUB 등 직접 만든 프로젝트를 소개합니다.'
    },
    about: {
      title: '소개 | bbojockstudio',
      desc: 'bbojockstudio는 게임, 영상, 웹 서비스를 기획·제작·운영하는 독립 스튜디오입니다. 만드는 것과 일하는 방식을 소개합니다.'
    },
    games: {
      title: '게임 | bbojockstudio',
      desc: 'bbojockstudio의 게임 — ELDORIA, GOAT RAMPAGE, RIDGELINE, Castle Defense, WildRPG, 진즈키우기. 브라우저에서 바로 실행되는 게임을 만듭니다.'
    },
    films: {
      title: '영화·영상 | bbojockstudio',
      desc: 'bbojockstudio의 영화·영상 — 여행 다큐멘터리 걸어서 오사카 속으로.'
    },
    apps: {
      title: '앱·서비스 | bbojockstudio',
      desc: 'bbojockstudio의 앱·서비스 — 교사용 학급 관리 EDURIX, 학생회 AI 워크스페이스 SCHUB, 비행 경로 기록 Flight Log.'
    },
    experience: {
      title: '체험하기 | bbojockstudio',
      desc: 'bbojockstudio의 모든 프로젝트를 한곳에서 실행하고 확인하는 체험 포털.'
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
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function getProject(id) {
    for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].id === id) return PROJECTS[i];
    return null;
  }

  /* ── 상태 ─────────────────────────────────────────────────────────── */
  var auth = { user: null };
  var fb = null;            // Firebase 인스턴스 + SDK 함수 모음 (SDK 로드 후 채워짐)
  var portalFilter = 'all';
  var portalQuery = '';
  var currentRoute = 'home';
  var lastFocus = null;
  var authMode = 'login';
  var toastTimer = null;

  // 공개 상태 (Firestore config/visibility)
  var visibility = {
    hidden: {},       // 관리자가 직접 숨긴 프로젝트
    autoHidden: {},   // 하루 1회 URL 점검에서 자동으로 숨긴 프로젝트
    requireLogin: {}, // 로그인해야만 실행할 수 있는 프로젝트 (관리자 토글, 기본 없음)
    health: {},       // 프로젝트별 마지막 URL 점검 결과
    loaded: false,
    error: null
  };
  var pendingVisibility = {};       // 저장 중인 프로젝트 id (공개 상태)
  var pendingRequireLogin = {};     // 저장 중인 프로젝트 id (로그인 필수)
  var pendingLoginProjectId = null; // 로그인 화면으로 안내되기 전에 열려던 프로젝트 id

  var els = {};

  /* ══════════════════════════════════════════════════════════════════
     공개 상태 — 관리자 판별 · 포함/제외 규칙
     ══════════════════════════════════════════════════════════════════ */
  function isAdmin() {
    return !!(auth.user && auth.user.uid && auth.user.uid === ADMIN_UID);
  }
  function isHiddenManually(id) { return visibility.hidden[id] === true; }
  function isAutoHidden(id) { return visibility.autoHidden[id] === true; }
  function isProjectHidden(id) { return isHiddenManually(id) || isAutoHidden(id); }
  function isLoginRequired(id) { return visibility.requireLogin[id] === true; }
  // 실행 링크가 있는 프로젝트가 '로그인 필수'로 켜져 있고 지금 비로그인일 때만 막습니다.
  function isLoginBlocked(p) { return !!p && !!safeUrl(p.url) && isLoginRequired(p.id) && !auth.user; }
  function isIssue(id) {
    var h = visibility.health[id];
    return isAutoHidden(id) || !!(h && typeof h === 'object' && h.ok === false);
  }
  // 현재 사용자에게 보이는 프로젝트 목록
  // - 관리자: 숨김 프로젝트까지 전부(흐리게 표시)
  // - 그 외(로그아웃 · 일반 회원): 수동 숨김 · 자동 숨김 모두 제외
  function visibleProjects() {
    if (isAdmin()) return PROJECTS.slice();
    return PROJECTS.filter(function (p) { return !isProjectHidden(p.id); });
  }

  /* ══════════════════════════════════════════════════════════════════
     인증 — Firebase Authentication (이메일/비밀번호)
     ══════════════════════════════════════════════════════════════════ */
  function clearLegacyLocalAccounts() {
    try {
      LEGACY_STORAGE_KEYS.forEach(function (key) { localStorage.removeItem(key); });
    } catch (e) { /* 저장소를 쓸 수 없으면 무시 */ }
  }

  async function loadFirebase() {
    var mods = await Promise.all([
      import(FIREBASE_SDK_BASE + 'firebase-app.js'),
      import(FIREBASE_SDK_BASE + 'firebase-auth.js'),
      import(FIREBASE_SDK_BASE + 'firebase-firestore.js')
    ]);
    var appMod = mods[0];
    var authMod = mods[1];
    var fsMod = mods[2];
    var app = appMod.initializeApp(FIREBASE_CONFIG);
    var authInstance = authMod.getAuth(app);
    // 세션 유지: 로그인 상태를 이 브라우저(localStorage)에 보존합니다(기본값과 같지만 명시).
    try { await authMod.setPersistence(authInstance, authMod.browserLocalPersistence); } catch (e) { /* 기본값 유지 */ }
    var db = fsMod.getFirestore(app);
    return { app: app, auth: authInstance, api: authMod, fsApi: fsMod, db: db };
  }

  /* Firestore config/visibility 실시간 구독 — 공개 읽기
     실패(오프라인·규칙 오류 등)해도 사이트는 기본 상태(숨김 없음)로 계속 동작합니다. */
  function subscribeVisibility() {
    if (!fb || !fb.fsApi || !fb.db) return;
    try {
      var ref = fb.fsApi.doc(fb.db, VISIBILITY_COLLECTION, VISIBILITY_DOC);
      fb.fsApi.onSnapshot(ref, function (snap) {
        var data = {};
        try { data = (snap && snap.exists && snap.exists()) ? (snap.data() || {}) : {}; } catch (e) { data = {}; }
        visibility.hidden = (data.hidden && typeof data.hidden === 'object') ? data.hidden : {};
        visibility.autoHidden = (data.autoHidden && typeof data.autoHidden === 'object') ? data.autoHidden : {};
        visibility.requireLogin = (data.requireLogin && typeof data.requireLogin === 'object') ? data.requireLogin : {};
        visibility.health = (data.health && typeof data.health === 'object') ? data.health : {};
        visibility.loaded = true;
        visibility.error = null;
        renderAll();
      }, function (err) {
        visibility.error = err || true;
        visibility.loaded = true;
        renderAll();
      });
    } catch (e) {
      visibility.error = e || true;
      visibility.loaded = true;
    }
  }

  function userFromFirebase(fbUser) {
    if (!fbUser) return null;
    var email = fbUser.email || '';
    return {
      uid: fbUser.uid || '',
      email: email,
      name: fbUser.displayName || (email ? email.split('@')[0] : '회원')
    };
  }

  var AUTH_ERROR_MESSAGES = {
    'auth/email-already-in-use': '이미 가입된 이메일입니다. 로그인 탭에서 로그인해 주세요.',
    'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다. 다시 확인해 주세요.',
    'auth/wrong-password': '비밀번호가 올바르지 않습니다. 다시 확인해 주세요.',
    'auth/user-not-found': '가입된 계정을 찾을 수 없습니다. 회원가입을 먼저 해 주세요.',
    'auth/weak-password': '비밀번호가 너무 약합니다. 8자 이상, 영문과 숫자를 포함해 주세요.',
    'auth/invalid-email': '올바른 이메일 주소를 입력해 주세요.',
    'auth/too-many-requests': '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
    'auth/network-request-failed': '네트워크 연결에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    'auth/user-disabled': '이 계정은 사용 중지되었습니다. 운영자에게 문의해 주세요.',
    'auth/operation-not-allowed': '이메일/비밀번호 로그인이 사용 설정되어 있지 않습니다.',
    'auth/unauthorized-domain': '이 도메인은 Firebase 승인된 도메인에 등록되어 있지 않습니다.',
    'auth/missing-password': '비밀번호를 입력해 주세요.',
    'auth/internal-error': '인증 서버에서 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
  };
  function authErrorMessage(err) {
    var code = err && err.code ? String(err.code) : '';
    return AUTH_ERROR_MESSAGES[code] || '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  }
  function firebaseUnavailableError() {
    var err = new Error('로그인 서버(Firebase)를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
    err.code = 'app/firebase-unavailable';
    return err;
  }

  async function signUp(email, password, name) {
    if (!fb) throw firebaseUnavailableError();
    var credential = await fb.api.createUserWithEmailAndPassword(fb.auth, email, password);
    var display = name || email.split('@')[0];
    try {
      await fb.api.updateProfile(credential.user, { displayName: display });
    } catch (e) { /* 표시 이름 저장에 실패해도 가입은 유지 */ }
    return credential.user;
  }
  async function signIn(email, password) {
    if (!fb) throw firebaseUnavailableError();
    var credential = await fb.api.signInWithEmailAndPassword(fb.auth, email, password);
    return credential.user;
  }
  async function signOutUser() {
    if (!fb) return;
    try { await fb.api.signOut(fb.auth); } catch (e) { /* 무시 */ }
  }

  /* onAuthStateChanged — 로그인/로그아웃/새로고침 때 메뉴·배지·체험하기 게이트를 갱신 */
  function applyAuthState(fbUser) {
    auth.user = userFromFirebase(fbUser);
    renderAll();
    handleRoute();
  }

  /* ── 로그인 상태를 화면 전체에 반영 ──────────────────────────────── */
  function displayName(user) {
    if (!user) return '';
    return user.name || (user.email ? user.email.split('@')[0] : '회원');
  }
  function updatePortalAccount() {
    var loggedIn = !!auth.user;
    if (els.portalAccountLabel) els.portalAccountLabel.textContent = loggedIn ? 'SIGNED IN' : 'GUEST';
    if (els.portalAccountName) els.portalAccountName.textContent = loggedIn ? displayName(auth.user) : '게스트';
    if (els.portalAccountEmail) els.portalAccountEmail.textContent = loggedIn ? (auth.user.email || '') : '로그인 없이 이용 중';
    if (els.portalAdminBadge) els.portalAdminBadge.hidden = !isAdmin();
  }

  // 푸터의 외부 프로젝트 링크 — 로그인 필수 + 비로그인이면 직접 외부 주소 대신 로그인 화면으로 안내
  function updateFooterProjectLinks() {
    $$('[data-footer-project]').forEach(function (a) {
      var id = a.getAttribute('data-footer-project');
      var p = getProject(id);
      var url = p ? safeUrl(p.url) : null;
      if (!url) return;
      if (isLoginBlocked(p)) {
        a.setAttribute('href', '#/login');
        a.setAttribute('data-require-login', id);
        a.removeAttribute('target');
        a.removeAttribute('rel');
      } else {
        a.setAttribute('href', url);
        a.removeAttribute('data-require-login');
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  function updateAuthUI() {
    var loggedIn = !!auth.user;

    // 체험하기 메뉴는 로그인 여부와 관계없이 항상 노출합니다.
    if (els.navExperience) els.navExperience.hidden = false;

    if (els.headerActions) {
      if (loggedIn) {
        els.headerActions.innerHTML =
          '<span class="account-badge' + (isAdmin() ? ' is-admin' : '') + '" title="' + esc(auth.user.email || '') + '">' +
            '<span class="dot"></span><span class="name">' + esc(displayName(auth.user)) + '</span>' +
            (isAdmin() ? '<span class="admin-mark">관리자</span>' : '') +
          '</span>' +
          '<button class="btn btn-sm btn-outline" type="button" data-action="logout">로그아웃</button>';
      } else {
        els.headerActions.innerHTML =
          '<button class="btn btn-sm btn-outline" type="button" data-action="open-login">로그인</button>';
      }
    }

    if (els.heroNote) {
      els.heroNote.innerHTML = '상단 메뉴의 <strong>체험하기</strong>에서 모든 프로젝트를 바로 실행할 수 있습니다.';
    }

    if (els.ctaActions) {
      els.ctaActions.innerHTML =
        '<a class="btn btn-light" href="#/experience">체험하기 열기</a>' +
        (loggedIn ? '' : '<button class="btn btn-ghost-light" type="button" data-action="open-login">로그인</button>');
    }

    updatePortalAccount();

    $$('[data-gate-notice]').forEach(function (box) {
      var btn = $('button[data-action="gate-experience"]', box);
      var sub = $('.gate-notice-sub', box);
      if (btn) btn.textContent = '체험하기로 이동';
      if (sub) sub.textContent = '상단 메뉴의 체험하기에서 바로 실행할 수 있습니다.';
    });

    updateFooterProjectLinks();
  }

  /* ══════════════════════════════════════════════════════════════════
     공개 상태 저장 — 관리자만 (Firestore 보안 규칙이 서버에서도 거절)
     ══════════════════════════════════════════════════════════════════ */
  function cloneMap(m) { return Object.assign({}, m || {}); }

  async function setProjectVisibility(id, makePublic) {
    if (!isAdmin()) return;
    var p = getProject(id);
    if (!p) return;
    if (pendingVisibility[id]) return;
    if (!fb || !fb.fsApi || !fb.db) {
      showToast('공개 상태 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }

    var prevHidden = cloneMap(visibility.hidden);
    var prevAuto = cloneMap(visibility.autoHidden);
    var prevHealth = cloneMap(visibility.health);
    var nextHidden = cloneMap(visibility.hidden);
    var nextAuto = cloneMap(visibility.autoHidden);
    var nextHealth = cloneMap(visibility.health);

    if (makePublic) {
      delete nextHidden[id];
      delete nextAuto[id];
      delete nextHealth[id];   // 복구한 프로젝트의 실패 기록도 지워 문제 목록에서 내립니다(다음 자동 점검 때 다시 기록).
    } else {
      nextHidden[id] = true;
    }

    // Firestore의 setDoc(merge)는 중첩 map을 "깊은 병합"하므로 map 안의 키를 지울 수 없습니다.
    // 그래서 바뀐 키만 점 표기 경로(hidden.<id>)로 updateDoc + deleteField() 해서 정확히 저장합니다.
    var fsApi = fb.fsApi;
    var update = {};
    Object.keys(nextHidden).forEach(function (k) {
      if (prevHidden[k] !== nextHidden[k]) update['hidden.' + k] = nextHidden[k];
    });
    Object.keys(prevHidden).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(nextHidden, k)) update['hidden.' + k] = fsApi.deleteField();
    });
    Object.keys(nextAuto).forEach(function (k) {
      if (prevAuto[k] !== nextAuto[k]) update['autoHidden.' + k] = nextAuto[k];
    });
    Object.keys(prevAuto).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(nextAuto, k)) update['autoHidden.' + k] = fsApi.deleteField();
    });
    Object.keys(prevHealth).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(nextHealth, k)) update['health.' + k] = fsApi.deleteField();
    });

    // 낙관적 반영
    pendingVisibility[id] = true;
    visibility.hidden = nextHidden;
    visibility.autoHidden = nextAuto;
    visibility.health = nextHealth;
    renderAll();

    try {
      var ref = fb.fsApi.doc(fb.db, VISIBILITY_COLLECTION, VISIBILITY_DOC);
      if (Object.keys(update).length) {
        try {
          await fb.fsApi.updateDoc(ref, update);
        } catch (updErr) {
          // 문서가 아직 없으면 전체 상태로 새로 만듭니다.
          if (updErr && updErr.code === 'not-found') {
            await fb.fsApi.setDoc(ref, { hidden: nextHidden, autoHidden: nextAuto, health: nextHealth, requireLogin: cloneMap(visibility.requireLogin) });
          } else {
            throw updErr;
          }
        }
      }
      delete pendingVisibility[id];
      showToast(p.title + (makePublic ? ' 공개를 켰습니다.' : ' 공개를 숨겼습니다.'));
      renderAll();
    } catch (err) {
      // 실패 시 되돌림
      delete pendingVisibility[id];
      visibility.hidden = prevHidden;
      visibility.autoHidden = prevAuto;
      visibility.health = prevHealth;
      renderAll();
      showToast('공개 상태 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    }
  }

  /* 관리자 전용 — 프로젝트 '로그인 필수 ON/OFF' 저장
     config/visibility의 requireLogin.[id] 맵 키를 켜고 끕니다.
     끌 때는 map 키를 정확히 지우기 위해 updateDoc + deleteField()(점 표기 경로)를 씁니다. */
  async function setProjectRequireLogin(id, makeRequired) {
    if (!isAdmin()) return;
    var p = getProject(id);
    if (!p) return;
    if (pendingRequireLogin[id]) return;
    if (!fb || !fb.fsApi || !fb.db) {
      showToast('공개 상태 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }

    var prev = cloneMap(visibility.requireLogin);
    var next = cloneMap(visibility.requireLogin);
    if (makeRequired) next[id] = true;
    else delete next[id];

    var fsApi = fb.fsApi;
    var update = {};
    Object.keys(next).forEach(function (k) {
      if (prev[k] !== next[k]) update['requireLogin.' + k] = next[k];
    });
    Object.keys(prev).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(next, k)) update['requireLogin.' + k] = fsApi.deleteField();
    });

    // 낙관적 반영
    pendingRequireLogin[id] = true;
    visibility.requireLogin = next;
    renderAll();

    try {
      var ref = fb.fsApi.doc(fb.db, VISIBILITY_COLLECTION, VISIBILITY_DOC);
      if (Object.keys(update).length) {
        try {
          await fb.fsApi.updateDoc(ref, update);
        } catch (updErr) {
          // 문서가 아직 없으면 지금 상태로 새로 만듭니다.
          if (updErr && updErr.code === 'not-found') {
            await fb.fsApi.setDoc(ref, {
              hidden: cloneMap(visibility.hidden),
              autoHidden: cloneMap(visibility.autoHidden),
              health: cloneMap(visibility.health),
              requireLogin: next
            });
          } else {
            throw updErr;
          }
        }
      }
      delete pendingRequireLogin[id];
      showToast(p.title + (makeRequired ? ' 로그인 필수를 켰습니다.' : ' 로그인 필수를 해제했습니다.'));
      renderAll();
    } catch (err) {
      // 실패 시 되돌림
      delete pendingRequireLogin[id];
      visibility.requireLogin = prev;
      renderAll();
      showToast('로그인 필수 설정 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    }
  }

  /* ── URL 점검 결과 표시 도우미 ──────────────────────────────────── */
  function parseCheckDate(v) {
    if (v == null || v === '') return null;
    try {
      if (typeof v === 'object' && typeof v.toDate === 'function') return v.toDate();
      var d = new Date(v);
      return isNaN(d.getTime()) ? null : d;
    } catch (e) { return null; }
  }
  function formatCheckedAt(v) {
    var d = parseCheckDate(v);
    if (!d) return v ? String(v) : '';
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function latestCheck() {
    var any = false;
    var max = null;
    PROJECTS.forEach(function (p) {
      var h = visibility.health[p.id];
      if (!h || typeof h !== 'object') return;
      any = true;
      var d = parseCheckDate(h.checkedAt);
      if (d && (!max || d > max)) max = d;
    });
    return { any: any, at: max };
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

  /* 관리자 전용 — 카드 안 공개 ON / 숨김 OFF 토글 */
  function visToggleHTML(p) {
    var hidden = isProjectHidden(p.id);
    var pending = !!pendingVisibility[p.id];
    return '<button class="vis-toggle' + (hidden ? ' is-off' : '') + '" type="button" role="switch"' +
      ' aria-checked="' + (hidden ? 'false' : 'true') + '"' +
      ' data-vis-toggle="' + esc(p.id) + '"' +
      ' aria-label="' + esc(p.title) + ' 공개 상태 전환 (현재 ' + (hidden ? '숨김' : '공개') + ')"' +
      (pending ? ' disabled' : '') + '>' +
      '<span class="vis-opt vis-on">공개 ON</span>' +
      '<span class="vis-opt vis-off">숨김 OFF</span>' +
      '</button>';
  }

  /* 관리자 전용 — 카드 안 로그인 필수 ON / OFF 토글 */
  function requireToggleHTML(p) {
    var required = isLoginRequired(p.id);
    var pending = !!pendingRequireLogin[p.id];
    return '<button class="vis-toggle require-toggle' + (required ? '' : ' is-off') + '" type="button" role="switch"' +
      ' aria-checked="' + (required ? 'true' : 'false') + '"' +
      ' data-require-toggle="' + esc(p.id) + '"' +
      ' aria-label="' + esc(p.title) + ' 로그인 필수 전환 (현재 ' + (required ? '로그인 필수' : '로그인 불필요') + ')"' +
      (pending ? ' disabled' : '') + '>' +
      '<span class="vis-opt vis-on">로그인 필수 ON</span>' +
      '<span class="vis-opt vis-off">로그인 필수 OFF</span>' +
      '</button>';
  }

  /* context: 'public' — 공개 페이지 카드 (상세 모달만)
      context: 'portal' — 체험하기 포털 카드 (라이브 프로젝트는 외부 링크) */
  function cardHTML(p, context) {
    var url = safeUrl(p.url);
    var cat = CATEGORY[p.category] || { label: p.category, en: '' };
    var isPortal = context === 'portal';
    var admin = isAdmin();
    var hidden = admin && isProjectHidden(p.id);
    var loginBlocked = isLoginBlocked(p);

    var mediaTag;
    if (isPortal && url) {
      var mediaAttrs = loginBlocked
        ? ' href="#/login" data-require-login="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' — 로그인 후 실행"'
        : ' href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(p.title) + ' 새 탭에서 열기"';
      mediaTag = '<a class="work-card-media"' + mediaAttrs + '>' + mediaHTML(p) + '</a>';
    } else {
      mediaTag = '<button class="work-card-media" type="button" data-detail="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' 상세 보기">' + mediaHTML(p) + '</button>';
    }

    var actions;
    if (isPortal) {
      if (url) {
        var runLink = loginBlocked
          ? '<a class="work-card-link is-live" href="#/login" data-require-login="' + esc(p.id) + '">로그인하고 체험하기</a>'
          : '<a class="work-card-link is-live" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">바로 체험하기 <span aria-hidden="true">↗</span></a>';
        actions =
          runLink +
          '<button class="work-card-link" type="button" data-detail="' + esc(p.id) + '">상세</button>';
      } else {
        actions =
          '<button class="work-card-link" type="button" data-detail="' + esc(p.id) + '">상세 보기 <span aria-hidden="true">→</span></button>' +
          '<span class="work-card-note">' + esc(STATUS_TEXT[p.status] || p.status) + '</span>';
      }
    } else {
      actions =
        '<button class="work-card-link" type="button" data-detail="' + esc(p.id) + '">상세 보기 <span aria-hidden="true">→</span></button>' +
        '<span class="work-card-note">' + (url ? (loginBlocked ? '로그인 후 실행' : 'LIVE · 바로 실행') : esc(STATUS_TEXT[p.status] || p.status)) + '</span>';
    }

    var tags = (p.tags || []).slice(0, 4).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');

    var metaRight = '';
    if (hidden) {
      metaRight += '<span class="vis-flag">HIDDEN / 숨김</span>';
    }
    if (loginBlocked) {
      metaRight += '<span class="login-flag">로그인 필요</span>';
    }
    metaRight += badgeHTML(p.status);

    var adminRow = '';
    if (admin) {
      adminRow = '<div class="work-card-admin">' + visToggleHTML(p) + requireToggleHTML(p) +
        (isAutoHidden(p.id) ? '<span class="vis-flag is-auto">URL 오류 자동 숨김</span>' : '') +
        '</div>';
    }

    return '<article class="work-card' + (hidden ? ' is-hidden-admin' : '') + '" data-project="' + esc(p.id) + '">' +
      mediaTag +
      '<div class="work-card-body">' +
        '<div class="work-meta-row"><span class="work-cat">' + esc(cat.label) + '</span><span class="work-meta-right">' + metaRight + '</span></div>' +
        '<h3 class="work-card-title">' + esc(p.title) + '</h3>' +
        '<p class="work-card-sub">' + esc(p.subtitle || '') + '</p>' +
        '<p class="work-card-summary">' + esc(p.summary || '') + '</p>' +
        (tags ? '<ul class="work-tags">' + tags + '</ul>' : '') +
        '<div class="work-card-actions">' + actions + '</div>' +
        adminRow +
      '</div>' +
    '</article>';
  }

  /* ── 홈 히어로 쇼케이스 ─────────────────────────────────────────── */
  // 기본은 ELDORIA. 숨겨지면 첫 번째 공개 대표 LIVE 프로젝트로 교체합니다.
  function pickHeroProject() {
    var list = visibleProjects();
    if (!list.length) return null;
    for (var i = 0; i < list.length; i++) if (list[i].id === 'eldoria') return list[i];
    for (var j = 0; j < list.length; j++) if (list[j].featured && list[j].status === 'LIVE') return list[j];
    for (var k = 0; k < list.length; k++) if (list[k].featured) return list[k];
    return list[0];
  }
  function renderHero() {
    if (!els.heroFeature) return;
    var p = pickHeroProject();
    if (!p) { els.heroFeature.innerHTML = ''; return; }
    var url = safeUrl(p.url);
    var linkAttrs;
    if (url && isLoginBlocked(p)) {
      linkAttrs = ' href="#/login" data-require-login="' + esc(p.id) + '"';
    } else if (url) {
      linkAttrs = ' href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"';
    } else {
      linkAttrs = ' href="#/games"';
    }
    var media;
    if (p.image) {
      media = '<img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.title) + '" width="960" height="540">';
    } else {
      media = plateHTML(p);
    }
    var metaParts = [];
    if (p.subtitle) metaParts.push(p.subtitle);
    if (p.meta) metaParts.push(p.meta);
    els.heroFeature.innerHTML =
      '<a class="hero-feature-media"' + linkAttrs + ' aria-label="' + esc(p.title) + ' 프로젝트 보기">' + media + '</a>' +
      '<figcaption>' +
        (isLoginBlocked(p) ? '<span class="login-flag">로그인 필요</span>' : '') +
        badgeHTML(p.status) +
        '<span class="hero-feature-title">' + esc(p.title) + '</span>' +
        '<span class="hero-feature-meta">' + esc(metaParts.join(' · ')) + '</span>' +
      '</figcaption>';
  }

  /* ── 홈 숫자 요약 ───────────────────────────────────────────────── */
  function renderStats() {
    var list = visibleProjects();
    var live = list.filter(function (p) { return p.status === 'LIVE'; }).length;
    var soon = list.filter(function (p) { return p.status === 'COMING SOON'; });
    if (els.statProjects) els.statProjects.textContent = pad2(list.length);
    if (els.statLive) els.statLive.textContent = pad2(live);

    if (els.statNextNum && els.statNextLabel) {
      var eldoriaVisible = false;
      for (var i = 0; i < list.length; i++) if (list[i].id === 'eldoria') eldoriaVisible = true;
      if (eldoriaVisible) {
        els.statNextNum.textContent = '2027';
        els.statNextLabel.textContent = '차기 출시작 ELDORIA';
      } else {
        els.statNextNum.textContent = pad2(soon.length);
        els.statNextLabel.textContent = '출시 예정 프로젝트';
      }
    }
  }

  /* ── 홈 분야별 개수 ─────────────────────────────────────────────── */
  function renderCategoryCounts() {
    var list = visibleProjects();
    $$('[data-cat-count]').forEach(function (el) {
      var cat = el.getAttribute('data-cat-count');
      var n = list.filter(function (p) { return p.category === cat; }).length;
      el.innerHTML = n + '개 프로젝트 <span aria-hidden="true">→</span>';
    });
  }

  function renderHomeFeatured() {
    if (!els.homeFeatured) return;
    var list = visibleProjects();
    var feat = list.filter(function (p) { return p.featured; }).slice(0, 6);
    // 3×2 그리드를 유지하기 위해 부족한 칸은 공개된 다른 프로젝트로 채웁니다.
    if (feat.length < 6) {
      for (var i = 0; i < list.length && feat.length < 6; i++) {
        if (feat.indexOf(list[i]) === -1) feat.push(list[i]);
      }
    }
    els.homeFeatured.innerHTML = feat.map(function (p) { return cardHTML(p, 'public'); }).join('');
  }
  function renderCategoryGrids() {
    var list = visibleProjects();
    ['game', 'film', 'app'].forEach(function (cat) {
      var grid = document.getElementById('grid-' + cat + 's');
      if (!grid) return;
      grid.innerHTML = list.filter(function (p) { return p.category === cat; })
        .map(function (p) { return cardHTML(p, 'public'); }).join('');
    });
  }
  function setTabCounts() {
    var list = visibleProjects();
    var counts = { all: list.length, game: 0, film: 0, app: 0 };
    list.forEach(function (p) { if (counts[p.category] != null) counts[p.category]++; });
    $$('[data-count]').forEach(function (el) {
      var key = el.getAttribute('data-count');
      el.textContent = String(counts[key] != null ? counts[key] : 0);
    });
  }

  /* ── 체험하기 — 관리자 패널 (공개 상태 관리 · 문제 있는 항목) ────── */
  function adminPanelHTML() {
    var hiddenList = PROJECTS.filter(function (p) { return isProjectHidden(p.id); });
    var requireList = PROJECTS.filter(function (p) { return isLoginRequired(p.id); });
    var issues = PROJECTS.filter(function (p) { return isIssue(p.id); });
    var check = latestCheck();

    var chips = PROJECTS.map(function (p) {
      var hidden = isProjectHidden(p.id);
      var pending = !!pendingVisibility[p.id];
      var required = isLoginRequired(p.id);
      var reqPending = !!pendingRequireLogin[p.id];
      return '<div class="admin-quick-item">' +
        '<button class="admin-chip' + (hidden ? ' is-off' : '') + '" type="button"' +
          ' data-vis-toggle="' + esc(p.id) + '" aria-pressed="' + (hidden ? 'true' : 'false') + '"' +
          ' title="' + esc(p.title) + ' — ' + (hidden ? '숨김 상태 · 눌러서 공개' : '공개 상태 · 눌러서 숨김') + '"' +
          (pending ? ' disabled' : '') + '>' +
          '<span class="admin-chip-name">' + esc(p.title) + '</span>' +
          '<span class="admin-chip-state">' + (hidden ? '숨김 OFF' : '공개 ON') + '</span>' +
        '</button>' +
        '<button class="admin-req-toggle' + (required ? ' is-on' : '') + '" type="button"' +
          ' data-require-toggle="' + esc(p.id) + '" aria-pressed="' + (required ? 'true' : 'false') + '"' +
          ' title="' + esc(p.title) + ' — ' + (required ? '로그인 필수 · 눌러서 해제' : '로그인 불필요 · 눌러서 로그인 필수로 전환') + '"' +
          (reqPending ? ' disabled' : '') + '>' +
          '<span class="admin-req-label">로그인 필수</span>' +
          '<span class="admin-chip-state">' + (required ? 'ON' : 'OFF') + '</span>' +
        '</button>' +
      '</div>';
    }).join('');

    var issuesBody;
    if (issues.length) {
      issuesBody = '<ul class="issue-list">' + issues.map(function (p) {
        var h = (visibility.health[p.id] && typeof visibility.health[p.id] === 'object') ? visibility.health[p.id] : {};
        var statusText = (h.status == null || h.status === '') ? '응답 없음' : ('HTTP ' + h.status);
        var err = h.error ? String(h.error) : '';
        var checked = formatCheckedAt(h.checkedAt);
        var pending = !!pendingVisibility[p.id];
        return '<li class="issue-row" data-issue="' + esc(p.id) + '">' +
          '<div class="issue-main">' +
            '<div class="issue-title"><strong>' + esc(p.title) + '</strong>' +
              (isAutoHidden(p.id) ? '<span class="vis-flag is-auto">자동 숨김</span>' : '<span class="vis-flag">점검 오류</span>') +
            '</div>' +
            (p.url ? '<span class="issue-url">' + esc(p.url) + '</span>' : '') +
            '<div class="issue-detail">' +
              '<span class="issue-code">' + esc(statusText) + '</span>' +
              (err ? '<span class="issue-err">' + esc(err) + '</span>' : '') +
              '<span class="issue-time">' + (checked ? '마지막 점검 ' + esc(checked) : '점검 기록 없음') + '</span>' +
            '</div>' +
          '</div>' +
          '<button class="btn btn-sm btn-dark issue-restore" type="button" data-vis-restore="' + esc(p.id) + '"' + (pending ? ' disabled' : '') + '>다시 공개(복구)</button>' +
        '</li>';
      }).join('') + '</ul>';
    } else {
      issuesBody = '<p class="issue-ok">' +
        '<span class="issue-ok-text">URL 상태 정상 · ' + (check.any ? '전체 라이브 점검됨' : '자동 점검 대기 중') + '</span>' +
        '<span class="issue-time">' + (check.at ? '마지막 점검 ' + esc(formatCheckedAt(check.at)) : '하루 1회 자동 점검') + '</span>' +
      '</p>';
    }

    return '<div class="admin-panel-head">' +
        '<div class="admin-panel-title"><span class="admin-mark">관리자</span><strong>공개 상태 관리</strong></div>' +
        '<div class="admin-panel-meta">공개 <b>' + (PROJECTS.length - hiddenList.length) + '</b> · 숨김 <b>' + hiddenList.length + '</b>건 · 로그인 필수 <b>' + requireList.length + '</b>건</div>' +
      '</div>' +
      '<div class="admin-quick" role="group" aria-label="프로젝트 공개·로그인 필수 상태 빠른 전환">' + chips + '</div>' +
      '<div class="admin-issues">' +
        '<div class="admin-issues-head"><strong>문제 있는 항목</strong><span class="admin-issues-count' + (issues.length ? ' is-warn' : '') + '">' + issues.length + '건</span></div>' +
        issuesBody +
      '</div>';
  }

  function renderPortal() {
    if (!els.experienceGrid) return;

    if (els.adminPanel) {
      if (isAdmin()) {
        els.adminPanel.hidden = false;
        els.adminPanel.innerHTML = adminPanelHTML();
      } else {
        els.adminPanel.hidden = true;
        els.adminPanel.innerHTML = '';
      }
    }

    var q = portalQuery.trim().toLowerCase();
    var list = visibleProjects().filter(function (p) {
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
    var loginBlocked = isLoginBlocked(p);

    var cover = p.image
      ? '<div class="detail-cover"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.title) + '" width="960" height="540"></div>'
      : '<div class="detail-cover">' + plateHTML(p) + '</div>';

    var list = (p.details || []).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('');
    var tags = (p.tags || []).map(function (t) { return '#' + esc(t); }).join('  ');

    var actions;
    if (url) {
      actions = loginBlocked
        ? '<a class="btn btn-dark btn-sm" href="#/login" data-require-login="' + esc(p.id) + '">로그인하고 실행하기</a>' +
          '<span class="detail-locked-note">이 프로젝트는 로그인 후 실행할 수 있습니다.</span>'
        : '<a class="btn btn-dark btn-sm" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">바로 체험하기 <span aria-hidden="true">↗</span></a>' +
          '<span class="detail-locked-note">새 탭에서 열립니다.</span>';
    } else {
      actions = '<span class="detail-locked-note">' +
        (p.status === 'COMING SOON' ? '공개 전 작품입니다. 출시되면 체험하기에서 바로 열 수 있습니다.'
          : p.status === 'BETA' ? '비공개 베타 단계입니다. 공개 데모가 준비되면 체험하기에서 열 수 있습니다.'
          : '완결·보관된 작품입니다. 공개 주소가 준비되면 체험하기에서 바로 열 수 있습니다.') +
        '</span>';
    }

    return cover +
      '<div class="detail-body">' +
        '<div class="detail-meta"><span>' + esc(cat.label) + ' · ' + esc(cat.en) + '</span>' + (loginBlocked ? '<span class="login-flag">로그인 필요</span>' : '') + badgeHTML(p.status) + '</div>' +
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
  var openDetailId = null;
  function openDetail(id) {
    var p = getProject(id);
    if (!p || !els.detailBody || !els.detailModal) return;
    // 숨김 프로젝트는 관리자 외에는 상세 모달도 열지 않습니다.
    if (!isAdmin() && isProjectHidden(id)) {
      showToast('현재 공개되지 않은 프로젝트입니다.');
      return;
    }
    openDetailId = id;
    els.detailBody.innerHTML = detailHTML(p);
    openModal(els.detailModal);
  }
  function closeDetail() {
    openDetailId = null;
    if (els.detailModal) closeModal(els.detailModal);
  }
  function syncDetailIfOpen() {
    if (!openDetailId || !els.detailModal || els.detailModal.hidden) return;
    var p = getProject(openDetailId);
    if (!p || (!isAdmin() && isProjectHidden(openDetailId))) {
      els.detailModal.hidden = true;
      openDetailId = null;
      syncBodyScrollLock();
      return;
    }
    // 로그인 상태·로그인 필수 설정이 바뀌면 열려 있는 상세의 버튼도 다시 그립니다.
    if (els.detailBody) els.detailBody.innerHTML = detailHTML(p);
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
        ? '계정을 만들면 <strong>로그인이 필요한 프로젝트</strong>를 바로 실행할 수 있습니다.'
        : '로그인하면 <strong>로그인이 필요한 프로젝트</strong>를 바로 실행할 수 있습니다.';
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
    // #/login 으로 들어왔던 경우 창을 닫으면 체험하기 포털로 돌아갑니다.
    if (parseHash() === 'login') {
      history.replaceState(null, '', '#/experience');
      handleRoute();
    }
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
      var fbUser = isSignup ? await signUp(email, password, name) : await signIn(email, password);
      auth.user = userFromFirebase(fbUser) || { email: email, name: name || email.split('@')[0] };

      var pendingProject = pendingLoginProjectId ? getProject(pendingLoginProjectId) : null;
      pendingLoginProjectId = null;
      els.authForm.reset();
      closeAuthModal();
      renderAll();
      showToast(pendingProject
        ? displayName(auth.user) + '님, 로그인되었습니다. 이제 ' + pendingProject.title + ' 프로젝트를 바로 실행할 수 있습니다.'
        : displayName(auth.user) + '님, 환영합니다.');
      if (location.hash !== '#/experience') location.hash = '#/experience';
      else handleRoute();
    } catch (err) {
      setAuthError(authErrorMessage(err));
    } finally {
      els.authSubmit.disabled = false;
      els.authSubmit.textContent = originalLabel;
    }
  }
  async function handleLogout() {
    await signOutUser();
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
     전체 렌더
     ══════════════════════════════════════════════════════════════════ */
  function renderAll() {
    document.documentElement.setAttribute('data-visibility', visibility.loaded ? (visibility.error ? 'error' : 'ready') : 'pending');
    document.documentElement.setAttribute('data-admin', isAdmin() ? '1' : '0');
    updateAuthUI();
    renderHero();
    renderStats();
    renderCategoryCounts();
    renderHomeFeatured();
    renderCategoryGrids();
    setTabCounts();
    renderPortal();
    syncDetailIfOpen();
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
    'experience': 'experience',
    'login': 'login'
  };
  var NAV_KEY_BY_ROUTE = { home: 'home', about: 'about', games: 'games', films: 'films', apps: 'apps', experience: 'experience' };
  var VIEW_BY_ROUTE = {
    home: 'view-home', about: 'view-about', games: 'view-games', films: 'view-films',
    apps: 'view-apps', experience: 'view-experience'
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

    // #/login — 로그인 화면. 이미 로그인되어 있으면 체험하기로 보냅니다.
    if (route === 'login' && auth.user) {
      history.replaceState(null, '', '#/experience');
      route = 'experience';
      if (els.authModal && !els.authModal.hidden) closeModal(els.authModal);
    }
    var resolved = route === 'login' ? 'experience' : route;
    currentRoute = route;

    // 뷰 전환 — 체험하기 포털은 로그인 없이도 열람할 수 있습니다.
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
      updatePortalAccount();
      renderPortal();
    }

    // 로그인 화면(#/login): 체험하기 포털 위에 로그인 창을 띄웁니다.
    if (route === 'login') {
      if (els.detailModal && !els.detailModal.hidden) closeDetail();
      if (els.authModal && els.authModal.hidden) openAuthModal('login');
    }

    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }

  /* ── 클릭 위임 ───────────────────────────────────────────────────── */
  function handleDocumentClick(e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    // 관리자 — 프로젝트 공개 ON/OFF 토글 (카드 · 공개 상태 관리 칩 공통)
    var visBtn = target.closest('[data-vis-toggle]');
    if (visBtn) {
      e.preventDefault();
      var visId = visBtn.getAttribute('data-vis-toggle');
      setProjectVisibility(visId, isProjectHidden(visId));
      return;
    }

    // 관리자 — 프로젝트 로그인 필수 ON/OFF 토글 (카드 · 공개 상태 관리 칩 공통)
    var reqToggle = target.closest('[data-require-toggle]');
    if (reqToggle) {
      e.preventDefault();
      var reqId = reqToggle.getAttribute('data-require-toggle');
      setProjectRequireLogin(reqId, !isLoginRequired(reqId));
      return;
    }

    // 로그인 필수 프로젝트 링크 — 외부 주소로 보내지 않고 #/login(로그인 화면)으로 안내
    var reqLink = target.closest('[data-require-login]');
    if (reqLink) {
      pendingLoginProjectId = reqLink.getAttribute('data-require-login') || null;
      if (parseHash() === 'login') { e.preventDefault(); handleRoute(); }
      return;
    }

    // 관리자 — 문제 있는 항목 다시 공개(복구)
    var restoreBtn = target.closest('[data-vis-restore]');
    if (restoreBtn) {
      e.preventDefault();
      setProjectVisibility(restoreBtn.getAttribute('data-vis-restore'), true);
      return;
    }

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
        if (els.detailModal && !els.detailModal.hidden) closeDetail();
        if (location.hash !== '#/experience') location.hash = '#/experience';
        else handleRoute();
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
      heroFeature: document.getElementById('heroFeature'),
      ctaActions: document.getElementById('ctaActions'),
      statProjects: document.getElementById('statProjects'),
      statLive: document.getElementById('statLive'),
      statNextNum: document.getElementById('statNextNum'),
      statNextLabel: document.getElementById('statNextLabel'),
      homeFeatured: document.getElementById('homeFeatured'),
      adminPanel: document.getElementById('adminPanel'),
      experienceGrid: document.getElementById('experienceGrid'),
      experienceEmpty: document.getElementById('experienceEmpty'),
      portalTabs: document.getElementById('portalTabs'),
      portalSearch: document.getElementById('portalSearch'),
      portalResultCount: document.getElementById('portalResultCount'),
      portalAccountName: document.getElementById('portalAccountName'),
      portalAccountEmail: document.getElementById('portalAccountEmail'),
      portalAccountLabel: document.getElementById('portalAccountLabel'),
      portalAdminBadge: document.getElementById('portalAdminBadge'),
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

    // 이전 로컬 데모 인증이 남긴 값 정리
    clearLegacyLocalAccounts();

    // 렌더 (Firebase 인증·공개 상태를 받기 전에는 로그아웃 · 기본 상태로 표시)
    renderAll();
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

    // Firebase Authentication 초기화 + 인증 상태 구독 + 공개 상태(config/visibility) 실시간 구독
    try {
      fb = await loadFirebase();
      subscribeVisibility();
      fb.api.onAuthStateChanged(fb.auth, function (fbUser) {
        applyAuthState(fbUser);
      });
    } catch (e) {
      // SDK를 불러오지 못해도 공개 페이지는 그대로 동작하고, 로그인 시도 때 안내 문구를 보여 줍니다.
      fb = null;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
