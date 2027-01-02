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
    id: 'jeju-my-region',
    category: 'game',
    title: 'JEJU: MY REGION',
    subtitle: '제주 전역 73×41 km 1:1 오픈월드 — 배틀로얄·팀전·자유탐험·차량·낮/밤/날씨',
    status: 'LIVE',
    meta: '제주 전역 73×41 km 실제 축척 · 배틀로얄 최대 10인 · 1대1·2대2·3대3·2대2대2 · 자유 탐험 · 차량 · 낮/밤/날씨',
    url: 'https://jeju-my-region.bbojock.workers.dev/',
    image: 'assets/jeju-my-region.webp',
    imageAlt: 'JEJU: MY REGION 키아트 — 한라산과 현무암 해안을 배경으로 해안도로를 따라 이동하는 전술 분대와 군용 차량',
    featured: true,
    tags: ['FPS', '배틀로얄', '오픈월드', '3D', 'WebGL', '멀티플레이', '차량', '제주'],
    summary: '제주 전역(동서 약 73 km, 남북 약 41 km)을 실제 고도·토지·도로 자료로 1:1 옮긴 브라우저 3D 오픈월드 전투 게임. 배틀로얄·팀전·자유 탐험·커스텀 매치를 AI 장병과 함께 즐기고, 낮과 밤·날씨가 변하는 제주를 걷고 차량으로 달립니다.',
    details: [
      '1:1 제주 전역 — Copernicus DEM 30 m 고도와 Sentinel-2 위성색, 실제 도로 선형으로 동서 약 73 km·남북 약 41 km를 옮겼습니다. 성산일출봉·주상절리·한라산 정상부·성읍민속마을 등 지역과 명소를 지도(M)에서 골라 순간이동할 수 있습니다.',
      '게임 모드 — 최대 10인 배틀로얄(좁아지는 작전구역·장비 줍기), 1대1·2대2·3대3·2대2대2 라운드제 팀전, 자유 탐험, 팀 수·점수·시간·날씨·시각을 정하는 커스텀 매치. 빈자리는 AI 장병이 채우고 관전과 90초 이내 재접속을 지원합니다.',
      '전투와 이동 — 1인칭·3인칭 전환(V), 앉기(C)·점프, K2C1·K5·M9·K413·수류탄·응급처치, 차량 탑승·하차(G). 발사 속도·피해·이동은 서버가 검증합니다.',
      '날씨와 시간 — 실시간 낮/밤과 맑음·구름 많음·비·폭풍우·짙은 안개, 절차적으로 만든 건물·식생·도로 지형.',
      '조작 — WASD 이동 · Shift 달리기 · C 앉기 · Space 점프 · 좌클릭 발사 · 우클릭 조준 · R 재장전 · F 줍기 · Q 수류탄 · H 응급처치 · 1~5 무기 · V 시점 · G 차량 · M 지도 · Tab 전적 · Enter 채팅 · Esc 일시정지. 데스크톱 Chrome/Edge(WebGL2) 권장.'
    ]
  },
  {
    id: 'jeju2',
    category: 'game',
    title: 'JEJU: BLACK TIDE',
    subtitle: '제주도 전역 3D 오픈월드 — 3인칭 캐릭터·1인칭 운전석·성산 건물·배틀로얄 멀티플레이',
    status: 'LIVE',
    meta: '제주·우도 전역 · 3인칭 캐릭터·디지털 위장복 · 1인칭 운전석 · 성산 건물 25,459개 · 운송 31종 · 최대 10인 멀티',
    url: 'https://jeju-2.bbojock.workers.dev/',
    image: 'assets/jeju-black-tide.webp',
    imageAlt: 'JEJU: BLACK TIDE 키아트 — 위장복과 배낭을 갖춘 병사가 노을 진 성산일출봉과 성산항 바다를 내려다보는 모습',
    featured: true,
    tags: ['FPS', '배틀로얄', '오픈월드', '3D', 'WebGL', '3인칭 캐릭터', '멀티플레이', '제주'],
    summary: '제주도 전역을 실제 지형·해안선·위성영상으로 재현한 브라우저 3D 오픈월드. 3.0 업데이트에서 디지털 위장복을 입은 3인칭 캐릭터로 걷고 앉고 엎드리며, 차량·헬기·선박의 1인칭 운전석에서 실제 속도계와 핸들을 조작합니다.',
    details: [
      '3인칭 캐릭터 — 자유 탐험에서 V로 시점을 바꾸면 디지털 위장복·헬멧·헤드셋·전술조끼·배낭을 갖춘 관절 캐릭터가 이동·조준·재장전·탑승 동작을 합니다. C 앉기 · Z 엎드리기, Tab에서 Backpack을 장착하면 가방 크기와 수납 한도가 바뀝니다.',
      '1인칭 운전석 — 탑승 후 V를 누르면 운전석으로 전환. 실제 이동 속도를 가리키는 속도계와 입력에 맞춰 움직이는 핸들·조향 장치, 차량별 계기판(승용차·K151·K2·KUH-1 등)이 함께 움직입니다.',
      '건물과 항구 — 성산의 건물 외곽선 25,459개와 층별 창문·처마·배수관, 성산항 여객선 탑승구·부두, 우도 등대 외관을 새로 다듬었습니다. AWS Terrain Tiles 고도 격자와 OpenStreetMap·Sentinel-2 영상으로 만든 제주·우도 전역 월드.',
      '게임 모드와 멀티플레이 — 프리 로밍, 배틀 로얄(솔로 10 · 듀오 5팀 · 트리오 4팀 · 5인조 2팀), 1v1·2v2·2v2v2·3v3, 커스텀 매치(2~10인). 운송 31종(도로·해상·항공)과 드론, 성산↔천진 약 2.64km 페리, 방 코드 6자리 멀티플레이.',
      'WASD 이동 · Shift 질주 · C 앉기 · Z 엎드리기 · V 시점 전환(3인칭·운전석) · E 상호작용·탑승 · Tab 인벤토리 · M 지도 · T 운송 수단 · B 드론 · G 비행 · 좌클릭 사격 · 우클릭 조준 · R 재장전. 데스크톱 Chrome/Edge(WebGL 2) 권장.'
    ]
  },
  {
    id: 'afterlight',
    category: 'game',
    title: 'AFTERLIGHT: ZERO HOUR',
    subtitle: '6개 구역 + 사격 훈련장 브라우저 FPS — 라이트맵·온라인 대전',
    status: 'LIVE',
    meta: '6개 구역 100×100 m · 사격 훈련장 · 온라인 계정·방·친구·리플레이 · 오프라인 봇전',
    url: 'https://afterlight-zero-hour.bbojock.workers.dev/',
    image: 'assets/afterlight.webp',
    imageAlt: 'AFTERLIGHT: ZERO HOUR 키아트 — 빛이 드는 수영장과 총을 든 병사',
    featured: true,
    tags: ['FPS', '온라인', '3D', 'WebGL', '라이트맵', '배틀로얄'],
    summary: '라이트맵과 PBR 재질로 구워낸 6개 구역(수영장·병원·산업 단지·폐허 시가지·숲·공항)과 사격 훈련장을 무대로 하는 브라우저 FPS. 온라인 계정·비공개 방·친구 초대·리플레이까지 모두 동작합니다.',
    details: [
      '6개 구역 100 × 100 m + 56 m 사격 훈련장. C++ 레이트레이서로 구워낸 라이트맵·프로브, PBR 재질, 반사·굴절 수면, 조건별 태양 광선.',
      '게임 모드 — 프리포올 · 팀 데스매치 · 제거전 · 점령전 · 배틀 로얄 · 훈련장. 오프라인 봇 난이도 4단계(초급·보통·고급·전문), 최대 12인.',
      '온라인 — 계정 로그인, 공개 매칭, 비공개 방 코드, 친구 요청·초대(2분 유효), 10초 맵 투표, 전적·크레딧·레이팅. Cloudflare Workers + Durable Objects 권위 서버.',
      '무기 40종(10계열)과 장비·소모품, 20초 리플레이 다시 보기·JSON 내보내기, 사진 모드(자유 카메라·심도·노출), 오프라인 맵 전체 캐시.',
      'WASD 이동 · Shift 달리기 · Space 점프·기어오르기 · 좌클릭 사격 · 우클릭 조준 · R 재장전 · 1~3 무기 · P 사진 모드 · L 손전등 · Esc 메뉴. 데스크톱 키보드·마우스와 WebGL 2가 필요합니다.'
    ]
  },
  {
    id: 'depot',
    category: 'game',
    title: 'DEPOT',
    subtitle: '브라우저 1v1 / 2v2 온라인 FPS — 햇빛 드는 창고 아레나',
    status: 'LIVE',
    meta: '온라인 1v1 · 2v2 · 방 코드 · 전적 · 오프라인 봇전 · 5라운드 선승',
    url: 'https://depot-fps.bbojock.workers.dev/',
    image: 'assets/depot.webp',
    imageAlt: 'DEPOT 플레이 화면 — 햇빛이 드는 창고 아레나와 권총, 컨테이너와 웅덩이',
    featured: true,
    tags: ['FPS', '1v1', '2v2', '온라인', '3D', 'WebGL', '라이트맵'],
    summary: '경로 추적 라이트맵과 PBR 텍스처로 구워낸 햇빛 드는 창고 아레나의 브라우저 1v1·2v2 FPS. 온라인 빠른 대전·방 코드·전적과 오프라인 봇전이 모두 동작합니다.',
    details: [
      'C++ CPU 패스트레이서로 구워낸 9.4MB 라이트맵과 앰비언트 프로브, 절차 생성 PBR 텍스처(법선·러프니스·AO)를 WebGL 2 셰이더로 렌더링.',
      '온라인 1v1·2v2 빠른 대전, 5자리 방 코드로 친구와 대전, 전적(리더보드) — Cloudflare Workers + Durable Objects 권위 서버로 실시간 동기화.',
      '오프라인 1v1 · 2v2 봇전도 바로 가능. 5라운드 선승, 봇 난이도 3단계(쉬움·보통·어려움), 그래픽 품질 4단계(낮음·중간·높음·최상).',
      '40×28 m 창고 아레나 — 컨테이너·크레이트·드럼통 엄폐물, 천창에서 쏟아지는 햇빛과 웅덩이 반사, 탄착 흔적과 히트 마커.',
      'WASD 이동 · Space 점프 · Shift 걷기 · 좌클릭 사격 · 우클릭 조준 · R 재장전 · Tab 점수판 · Esc 메뉴.'
    ]
  },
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
    id: 'ndefense',
    category: 'game',
    title: 'Castle Defense',
    subtitle: '픽셀아트 성 지키기 디펜스 액션',
    status: 'LIVE',
    meta: '32 스테이지 · 6개 지역 · PC·모바일 웹',
    url: 'https://ndefense.pages.dev/',
    image: 'assets/ndefense.webp',
    imageAlt: 'Castle Defense 메인 화면 — 픽셀아트 성과 게임 메뉴',
    featured: true,
    tags: ['픽셀아트', '디펜스', '액션', '멀티플레이', '웹'],
    summary: '무너진 왕국의 마지막 성벽을 지키는 픽셀아트 성 디펜스 액션. 영웅을 조종하고 용병·포탑·함정을 배치해 몰려오는 적을 막아냅니다.',
    details: [
      '영웅 5개 직업 — 용사 · 레인저 · 마법사 · 성기사 · 도적. 직업마다 고유 스킬과 승급 단계가 있습니다.',
      '스테이지 32개, 초원 왕국 · 어둠의 숲 · 얼어붙은 성채 · 마왕의 영역 · 신선계 · 용궁 6개 지역. 스테이지마다 난이도와 웨이브 구성이 다릅니다.',
      '고블린 · 오크 · 오우거 킹 · 해골 병사부터 지역 보스와 마왕까지, 웨이브를 막아내면 보상과 별을 받습니다.',
      '용병 고용, 포탑 · 바리케이드 · 가시 함정 설치와 업그레이드, 웨이브 사이 강화.',
      '유물·용병 카드 뽑기와 강화, 무한 모드, 친구와 방 코드로 연결하는 1:1 멀티플레이 대전, AI 연습 대전.',
      'WASD/방향키 이동, Q·E·R 스킬, 1·2·3 고용, Z·X·C 설치, Space 웨이브 시작. 모바일은 드래그 이동과 터치 버튼 조작.'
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
