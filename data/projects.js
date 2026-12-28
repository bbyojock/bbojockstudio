/* bbojockstudio — 프로젝트 데이터
 * 사이트의 모든 카드·상세 정보는 이 파일 하나에서 관리합니다.
 * 새 프로젝트를 추가하려면 아래 배열에 항목을 하나 더 넣으면 됩니다.
 * - category: 'game' | 'film' | 'app'
 * - status:   'LIVE' | 'COMING SOON' | 'BETA' | 'ARCHIVE' | 'TRAILER'
 * - url:      실제 외부 주소가 있을 때만 https://... (없으면 null → 상세 보기 카드)
 */
window.BBOJOCK_PROJECTS = [
  /* ───────────── GAMES ───────────── */
  {
    id: 'eldoria',
    category: 'game',
    title: 'ELDORIA',
    subtitle: '3D 오픈월드 액션 RPG',
    status: 'COMING SOON',
    meta: '2027.02.25 출시 예정 · Steam',
    url: null,
    image: 'assets/eldoria-keyart.webp',
    imageAlt: 'ELDORIA 공식 키아트 — 2027년 2월 25일 출시',
    featured: true,
    tags: ['3D', '오픈월드', '액션 RPG', 'WebGL'],
    summary: '종족과 무기, 원소 스킬과 대형 보스전을 갖춘 3D 오픈월드 액션 RPG. 2027년 2월 25일 출시를 준비하고 있습니다.',
    details: [
      '종족: 용족 · 엘프 · 수인 · 뱀파이어 · 드워프 · 언데드 — 종족마다 고유 능력치 보정과 낮·밤 특성이 다릅니다.',
      '무기: 검 · 대검 · 창 · 단검 · 지팡이 · 활 · 마도구 7계열.',
      '스킬: 화염 · 빙결 · 성광 · 암흑 · 질풍 5계열과 계열별 궁극기(적룡 개벽, 혹한의 영역, 천벌의 기둥, 흑월 강림, 천뢰 폭풍 등).',
      '지역: 발할라, 미드가르드 캠퍼스, 크로노스 구역 등 오픈월드 필드와 던전, 보스.',
      '날씨와 시간대(낮·황혼·야간, 폭우·폭설 등)가 전투와 분위기에 반영됩니다.'
    ]
  },
  {
    id: 'goatrampage',
    category: 'game',
    title: 'GOAT RAMPAGE',
    subtitle: '2D 픽셀아트 염소 격투 & 오픈월드 액션',
    status: 'LIVE',
    meta: 'PC · 모바일 크로스플레이',
    url: 'https://goatram.onrender.com/',
    image: 'assets/goatram.webp',
    imageAlt: 'GOAT RAMPAGE 메인 메뉴 화면',
    featured: true,
    tags: ['2D 픽셀아트', '격투', '오픈월드', '실시간 멀티'],
    summary: '픽셀아트 염소들이 싸우는 2D 격투·오픈월드 액션 게임. 스토리 모드부터 실시간 1v1 온라인 멀티까지 지원합니다.',
    details: [
      'STORY MODE — 5개 지역 자유 이동, NPC 퀘스트, 야생·보스전, 캐릭터 해금.',
      'VERSUS CPU — 99초 3판 2선승제, 6종 염소 선택, AI 난이도 대전.',
      'ONLINE 1v1 VERSUS — Quick · Ranked · Friendly · Private Room 실시간 멀티.',
      'LOCAL 2P VERSUS — 한 기기에서 1P vs 2P 실시간 대전.',
      '월드맵 · 프로필 · 전적 · 계정 로그인 · 환경 설정.'
    ]
  },
  {
    id: 'ridgeline',
    category: 'game',
    title: 'RIDGELINE',
    subtitle: '웹 3D MTB 다운힐 게임 — 황혼의 능선',
    status: 'LIVE',
    meta: '6개 코스 · 12.51km · 최고 150km/h',
    url: 'https://ridgeline-mtb.bbojock.workers.dev/',
    image: 'assets/ridgeline.webp',
    imageAlt: 'RIDGELINE 메인 화면 — 노을 지는 능선과 자전거 핸들바',
    featured: true,
    tags: ['MTB', '다운힐', '3D', 'WebGL', '고스트'],
    summary: '노을과 능선을 가르는 3D MTB 다운힐 웹 게임. 1인칭 핸들바 시점으로 6개 바이옴 코스를 내려갑니다.',
    details: [
      '6개 코스: 01 RIDGELINE · 02 FOREST · 03 ROCKY MOUNTAIN · 04 ALPINE · 05 SNOW MOUNTAIN · 06 CANYON.',
      '코스 정보: 길이 12.51km, 고도차 1,803m, 최고 속도 150km/h.',
      '1인칭 핸들바 시점, 풀서스펜션 자전거 모델링, 앞 포크·뒤 쇼크 게이지.',
      '체력·지구력·내구도, 가방 수집, 다음 산장까지의 거리 HUD.',
      '고스트 주행과 조향 보조, 멀티플레이 버튼.'
    ]
  },
  {
    id: 'tact',
    category: 'game',
    title: 'tact',
    subtitle: 'REALISTIC TACTICAL BR — 극사실 발리스틱 FPS',
    status: 'LIVE',
    meta: 'C++ WASM · Cloudflare Multiplayer',
    url: 'https://tact.bbojock.workers.dev/',
    image: 'assets/tact.webp',
    imageAlt: 'tact 인게임 화면 — 도심 맵과 1인칭 총기',
    featured: true,
    tags: ['C++ WASM', '발리스틱', 'FPS', '배틀로얄', 'Cloudflare'],
    summary: 'C++ WASM 탄도 엔진으로 구동되는 극사실주의 배틀로얄 FPS. Cloudflare Workers 멀티플레이와 오프라인 AI 봇을 지원합니다.',
    details: [
      '모드: 배틀 로얄(16인 자유전), 팀 데스매치(4v4·6v6), 1v1 결투(라운드제), 커스텀 매치.',
      '무기: M4A1 · AKM · MP5A3 · MK14 EBR · M249 · M24 · 권총 · 전투 단검 · 60mm 박격포 등.',
      'C++로 컴파일한 WASM 탄도 엔진 — 외부 탄도, 공기 밀도, 측풍, 스핀 드리프트, 반동·총구 앙등, 탄피 바운스.',
      '오퍼레이터 커스터마이즈(위장복 색, 복면, 헬멧·조끼 스타일), 시간대·조명 선택, 봇 난이도.',
      'PC·모바일 터치 조작, FPS 감도 설정, 전체화면.'
    ]
  },
  {
    id: 'wildrpg',
    category: 'game',
    title: 'WildRPG',
    subtitle: '마인크래프트 베드락 야생 서버 애드온',
    status: 'ARCHIVE',
    meta: 'Bedrock 1.21 · v3.1.1',
    url: null,
    image: null,
    tags: ['Minecraft Bedrock', '애드온', 'RPG', '스마트폰 UI'],
    summary: '“야생이 지루하다”는 말에서 출발한 마인크래프트 베드락 서버용 RPG 애드온. 직업·보스·차원·스마트폰 UI를 한 묶음으로 넣었습니다.',
    details: [
      '메인 로비와 3차원 포탈, 직업 4종, 보스 3종, 상점, 영역 보호석·경보 토템.',
      'v2 — 아이폰 다크 글래스 스마트폰 UI, 서버 화폐, 3D 보스/NPC와 2페이즈 스킬, 성좌 갑옷 4종.',
      'v3 — 6차원·6보스(빙결의 여왕, 태고의 수호수, 강철 거신 등), 무한의 시련 탑, 돌발 이벤트·일일 퀘스트, 장비 강화(+1~+10)·가챠·주사위.',
      'v3.1 — 반응형 스마트폰 UI, 다이나믹 아일랜드, 128×128 iOS 아이콘, 기본템 재발급.',
      '설치: /function setup_all 실행, 스마트폰은 /give @s wildrpg:smartphone.'
    ]
  },
  {
    id: 'jinju',
    category: 'game',
    title: '진즈키우기',
    subtitle: '3D 오픈월드 파쿠르 액션',
    status: 'COMING SOON',
    meta: '개발 중 · 통합 개발 지시서 완성',
    url: null,
    image: null,
    tags: ['3D', '오픈월드', '파쿠르', '모바일 웹'],
    summary: '하얀 진주가 네온 도시의 옥상과 고가도로를 구르며 S랭크를 향하는 3D 오픈월드 파쿠르 게임.',
    details: [
      '4단계 서사 아크(욕망 → 성장 → 공허함 → 돌아보기)와 선대진주 설정.',
      '가속 부스트와 콤보 중심의 파쿠르 액션, 모바일 웹 지원 목표.',
      '오리지널 주제곡과 엔딩 크레딧곡, Web Audio API 사운드.',
      '단일 HTML 빌드 기준 출시 수준 통합 개발 지시서 작성 완료.'
    ]
  },

  /* ───────────── FILMS ───────────── */
  {
    id: 'dangeum',
    category: 'film',
    title: '단금(鍛金)',
    subtitle: '6부작 AI 사극 드라마',
    status: 'ARCHIVE',
    meta: '전 6화 완결 · 유튜브 《나잇릴 (NightReel)》',
    url: null,
    image: 'assets/dangeum.webp',
    imageAlt: '《단금》 제6화 최종화 썸네일',
    featured: true,
    tags: ['사극', 'AI 드라마', '6부작', '유튜브'],
    summary: '“쇠를 달구어 두드려 단련한다.” 조선시대 대장간을 무대로 스스로의 운명을 벼려내는 최조이의 6부작 사극.',
    details: [
      '원작 《콩쥐팥쥐》를 대장간과 조선시대 엔지니어의 시선으로 각색한 AI 제작 사극 드라마.',
      '주인공 최조이, 팥쥐 임지희. 인물 레퍼런스를 고정해 전 화 일관성을 유지.',
      '전 6화 완결 — 1화 8분, 최종화 〈쇠를 벼리듯, 팔자를 벼리다〉 12분 42초.',
      '켄 번즈 모션, 명조체 자막, 사극 BGM·효과음 16종, AI 더빙.',
      '유튜브 채널 《나잇릴 (NightReel)》 연재.'
    ]
  },
  {
    id: 'osaka',
    category: 'film',
    title: '걸어서 오사카 속으로',
    subtitle: '여행 다큐멘터리 — 제1일차',
    status: 'ARCHIVE',
    meta: '4분 21초 · 1080p',
    url: null,
    image: 'assets/osaka.webp',
    imageAlt: '걸어서 오사카 속으로 제1일차 타이틀 화면',
    tags: ['다큐멘터리', '여행', '오사카', '4분'],
    summary: '〈걸어서 세계속으로〉풍으로 만든 여행 다큐멘터리. 제1일차 인천에서 우메다까지의 하루를 담았습니다.',
    details: [
      '2026년 12월 23일, 인천에서 간사이 국제공항을 거쳐 우메다까지의 제1일차 여정.',
      '여행 중 촬영한 사진 30장과 영상 3개, 오프닝 영상을 편집.',
      '최종 러닝타임 4분 21초, 1080p.',
      '내레이션·자막·배경음악 포함.'
    ]
  },
  {
    id: 'namsan',
    category: 'film',
    title: '남산',
    subtitle: '공포 단편 영화',
    status: 'ARCHIVE',
    meta: '3분 00초 · 1920×1080 · 24fps',
    url: null,
    image: 'assets/namsan.webp',
    imageAlt: '공포 단편 《남산》 포스터 — 어두운 지하 통로와 세 인물',
    tags: ['공포', '단편영화', '3분', 'AI 더빙'],
    summary: '1980년, 이 건물 지하에서 사람들이 사라졌다. 오래된 기록과 야간 촬영을 엮은 3분 공포 단편.',
    details: [
      '독재정부 시절 남산 안기부 고문으로 죽은 원혼들과 야간 기록 촬영을 나온 조연출의 이야기.',
      '러닝타임 3분 00초, 1920×1080, 24fps.',
      '실시간·더빙·효과음·BGM, 점프스케어 컷 편집.',
      '엔딩 크레딧: bbojockstudio · 2026.'
    ]
  },

  /* ───────────── APPS ───────────── */
  {
    id: 'edurix',
    category: 'app',
    title: 'EDURIX (에듀릭스)',
    subtitle: '교사를 위한 1초 출결·나이스(NEIS) 대조 학급 관리',
    status: 'LIVE',
    meta: 'React · Firebase · Cloudflare Workers',
    url: 'https://srsedu.pages.dev/',
    image: 'assets/edurix.webp',
    imageAlt: 'EDURIX 랜딩 페이지 화면',
    featured: true,
    tags: ['교육', '출결', 'NEIS', 'React', 'Firebase'],
    summary: '조·종례 1초 출결부터 학교 양식 누계표 엑셀, 나이스 출결 대조까지 한곳에서 처리하는 교사용 학급 관리 플랫폼.',
    details: [
      '학급 생성 → 학생 등록(엑셀 일괄) → 조·종례에 이름을 눌러 1초 지각·출결 기록.',
      '월별 통계, 지각왕 도감(커스텀 칭호 15종), 보고서, 학교 제출용 출결 누계표 엑셀.',
      '공동 관리와 초대 코드 5장, 초대 보상, JSON 백업.',
      '학생 이름·메모 AES-GCM 암호화.',
      'EDURIX AI — 교사용 AI 도우미(크레딧제).'
    ]
  },
  {
    id: 'schub',
    category: 'app',
    title: 'SCHUB',
    subtitle: '학생회 전용 AI 업무 워크스페이스',
    status: 'LIVE',
    meta: 'React · Firebase · Cloudflare Workers',
    url: 'https://schub.pages.dev/',
    image: 'assets/schub.webp',
    imageAlt: 'SCHUB 로그인 화면',
    featured: true,
    tags: ['학생회', 'AI', '문서 자동화', 'Firebase', 'Cloudflare'],
    summary: '학생회 행사 준비 물품 검색부터 문서 작성·이력 관리까지 한곳에서. “학생회 전용 챗지피티”를 목표로 만든 업무 웹앱.',
    details: [
      '쿠팡·G마켓·네이버 등 지정 쇼핑몰에서 조건에 맞는 물품을 AI로 검색.',
      '조직·권한 관리(최초 생성자가 관리자), Google·이메일 로그인.',
      'xlsx·docx·pptx 문서 생성과 다운로드, HTML 미리보기, Python 실행, PDF·XLSX 첨부 요약.',
      '조직별 대화 스레드 저장과 선택지형 UI.',
      '운영: bbojockstudio · 이용약관·개인정보처리방침 게시.'
    ]
  },
  {
    id: 'flightlog',
    category: 'app',
    title: 'Flight Log',
    subtitle: '비행 경로 기록 웹앱',
    status: 'BETA',
    meta: 'Leaflet · 로컬 저장 · 비공개 베타',
    url: null,
    image: null,
    tags: ['지도', '항공', '기록', 'Leaflet'],
    summary: '출도착·웨이포인트를 기록하고 지도 위에 비행 경로를 그려 주는 개인 기록용 웹앱. 현재 공개 배포 전 베타 단계입니다.',
    details: [
      '편명·출발/도착 공항·좌표를 입력해 비행 세션별 경로 기록.',
      'Leaflet 지도 위 경로선, 웨이포인트 라벨, 거리·고도 계산.',
      '브라우저 로컬 저장과 JSON 가져오기·내보내기.',
      '개인 기록 데이터는 공개하지 않으며, 공개 데모 버전을 준비 중입니다.'
    ]
  }
];
