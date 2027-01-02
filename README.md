# bbojockstudio — 공식 스튜디오 웹사이트

`bbojockstudio`(게임 · 영화·영상 · 웹 서비스 제작 스튜디오)의 공식 웹사이트입니다.
빌드 도구 없이 동작하는 순수 정적 사이트(HTML + CSS + JS)이며, Cloudflare Pages에 그대로 올려 사용합니다.

- **공개 사이트**: 홈 · 소개 · 게임 · 영화·영상 · 앱·서비스
- **체험하기**: 로그인 없이도 상단 메뉴의 **체험하기**에서 카테고리별(전체 / 게임 / 영화·영상 / 앱·서비스)로
  모든 공개 프로젝트를 한곳에서 실행할 수 있는 **Experience Portal**이 열립니다.
- **로그인 필수**: 관리자가 프로젝트별로 `로그인 필수 ON/OFF`를 켜면, 그 프로젝트는 비로그인 상태에서
  카드에 `로그인 필요`가 표시되고 실행 링크가 `#/login`(로그인 화면)으로 안내됩니다. 기본값은 모든 프로젝트 로그인 불필요입니다.
- **운영 표기**: 모든 곳에 `bbojockstudio`만 사용합니다. 실명·연락처·개인 좌표·비밀 키 등 민감 정보는 넣지 않습니다.

## 구조

```
bbojockstudio-web/
├── index.html          # 모든 뷰(홈/소개/게임/영화·영상/앱·서비스/체험하기) + 메타·SEO·모달
├── styles.css          # 절제된 기업형 디자인 (딥네이비 · 1px 헤어라인 · 모노크롬)
├── app.js              # 해시 라우터 · 카드/상세 렌더 · 체험하기 포털 · Firebase Authentication 인증 · Firestore 공개 상태
├── data/
│   └── projects.js     # 프로젝트 14개 데이터 (카드·상세·링크의 단일 소스)
├── assets/             # 최적화된 로고·커버 이미지 (webp/png) · OG 커버 · 파비콘
├── robots.txt          # 모든 크롤러 허용 + sitemap 주소
├── sitemap.xml         # 사이트맵
├── _headers            # Cloudflare Pages 보안·캐시 헤더
├── _redirects          # (해시 라우팅이라 현재 규칙 없음 — 주석 참고)
├── firestore.rules     # Firestore 보안 규칙 사본 (Console에 게시한 내용과 동일)
└── README.md
```

## 로컬에서 확인

```bash
cd bbojockstudio-web
python3 -m http.server 8090
# http://127.0.0.1:8090/ 접속
```

## 연결된 라이브 프로젝트 (체험하기)

| 프로젝트 | 분야 | 상태 | 주소 |
| --- | --- | --- | --- |
| JEJU: MY REGION | 게임 | LIVE | https://jeju-my-region.bbojock.workers.dev/ |
| JEJU: BLACK TIDE | 게임 | LIVE | https://jeju-2.bbojock.workers.dev/ |
| AFTERLIGHT: ZERO HOUR | 게임 | LIVE | https://afterlight-zero-hour.bbojock.workers.dev/ |
| DEPOT | 게임 | LIVE | https://depot-fps.bbojock.workers.dev/ |
| ELDORIA | 게임 | COMING SOON (2027.02.25 출시 예정) | — (상세 카드) |
| GOAT RAMPAGE (염소 게임) | 게임 | LIVE | https://goatram.onrender.com/ |
| RIDGELINE | 게임 | LIVE | https://ridgeline-mtb.bbojock.workers.dev/ |
| Castle Defense | 게임 | LIVE | https://ndefense.pages.dev/ |
| WildRPG | 게임 | ARCHIVE | — (상세 카드) |
| 진즈키우기 | 게임 | COMING SOON | — (상세 카드) |
| 걸어서 오사카 속으로 | 영화·영상 | ARCHIVE | — (상세 카드) |
| EDURIX (에듀릭스) | 앱·서비스 | LIVE | https://srsedu.pages.dev/ |
| SCHUB | 앱·서비스 | LIVE | https://schub.pages.dev/ |
| Flight Log | 앱·서비스 | BETA | — (상세 카드, 비공개 베타) |

새 프로젝트를 추가하려면 `data/projects.js` 배열에 항목 하나를 추가하면 홈·분야별 페이지·체험하기에 자동으로 반영됩니다.
`url`은 `https://` 주소가 있을 때만 넣습니다(없으면 `null` → 상세 보기 카드로 표시).

## 로그인 · 체험하기 인증 (Firebase Authentication)

로그인·회원가입·로그아웃·세션 유지는 **Firebase Authentication(이메일/비밀번호)** 으로 처리합니다.

| 항목 | 값 |
| --- | --- |
| Firebase 프로젝트 | `bbojockstudio` (Spark 무료 요금제) — 다른 프로젝트와 완전히 분리 |
| 로그인 수단 | Authentication → 이메일/비밀번호 |
| 웹 앱 | `bbojockstudio-web` (`1:281509007176:web:787d97aaec787133946d7d`) |
| SDK | Firebase JS SDK v13.5.0 모듈식 ESM — `https://www.gstatic.com/firebasejs/13.5.0/` 에서 동적 import (빌드 도구 불필요) |
| 승인된 도메인 | `localhost` · `bbojockstudio.firebaseapp.com` · `bbojockstudio.web.app` · `bbojockstudio.pages.dev` |

- `app.js` 상단의 `FIREBASE_CONFIG`가 위 웹 앱의 공개 구성입니다. **Firebase 웹 `apiKey`는 앱을 식별하는 공개 값**이며 비밀 키가 아닙니다. 실제 보안은 Firebase Authentication(이메일/비밀번호 검증·ID 토큰 서명)과 **승인된 도메인** 설정이 담당합니다. 서비스 계정 키 같은 비밀 값은 코드에 넣지 않습니다.
- 회원가입은 `createUserWithEmailAndPassword` + `updateProfile(displayName)`, 로그인은 `signInWithEmailAndPassword`, 로그아웃은 `signOut`으로 처리합니다.
- `onAuthStateChanged`가 로그인 상태를 감지해 계정 배지/로그아웃 버튼과 `로그인 필수` 프로젝트의 실행 가능 여부를 즉시 바꿉니다. 체험하기 포털과 상단 `체험하기` 메뉴는 로그인 여부와 관계없이 항상 열려 있습니다. 로그인 상태는 브라우저(localStorage 지속성)에 유지되어 새로고침·재방문 후에도 이어집니다.
- 오류는 한국어로 안내합니다 — `auth/email-already-in-use`, `auth/invalid-credential`, `auth/weak-password`, `auth/invalid-email`, `auth/too-many-requests`, `auth/network-request-failed` 등.
- 다른 도메인을 추가로 붙일 때는 Firebase Console → Authentication → 설정 → **승인된 도메인**에 그 도메인을 추가하세요.
- 이전 버전의 로컬 데모 계정(`localStorage`의 `bbojockstudio.users.v1` · `bbojockstudio.session.v1`)은 첫 실행 때 자동으로 정리됩니다.
- 데이터베이스는 Cloud Firestore `(default)` 하나만 사용하며, 프로젝트 공개 상태 문서(`config/visibility`) 외의 경로는 규칙에서 모두 차단합니다(아래 참고).

## 공개 상태 · 관리자 ON/OFF (Cloud Firestore)

프로젝트 공개 상태는 Firestore 문서 **`config/visibility`** 하나로 관리합니다.

| 항목 | 값 |
| --- | --- |
| 데이터베이스 | Cloud Firestore `(default)` · `asia-northeast3` (서울) · Spark 무료 요금제 · 프로덕션 모드 |
| 문서 경로 | `config/visibility` |
| 보안 규칙 | 저장소의 `firestore.rules` (Firebase Console → Firestore → 규칙에 게시) |
| 읽기 | 누구나 (공개 읽기) |
| 쓰기 | 관리자 UID `lirGrNpjG6QEwmVf2jjXR6ZREtC3` 로그인 시에만 |

문서 구조:

```
config/visibility
├── hidden:       { [projectId]: true }   # 관리자가 직접 숨김 (공개 ON / 숨김 OFF 토글)
├── autoHidden:   { [projectId]: true }   # 하루 1회 URL 점검에서 자동으로 숨김
├── requireLogin: { [projectId]: true }   # 로그인해야만 실행 (로그인 필수 ON / OFF 토글, 기본 없음)
└── health:       { [projectId]: { ok: boolean, status: number|null, error: string|null, checkedAt: string } }
```

- **관리자 화면**: 관리자 UID로 로그인하면 상단에 `관리자` 표시가 붙고, `체험하기` 상단에 **`공개 상태 관리`** 패널(프로젝트별 `공개 ON / 숨김 OFF` · `로그인 필수 ON / OFF` 1클릭 전환)과 **`문제 있는 항목`** 패널(`autoHidden` 또는 `health[id].ok === false`인 프로젝트의 URL·HTTP 상태·오류·마지막 점검 시각 + `다시 공개(복구)` 버튼)이 나타납니다. 문제가 없으면 `URL 상태 정상 · 전체 라이브 점검됨`(또는 `자동 점검 대기 중`)을 표시합니다. 각 프로젝트 카드에도 같은 두 토글이 있습니다.
- **일반 방문자**: `hidden[id] === true` 또는 `autoHidden[id] === true`인 프로젝트는 홈 히어로 · 숫자 요약 · 대표 프로젝트 · 분야별 페이지 · 체험하기 · 상세 모달 어디에도 나오지 않습니다. 관리자에게는 흐리게 `HIDDEN / 숨김`으로 표시되어 다시 켤 수 있습니다. `requireLogin[id] === true`인 프로젝트는 숨기지 않고 보여 주되, 비로그인 상태에서는 카드에 `로그인 필요`를 표시하고 실행 링크(카드·히어로·상세 모달·푸터)를 누르면 외부 주소 대신 `#/login` 로그인 화면으로 안내합니다. 로그인하면 정상적으로 외부 주소가 열립니다.
- 공개 상태는 `onSnapshot`으로 실시간 반영되고, 저장은 바뀐 키만 `updateDoc` + `deleteField()` (점 표기 경로 `hidden.<id>` · `autoHidden.<id>` · `requireLogin.<id>` · `health.<id>`)로 즉시 기록됩니다. Firestore의 `setDoc(..., { merge: true })`는 중첩 map을 깊은 병합해서 map 안의 키를 지울 수 없기 때문입니다. 저장에 실패하면 화면을 되돌리고 안내합니다.
- Firestore를 읽지 못하는 환경(오프라인 등)에서는 숨김 없음(전체 공개)으로 안전하게 동작합니다.
- 관리자 계정은 공개 저장소에 이메일을 적지 않고 Firebase Auth **UID로만** 구분합니다.

## 배포 (Cloudflare Pages)

권장 프로젝트 이름: **`bbojockstudio`** → 주소 `https://bbojockstudio.pages.dev`

### 방법 A — Cloudflare 대시보드에서 GitHub 저장소 연결 (자동 배포)

1. https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git**
2. GitHub 저장소 `bbyojock/bbojockstudio` 선택 → 시작
3. 설정: Framework preset **None**, Build command **비움**, Build output directory **`/`** → **Save and Deploy**
4. 이후 `main` 브랜치에 푸시할 때마다 자동 재배포됩니다.

### 방법 B — wrangler로 직접 업로드 (Git 연동 없이 즉시 배포)

```bash
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... \
  npx wrangler pages deploy . --project-name=bbojockstudio --branch=main
```

첫 배포 시 프로젝트가 없으면 대시보드에서 `bbojockstudio` Pages 프로젝트를 먼저 만들거나 wrangler 안내에 따라 생성합니다.
`bbojockstudio.pages.dev` 주소가 발급되면 `index.html`의 canonical·OG 주소, `robots.txt`, `sitemap.xml`의 도메인이 `https://bbojockstudio.pages.dev/`와 일치하는지 확인하세요.

## SEO · 검색엔진 등록

`index.html`에 기본 SEO가 들어 있습니다.

- `<title>`, `<meta name="description">`, `<meta name="keywords">`, `<link rel="canonical">`
- Open Graph (`og:title`, `og:description`, `og:image`, `og:url`, `og:type=website`, `og:locale=ko_KR`) — OG 이미지 `assets/og-cover.png` (1200×630)
- Twitter/X 카드 (`summary_large_image`)
- JSON-LD `Organization` 구조화 데이터 (`bbojockstudio`, GitHub `bbyojock`)
- `robots.txt` (모든 크롤러 허용 + Sitemap), `sitemap.xml`
- 페이지 이동 시 라우터가 `title`과 `description`을 갱신

### Google Search Console · Naver Search Advisor 소유 확인

1. **Google Search Console** (https://search.google.com/search-console)
   - 속성 추가 → **URL 접두어** → `https://bbojockstudio.pages.dev/`
   - 확인 방법 **HTML 태그** → `<meta name="google-site-verification" content="...">` 복사
2. **Naver Search Advisor** (https://searchadvisor.naver.com)
   - 사이트 등록 → `https://bbojockstudio.pages.dev/`
   - 소유 확인 → **HTML 태그** → `<meta name="naver-site-verification" content="...">` 복사
3. `index.html` `<head>`의 주석 블록(`검색엔진 소유 확인 …`) 안에 있는 두 줄의 주석을 풀고 `content=""`에 발급 코드를 넣은 뒤 배포합니다.
4. Search Console → **Sitemaps**에 `sitemap.xml` 제출, Naver Search Advisor → 요청 → **사이트맵 제출**에 `https://bbojockstudio.pages.dev/sitemap.xml` 제출.
5. (Naver) 수집 요청 → `https://bbojockstudio.pages.dev/` 등록.

> 주의: 소유 확인 메타 태그는 사이트 주소(도메인)별로 발급됩니다. 나중에 `edurix` 등 다른 사이트를 등록할 때는 그 사이트의 주소로 따로 발급받아 그 사이트 `<head>`에 넣습니다.

## 개인정보 원칙

- 공개 저장소·사이트 어디에도 실명, 전화번호, 학교명, 개인 이메일, API 키, 개인 여행 좌표를 넣지 않습니다.
- 운영자 표기는 전부 `bbojockstudio`입니다.
- 비밀 값은 코드가 아니라 Cloudflare 시크릿(환경 변수)으로만 관리합니다.

© 2026 bbojockstudio. All rights reserved.
