# bbojockstudio — 공식 스튜디오 웹사이트

`bbojockstudio`(게임 · 영화·영상 · 웹 서비스 제작 스튜디오)의 공식 웹사이트입니다.
빌드 도구 없이 동작하는 순수 정적 사이트(HTML + CSS + JS)이며, Cloudflare Pages에 그대로 올려 사용합니다.

- **공개 사이트**: 홈 · 소개 · 게임 · 영화·영상 · 앱·서비스
- **로그인 후**: 상단 메뉴에 **체험하기**가 열리고, 카테고리별(전체 / 게임 / 영화·영상 / 앱·서비스)로
  모든 프로젝트를 한곳에서 실행할 수 있는 **Experience Portal**이 열립니다.
- **운영 표기**: 모든 곳에 `bbojockstudio`만 사용합니다. 실명·연락처·개인 좌표·비밀 키 등 민감 정보는 넣지 않습니다.

## 구조

```
bbojockstudio-web/
├── index.html          # 모든 뷰(홈/소개/게임/영화·영상/앱·서비스/체험하기/로그인 게이트) + 메타·SEO·모달
├── styles.css          # 절제된 기업형 디자인 (딥네이비 · 1px 헤어라인 · 모노크롬)
├── app.js              # 해시 라우터 · 카드/상세 렌더 · 체험하기 포털 · 로컬 계정 인증
├── data/
│   └── projects.js     # 프로젝트 12개 데이터 (카드·상세·링크의 단일 소스)
├── assets/             # 최적화된 로고·커버 이미지 (webp/png) · OG 커버 · 파비콘
├── robots.txt          # 모든 크롤러 허용 + sitemap 주소
├── sitemap.xml         # 사이트맵
├── _headers            # Cloudflare Pages 보안·캐시 헤더
├── _redirects          # (해시 라우팅이라 현재 규칙 없음 — 주석 참고)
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
| ELDORIA | 게임 | COMING SOON (2027.02.25 출시 예정) | — (상세 카드) |
| GOAT RAMPAGE (염소 게임) | 게임 | LIVE | https://goatram.onrender.com/ |
| RIDGELINE | 게임 | LIVE | https://ridgeline-mtb.bbojock.workers.dev/ |
| tact | 게임 | LIVE | https://tact.bbojock.workers.dev/ |
| WildRPG | 게임 | ARCHIVE | — (상세 카드) |
| 진즈키우기 | 게임 | COMING SOON | — (상세 카드) |
| 단금(鍛金) | 영화·영상 | ARCHIVE | — (상세 카드 · 유튜브 《나잇릴 (NightReel)》) |
| 걸어서 오사카 속으로 | 영화·영상 | ARCHIVE | — (상세 카드) |
| 남산 | 영화·영상 | ARCHIVE | — (상세 카드) |
| EDURIX (에듀릭스) | 앱·서비스 | LIVE | https://srsedu.pages.dev/ |
| SCHUB | 앱·서비스 | LIVE | https://schub.pages.dev/ |
| Flight Log | 앱·서비스 | BETA | — (상세 카드, 비공개 베타) |

새 프로젝트를 추가하려면 `data/projects.js` 배열에 항목 하나를 추가하면 홈·분야별 페이지·체험하기에 자동으로 반영됩니다.
`url`은 `https://` 주소가 있을 때만 넣습니다(없으면 `null` → 상세 보기 카드로 표시).

## 로그인 · 체험하기 인증 안내 (중요)

이 저장소는 정적 사이트이므로 **현재 로그인은 브라우저(localStorage)에만 저장되는 로컬 계정**입니다.

- 회원가입 시 비밀번호는 Web Crypto **PBKDF2-SHA-256** (랜덤 16바이트 salt, 120,000회)으로 해시해 이 기기에만 저장합니다.
- 입력한 이메일·비밀번호는 서버로 전송되지 않으며, 계정은 **그 브라우저에만** 존재합니다(다른 기기·브라우저에서는 다시 가입 필요).
- 세션은 `localStorage`에 저장되고, 로그인 상태일 때만 상단 메뉴에 `체험하기`가 나타납니다. 로그아웃하면 즉시 사라집니다.
- 이 화면은 "회원 전용 포털"의 동작·UX 데모이며, 서버 측 보안(실제 계정 검증·권한)이 아닙니다. 민감한 유료 콘텐츠 보호용으로 쓰지 마세요.

### 실제 인증 서버로 업그레이드

`app.js` 상단의 `AUTH_ENDPOINT`를 서버 주소로 바꾸면 됩니다(예: Cloudflare Workers + D1, Firebase Auth).

```js
var AUTH_ENDPOINT = null; // → 'https://auth.example.workers.dev' 등
```

서버가 아래 계약대로 응답하면 로그인·회원가입·로그아웃·세션 복원이 그대로 연동됩니다.

- `POST {AUTH_ENDPOINT}/signup` — body `{email, password, name}` → `200 {user:{email, name}}`
- `POST {AUTH_ENDPOINT}/login` — body `{email, password}` → `200 {user:{email, name}}`
- `POST {AUTH_ENDPOINT}/logout` → `200 {}`
- `GET {AUTH_ENDPOINT}/me` — 세션 쿠키 기준 → `200 {user:{email, name}}`

비밀번호 해시·세션 발급·rate limit·이메일 인증은 서버(Workers/D1 등)에서 처리하고, 비밀 키는 Cloudflare 시크릿으로만 보관하세요.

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
