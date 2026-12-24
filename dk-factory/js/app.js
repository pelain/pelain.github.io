/* ==========================================================================
   DK Factory · 작은 밤 공방 — 공개 웹 포털 앱
   순수 바닐라 JS + 해시 라우터. 빌드 도구가 필요 없습니다.
   ========================================================================== */
(function () {
  'use strict';

  // ---------------------------------------------------------------- 앱 4종 소개
  var APPS = [
    {
      key: 'watermarble',
      name: '물방울 알림',
      en: 'WaterMarble',
      sub: '알림을 물방울로',
      pkg: 'com.watermarble.droplet',
      tagline: '새 알림이 화면 맨 위에 물방울로 맺혀요',
      store: 'https://play.google.com/store/apps/details?id=com.watermarble.droplet',
      icon: 'assets/apps/watermarble.png',
      desc: '새로 도착한 알림을 화면 맨 위에 매달린 물방울로 바꿔 주는 알림 앱입니다. 물방울 안의 아이콘만 보고도 어느 앱에서 왔는지 알 수 있고, 궁금할 때만 열어 보면 됩니다.',
      features: [
        '한 번 누르면 물방울이 출렁이고, 길게 누르면 알림 제목과 내용이 펼쳐져요',
        '아래로 끌어내리면 물방울이 터지며 그 알림이 삭제돼요 (상단바에서도 함께)',
        '기울기 반응과 흘러내리는 속도를 조절할 수 있어요',
        '같은 앱의 알림은 물방울 하나로 합치고 개수 배지를 붙여요 (프리미엄)',
        '앱별로 표시 안 함 / 선택한 앱만 표시, 시스템·미디어·진행 중 알림 개별 선택',
        '한국어 · English 지원'
      ],
      privacy: '읽은 알림은 물방울을 그리는 데에만 쓰이고 기기 밖으로 나가지 않습니다. 서버로 전송하거나 저장하지 않으며, 개발자도 여러분의 알림을 볼 수 없습니다.',
      note: '알림 접근 권한과 다른 앱 위에 표시 권한은 설치 후 앱 안에서 직접 켜 주셔야 합니다. 무료 버전에는 광고가 표시되고, 프리미엄(정기 구독·이용권·평생 이용권)에서 광고 제거와 잠금 해제 기능을 쓸 수 있습니다.'
    },
    {
      key: 'gilwiro',
      name: '길위로',
      en: 'Gilwiro',
      sub: '하루 기록, 지도 위의 일기',
      pkg: 'com.gilwiro.app',
      tagline: '걸은 길 위에 사진·쓴 돈·들은 노래를 모아, 오늘 하루를 지도 위의 일기로 남겨요',
      store: 'https://play.google.com/store/apps/details?id=com.gilwiro.app',
      icon: 'assets/apps/gilwiro.png',
      desc: '하루 동안 지나온 길을 지도에 그리고, 그 길 위에 그날 찍은 사진, 카드로 쓴 돈, 들은 노래를 시간 순서대로 얹어 보여 주는 하루 기록 앱입니다. 따로 적지 않아도 하루가 저절로 일기가 됩니다.',
      features: [
        '하루 동안 이동한 경로를 자동으로 기록해 지도에 그려요. 시간 막대를 밀면 그 시각의 위치와 행동을 따라가 볼 수 있어요',
        '머문 곳과 이동한 구간을 챕터로 나눠 “카페에서 1시간”, “자전거로 6.7km”처럼 정리해요',
        '그날 찍은 사진을 찍은 자리와 시각에 맞춰 보여 줘요. 사진을 복사하거나 올리지 않습니다',
        '카드 결제 알림(문자·카드사 앱·간편결제·알림톡)을 읽어 어디서 얼마를 썼는지 모아요. 같은 결제는 한 번만 셉니다',
        '그날 들은 노래도 함께 남기고, 달력에서 날짜마다 사진과 쓴 돈을 돌아볼 수 있어요',
        '월간 베스트·올해의 길로 한 달과 한 해를 정리하고, 하루를 한 장의 공유 카드로 만들 수 있어요'
      ],
      privacy: '서버가 없습니다. 위치·사진·결제·노래 기록은 이 기기 안에만 저장되며 개발자나 다른 곳으로 보내지 않습니다. 설정에서 언제든 기록을 끄거나 파일로 내보내거나 모두 지울 수 있습니다.',
      note: '하루 경로 기록에는 위치 “항상 허용”, 결제·노래 기록에는 알림 접근 권한, 사진 표시에는 사진 권한이 필요합니다. 무료 버전에는 광고가 표시되고, 프리미엄(한 번 구매)으로 광고 제거·공유 카드 무제한·지도 챕터 색 구분을 쓸 수 있습니다. 지도 데이터 © OpenStreetMap 기여자 · OpenMapTiles · OpenFreeMap.'
    },
    {
      key: 'walkerrunner',
      name: '동네에서 뛰자',
      en: 'Run My Town',
      sub: '산책·러닝 코스 추천',
      pkg: 'com.walkerrunner.app',
      tagline: '우리 동네에서 바로 출발! 산책·러닝 코스 추천부터 운동 기록 캘린더까지',
      store: 'https://play.google.com/store/apps/details?id=com.walkerrunner.app',
      icon: 'assets/apps/walkerrunner.png',
      desc: '지금 서 있는 곳이나 지도에서 콕 찍은 곳에서 바로 출발하는 산책길과 러닝 코스를 추천해 주는 앱입니다. 코스 길이(km)나 운동 시간만 정하면 출발지로 돌아오는 순환 코스를 찾아 주고, 운동 기록을 캘린더로 남겨 줍니다.',
      features: [
        '산책·러닝을 고르고 거리(km)나 시간만 정하면 출발지로 돌아오는 순환 코스를 추천해요',
        '도착지를 따로 정하면 그곳까지 가는 길을 추천해요',
        '취향대로 고르는 5가지 코스 — 신호등 최소 · 경사 회피 · 경사 우선 · 쉼 우선 · 한적한 길',
        '회전 약 30m 앞에서 안내하고, 코스 위 신호등·화장실·벤치·쉼터·편의점과 오르막·내리막을 아이콘으로 보여 줘요',
        '스마트워치(Wear OS 3 이상) 동반 앱으로 “30m 앞 좌회전” 안내와 방향 전환 진동 알림 (프리미엄)',
        '운동 기록 캘린더, GPX 내보내기, 완주 공유 카드, 홈 화면 위젯',
        '서울 강남구는 기본 제공, 다른 지역은 필요할 때 내려받아 기기 안에서 코스를 계산해요'
      ],
      privacy: '코스 계산은 기기에 내려받은 공개 지도 데이터로 이루어지며, 운동 기록과 코스는 기기 안에 저장됩니다. 회원가입이 필요 없습니다.',
      note: '코스는 공개 지도 데이터(OpenStreetMap 등)로 계산합니다. 신호등 수, 오르막 높이, 혼잡도는 추정치이며 실제와 다를 수 있습니다. 무료 버전에는 광고가 표시되고, 프리미엄에서 광고 제거·월간 리포트·걸은 길 채우기 지도·음성 안내 등을 쓸 수 있습니다.'
    },
    {
      key: 'koreainsight',
      name: '한국을 보다',
      en: 'Korea Insight',
      sub: '국보·보물 전시 지도',
      pkg: 'com.heritagemap.app',
      tagline: '국보·보물 전시를 지도에서 찾고, 다녀온 곳마다 도장을 모아요',
      store: 'https://play.google.com/store/apps/details?id=com.heritagemap.app',
      icon: 'assets/apps/koreainsight.png',
      desc: '박물관 전시·국보·보물·전통시장을 지도에서 찾고, 다녀온 곳마다 도장을 모으며 문화유산 여행을 기록하는 앱입니다. 오늘 열거나 곧 여는 역사·문화유산 전시를 날짜와 거리로 찾아 주고, 다녀온 곳은 사진과 메모를 붙인 스탬프로 남길 수 있습니다.',
      features: [
        '지도와 날짜로 오늘 열거나 곧 여는 전시를 찾고, 국보·보물을 소장한 박물관을 가까운 순으로 보여 줘요',
        '보고 싶은 전시에 별표를 하면 개장·폐막이 가까워질 때 알려 줘요',
        '백제·가야·신라·조선 유교 문화유산 지역을 잇는 답사 코스를 따라갈 수 있어요',
        '서원·고택·유적지의 체험 프로그램과 판소리·국악·탈춤 공연을 찾아볼 수 있어요',
        '전국 전통시장 1,385곳을 지도에 켜고, 5일장 장날과 오늘 여는 시장을 확인해요',
        '스탬프 저널(사진·메모), 지역 그림 퍼즐, 여행기 PDF, 홈 화면 위젯',
        '한국어 · English 지원'
      ],
      privacy: '가입이 필요 없고, 스탬프와 사진은 기기 안에 저장됩니다. 전시·프로그램·시장 정보는 국가유산청, 한국문화정보원(data.go.kr), 소상공인시장진흥공단 등 공공데이터와 박물관 공개 정보를 바탕으로 합니다.',
      note: '전시·프로그램·시장 정보는 매일 새로 갱신되는 전시 피드로 제공됩니다. 영문 스토어에서는 Korea Heritage: Stamp Tour Map 이름으로 보입니다.',
      feed: 'https://pelain.github.io/culture_exhibition_discovery/feed.json'
    }
  ];

  // ---------------------------------------------------------------- 상태
  var CAT = null;
  var view = document.getElementById('view');
  var treasureQuery = '';
  var treasureFilter = 'all';

  // ---------------------------------------------------------------- 유틸
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function setTitle(t) {
    document.title = t ? t + ' | DK Factory · 작은 밤 공방' : 'DK Factory · 작은 밤 공방';
  }

  function appByKey(key) {
    for (var i = 0; i < APPS.length; i++) if (APPS[i].key === key) return APPS[i];
    return null;
  }

  function seriesByKey(key) {
    if (!CAT) return null;
    for (var i = 0; i < CAT.drama.length; i++) if (CAT.drama[i].key === key) return CAT.drama[i];
    return null;
  }

  function treasureByNo(no) {
    for (var i = 0; i < CAT.treasures.length; i++) if (CAT.treasures[i].no === no) return CAT.treasures[i];
    return null;
  }

  function diaryById(id) {
    for (var i = 0; i < CAT.diary.length; i++) if (CAT.diary[i].id === id) return CAT.diary[i];
    return null;
  }

  function fmtDate(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '';
    return p[0] + '.' + p[1] + '.' + p[2];
  }

  function parseRoute() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    if (!raw) return [];
    return raw.split('/').filter(Boolean).map(function (s) {
      try { return decodeURIComponent(s); } catch (e) { return s; }
    });
  }

  function go(hash) { location.hash = hash; }

  function markNav(key) {
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle('is-active', links[i].getAttribute('data-nav') === key);
    }
  }

  function mountComments(elId, postId) {
    var el = document.getElementById(elId);
    if (el && window.DKFComments) window.DKFComments.mount(el, postId);
  }

  // ---------------------------------------------------------------- 카드 조각
  function appCardHtml(a) {
    return '<a class="app-card" href="#/apps/' + esc(a.key) + '">' +
      '<img class="app-icon" src="' + esc(a.icon) + '" alt="' + esc(a.name) + ' 앱 아이콘" width="56" height="56" loading="lazy">' +
      '<div class="app-card-body"><h3>' + esc(a.name) + '<small>' + esc(a.en) + '</small></h3>' +
      '<p>' + esc(a.tagline) + '</p></div>' +
      '<span class="app-arrow" aria-hidden="true">→</span></a>';
  }

  function treasureCardHtml(t) {
    var cover = (t.available && t.images && t.images[0])
      ? '<div class="ep-cover"><img src="' + esc(t.images[0]) + '" alt="" loading="lazy" decoding="async"></div>' : '';
    return '<a class="ep-card ' + (t.available ? 'is-open' : 'is-wait') + '" href="#/webtoon/treasures/' + t.no + '">' +
      cover +
      '<div class="ep-num">' + t.no + '화</div>' +
      '<div class="ep-title">' + esc(t.title) + '</div>' +
      '<div class="ep-heritage">' + esc(t.heritage) + '</div>' +
      '<div class="ep-chips">' +
        (t.category ? '<span class="chip chip-cat">' + esc(t.category) + '</span>' : '') +
        '<span class="chip ' + (t.available ? 'chip-ok' : 'chip-wait') + '">' + (t.available ? '공개' : '준비 중') + '</span>' +
      '</div></a>';
  }

  function diaryCardHtml(d) {
    return '<a class="diary-card" href="#/webtoon/diary/' + esc(d.id) + '">' +
      '<div class="ep-cover"><img src="' + esc(d.images[0]) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="diary-body">' +
        '<div class="diary-date">' + esc(fmtDate(d.date)) + '</div>' +
        '<h3>' + esc(d.title) + '</h3>' +
        (d.teaser ? '<p>' + esc(d.teaser) + '</p>' : '') +
        '<div class="ep-chips"><span class="chip">' + esc(d.parts) + '장' + (d.cuts ? ' · ' + esc(d.cuts) + '컷' : '') + '</span><span class="chip chip-accent">7인방 일기</span></div>' +
      '</div></a>';
  }

  // ---------------------------------------------------------------- 홈
  function renderHome() {
    setTitle('');
    markNav('home');
    var latest = CAT.treasures.filter(function (t) { return t.available; }).slice().sort(function (a, b) { return b.no - a.no; });
    var featured = latest.slice(0, 2);
    var d0 = CAT.diary[0];

    var html = '' +
      '<section class="hero">' +
        '<span class="hero-eyebrow">DK FACTORY · 작은 밤 공방</span>' +
        '<h1>앱과 웹툰, 이야기를 만드는<br><em>1인 공방</em>에 오신 걸 환영합니다</h1>' +
        '<p class="lead">안드로이드 앱 4종과 국보·보물 탐방 웹툰 「한국 보물 찾기」, 7인방 일기 웹툰 「일상과 일기」, AI 드라마 웹툰을 한곳에 모았습니다. 로그인 없이 댓글과 좋아요도 남길 수 있어요.</p>' +
        '<div class="hero-actions">' +
          '<a class="btn btn-amber" href="#/apps">앱 구경하기</a>' +
          '<a class="btn btn-outline" href="#/webtoon">웹툰 보기</a>' +
        '</div>' +
        '<div class="hero-stats">' +
          '<div><strong>' + APPS.length + '종</strong><span>안드로이드 앱</span></div>' +
          '<div><strong>' + (CAT.meta.treasureCount + CAT.meta.diaryCount) + '편</strong><span>연재 웹툰</span></div>' +
          '<div><strong>' + CAT.meta.dramaCount + '화</strong><span>AI 드라마 웹툰</span></div>' +
          '<div><strong>서버 없음</strong><span>앱은 기기 안에서</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">APPS</span><h2>대표 앱 4종</h2><p>직접 기획하고 만든 안드로이드 앱입니다. 카드를 누르면 소개와 스토어 링크가 열려요.</p></div>' +
        '<a class="link-more" href="#/apps">전체 보기 →</a></div>' +
        '<div class="grid-apps">' + APPS.map(appCardHtml).join('') + '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">WEBTOON</span><h2>최신 웹툰</h2><p>「한국 보물 찾기」는 02~215화 전체 목차를 검색할 수 있고, 일부 회차는 바로 읽을 수 있어요.</p></div>' +
        '<a class="link-more" href="#/webtoon/treasures">214화 목차 →</a></div>' +
        '<div class="feature-grid">' +
          featured.map(function (t) {
            return '<a class="feature-card" href="#/webtoon/treasures/' + t.no + '">' +
              '<div class="feature-cover"><img src="' + esc(t.images[0]) + '" alt="" loading="lazy" decoding="async"></div>' +
              '<div class="feature-body"><div class="ep-chips"><span class="chip chip-cat">' + esc(t.category) + '</span><span class="chip">한국 보물 찾기 ' + t.no + '화</span></div>' +
              '<h3>' + esc(t.title) + '</h3><p>' + esc(t.heritage) + '</p>' +
              '<div class="feature-meta"><span class="chip chip-ok">바로 읽기</span></div></div></a>';
          }).join('') +
          (d0 ? '<a class="feature-card" href="#/webtoon/diary/' + esc(d0.id) + '">' +
            '<div class="feature-cover"><img src="' + esc(d0.images[0]) + '" alt="" loading="lazy" decoding="async"></div>' +
            '<div class="feature-body"><div class="ep-chips"><span class="chip chip-accent">일상과 일기</span><span class="chip">' + esc(fmtDate(d0.date)) + '</span></div>' +
            '<h3>' + esc(d0.title) + '</h3><p>' + esc(d0.teaser) + '</p>' +
            '<div class="feature-meta"><span class="chip chip-ok">바로 읽기</span></div></div></a>' : '') +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">AI DRAMA</span><h2>AI 드라마 웹툰</h2><p>유튜브 AI 드라마를 각색한 「수상한 알림」과 새 시나리오 「우리만 모르는 약속」, 두 작품 14화.</p></div>' +
        '<a class="link-more" href="#/drama">전체 보기 →</a></div>' +
        '<div class="grid-drama">' +
          CAT.drama.map(function (s) {
            return '<a class="drama-card" href="#/drama/' + esc(s.key) + '">' +
              (s.intro ? '<img src="' + esc(s.intro) + '" alt="' + esc(s.title) + ' 캐릭터 소개" loading="lazy">' : '') +
              '<div class="drama-card-body"><span class="chip chip-accent">' + esc(s.subtitle) + '</span>' +
              '<h3>' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p>' +
              '<div class="feature-meta"><span class="chip">' + s.episodes.length + '화</span><span class="chip chip-ok">바로 읽기</span></div></div></a>';
          }).join('') +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">CHANNEL</span><h2>다른 채널에서도 만나요</h2></div></div>' +
        '<div class="link-strip">' +
          '<a class="link-card" href="https://www.youtube.com/@DKFactory-Lee" target="_blank" rel="noopener"><span class="ic" aria-hidden="true">▶</span><span><strong>YouTube · DK Factory</strong><span>앱 소개와 AI 드라마 영상</span></span></a>' +
          '<a class="link-card" href="https://www.youtube.com/@KoreaHeritageTour" target="_blank" rel="noopener"><span class="ic" aria-hidden="true">▶</span><span><strong>YouTube · Korea Heritage Tour</strong><span>한국 문화유산 숏츠</span></span></a>' +
          '<a class="link-card" href="https://blog.naver.com/croloss" target="_blank" rel="noopener"><span class="ic" aria-hidden="true">✎</span><span><strong>네이버 블로그 · 작은 밤 공방</strong><span>일기·에세이·웹툰 연재</span></span></a>' +
        '</div>' +
      '</section>';

    view.innerHTML = html;
  }

  // ---------------------------------------------------------------- 앱 목록 / 상세
  function renderApps() {
    setTitle('앱 소개');
    markNav('apps');
    view.innerHTML = '' +
      '<div class="page-head"><div class="crumbs"><a href="#/">홈</a><span>/</span>앱 소개</div>' +
      '<h1>앱 소개</h1><p>모두 1인이 직접 만든 안드로이드 앱입니다. 서버 없이 기기 안에서 동작하고, 궁금한 앱을 누르면 자세한 설명과 스토어 링크, 댓글을 볼 수 있어요.</p></div>' +
      '<div class="grid-apps">' + APPS.map(appCardHtml).join('') + '</div>';
  }

  function renderAppDetail(key) {
    var a = appByKey(key);
    if (!a) return renderNotFound();
    setTitle(a.name);
    markNav('apps');
    view.innerHTML = '' +
      '<div class="page-head"><div class="crumbs"><a href="#/">홈</a><span>/</span><a href="#/apps">앱 소개</a><span>/</span>' + esc(a.name) + '</div></div>' +
      '<section class="app-hero">' +
        '<img class="app-icon app-icon-lg" src="' + esc(a.icon) + '" alt="' + esc(a.name) + ' 앱 아이콘" width="84" height="84">' +
        '<div class="app-hero-body">' +
          '<div class="en">' + esc(a.en + (a.sub ? ' · ' + a.sub : '')) + '</div>' +
          '<h1>' + esc(a.name) + '</h1>' +
          '<p>' + esc(a.tagline) + '</p>' +
          '<div class="meta-row"><span class="chip">Google Play</span><span class="chip">' + esc(a.pkg) + '</span><span class="chip chip-ok">서버 없음 · 기기 안 처리</span></div>' +
          '<div class="app-hero-actions">' +
            '<a class="btn btn-primary" href="' + esc(a.store) + '" target="_blank" rel="noopener">Google Play에서 보기 ↗</a>' +
            '<a class="btn btn-outline" href="#/apps">← 앱 목록</a>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="detail-grid">' +
        '<div class="card panel">' +
          '<h2>어떤 앱인가요?</h2>' +
          '<p>' + esc(a.desc) + '</p>' +
          '<h2 style="margin-top:18px">주요 기능</h2>' +
          '<ul class="feature-list">' + a.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div>' +
          '<div class="card panel">' +
            '<h2>개인정보 · 안심 포인트</h2>' +
            '<div class="privacy-box"><strong>내 데이터는 내 기기 안에</strong>' + esc(a.privacy) + '</div>' +
            (a.note ? '<div class="note-box">' + esc(a.note) + '</div>' : '') +
            (a.feed ? '<div class="note-box"><strong>전시 피드</strong><br>앱이 받아 쓰는 전시·프로그램·시장 피드를 누구나 볼 수 있어요.<br><a class="feed-link" href="' + esc(a.feed) + '" target="_blank" rel="noopener">오늘의 전시 피드(JSON) 열기 ↗</a></div>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="comments-root"></div>';
    mountComments('comments-root', 'app:' + a.key);
  }

  // ---------------------------------------------------------------- 웹툰 · 한국 보물 찾기
  function treasureMatches(t) {
    if (treasureFilter === 'open' && !t.available) return false;
    if (treasureFilter === '국보' && t.category !== '국보') return false;
    if (treasureFilter === '보물' && t.category !== '보물') return false;
    if (!treasureQuery) return true;
    var hay = (t.no + '화 ' + t.no + ' ' + t.title + ' ' + t.heritage + ' ' + t.designation).toLowerCase();
    var tokens = treasureQuery.toLowerCase().split(/\s+/).filter(Boolean);
    for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
    return true;
  }

  function renderTreasureGrid() {
    var grid = document.getElementById('treasureGrid');
    var count = document.getElementById('treasureCount');
    if (!grid) return;
    var list = CAT.treasures.filter(treasureMatches);
    if (count) count.innerHTML = '전체 <strong>' + CAT.treasures.length + '화</strong> 중 <strong>' + list.length + '화</strong> 표시 · 바로 읽을 수 있는 회차 <strong>' + CAT.meta.treasureAvailable + '편</strong>';
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">검색 결과가 없어요. 다른 낱말이나 회차 번호로 찾아보세요.</div>';
      return;
    }
    grid.innerHTML = list.map(treasureCardHtml).join('');
  }

  function renderTreasures() {
    setTitle('한국 보물 찾기');
    markNav('webtoon');
    view.innerHTML = '' +
      '<div class="page-head"><div class="crumbs"><a href="#/">홈</a><span>/</span>웹툰</div>' +
      '<h1>한국 보물 찾기</h1><p>외국인 관광객 4인방이 국보·보물을 찾아 떠나는 탐방 웹툰. 02화부터 215화까지 전체 ' + CAT.treasures.length + '화 목차를 검색할 수 있고, 공개된 회차는 세로 스크롤로 바로 읽을 수 있어요.</p></div>' +
      '<div class="tabs"><a href="#/webtoon/treasures" class="is-active">한국 보물 찾기 · ' + CAT.treasures.length + '화</a><a href="#/webtoon/diary">일상과 일기 · ' + CAT.diary.length + '편</a></div>' +
      '<div class="toolbar">' +
        '<div class="search-box"><input id="treasureSearch" type="search" placeholder="회차 번호·제목·문화재 이름으로 검색 (예: 다보탑, 215, 석탑)" aria-label="웹툰 검색" value="' + esc(treasureQuery) + '"></div>' +
        '<div class="filters" role="group" aria-label="필터">' +
          '<button type="button" class="filter-btn" data-filter="all">전체</button>' +
          '<button type="button" class="filter-btn" data-filter="open">공개 회차</button>' +
          '<button type="button" class="filter-btn" data-filter="국보">국보</button>' +
          '<button type="button" class="filter-btn" data-filter="보물">보물</button>' +
        '</div>' +
      '</div>' +
      '<p class="result-count" id="treasureCount"></p>' +
      '<div class="ep-grid" id="treasureGrid"></div>';

    var search = document.getElementById('treasureSearch');
    var filterBtns = view.querySelectorAll('.filter-btn');
    function paintFilter() {
      for (var i = 0; i < filterBtns.length; i++) {
        filterBtns[i].classList.toggle('is-active', filterBtns[i].getAttribute('data-filter') === treasureFilter);
      }
    }
    search.addEventListener('input', function () {
      treasureQuery = search.value.trim();
      renderTreasureGrid();
    });
    for (var i = 0; i < filterBtns.length; i++) {
      filterBtns[i].addEventListener('click', function () {
        treasureFilter = this.getAttribute('data-filter');
        paintFilter();
        renderTreasureGrid();
      });
    }
    paintFilter();
    renderTreasureGrid();
  }

  // ---------------------------------------------------------------- 웹툰 · 일상과 일기
  function renderDiaryList() {
    setTitle('일상과 일기');
    markNav('webtoon');
    view.innerHTML = '' +
      '<div class="page-head"><div class="crumbs"><a href="#/">홈</a><span>/</span>웹툰</div>' +
      '<h1>일상과 일기</h1><p>7인방 캐릭터가 들려주는 짧은 일상 웹툰입니다. ' + CAT.diary.length + '편 모두 세로 스크롤로 바로 읽을 수 있어요.</p></div>' +
      '<div class="tabs"><a href="#/webtoon/treasures">한국 보물 찾기 · ' + CAT.treasures.length + '화</a><a href="#/webtoon/diary" class="is-active">일상과 일기 · ' + CAT.diary.length + '편</a></div>' +
      '<div class="diary-grid">' + CAT.diary.map(diaryCardHtml).join('') + '</div>';
  }

  // ---------------------------------------------------------------- 리더 공통
  function stripImagesHtml(images, alt) {
    return images.map(function (src, i) {
      return '<img src="' + esc(src) + '" alt="' + esc(alt) + ' ' + (i + 1) + '장" loading="' + (i < 2 ? 'eager' : 'lazy') + '" decoding="async">';
    }).join('');
  }

  function attachStripFallback(strip, images, alt) {
    strip.innerHTML = stripImagesHtml(images, alt);
    var imgs = strip.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].addEventListener('error', function () {
        this.remove();
        if (!strip.querySelector('img')) {
          strip.style.background = 'transparent';
          strip.style.boxShadow = 'none';
          strip.innerHTML = '<div class="pending"><div class="pending-icon" aria-hidden="true">🛠️</div><h2>이미지를 불러오지 못했어요</h2><p>잠시 후 다시 열거나 다른 회차를 선택해 주세요.</p></div>';
        }
      });
    }
  }

  function pendingHtml(t) {
    return '<div class="pending">' +
      '<div class="pending-icon" aria-hidden="true">🌙</div>' +
      '<h2>공개 준비 중인 회차예요</h2>' +
      '<p>이 회차는 아직 이미지가 올라오지 않았어요. 아래 문화재 정보를 먼저 확인하고, 좋아요와 댓글로 응원해 주세요.</p>' +
      (t.designation ? '<p class="designation">' + esc(t.designation) + '</p>' : '') +
      '</div>';
  }

  function probeTreasure(t, strip, onReady) {
    // 이미지만 폴더에 넣으면 목차 수정 없이 바로 열리도록 첫 장을 확인한다.
    var test = new Image();
    test.onload = function () {
      var imgs = [];
      for (var i = 1; i <= t.parts; i++) imgs.push(t.base + 'part' + i + '.jpg');
      t.available = true;
      t.images = imgs;
      strip.style.background = '';
      strip.style.boxShadow = '';
      attachStripFallback(strip, imgs, t.title);
      if (onReady) onReady();
    };
    test.onerror = function () {
      strip.style.background = 'transparent';
      strip.style.boxShadow = 'none';
      strip.innerHTML = pendingHtml(t);
    };
    test.src = t.base + 'part1.jpg';
  }

  function renderTreasureReader(noStr) {
    var no = parseInt(noStr, 10);
    var t = treasureByNo(no);
    if (!t) return renderNotFound();
    setTitle(no + '화 ' + t.title);
    markNav('webtoon');
    var idx = CAT.treasures.indexOf(t);
    var prev = CAT.treasures[idx - 1];
    var next = CAT.treasures[idx + 1];

    view.innerHTML = '' +
      '<article class="reader">' +
        '<div class="reader-bar">' +
          '<a class="btn-ghost" href="#/webtoon/treasures">← 목차</a>' +
          '<div class="rb-title">' + esc(t.no + '화 · ' + t.title) + '</div>' +
          (prev ? '<a class="step" href="#/webtoon/treasures/' + prev.no + '" aria-label="이전 화">‹</a>' : '<span class="step is-disabled" aria-hidden="true">‹</span>') +
          (next ? '<a class="step" href="#/webtoon/treasures/' + next.no + '" aria-label="다음 화">›</a>' : '<span class="step is-disabled" aria-hidden="true">›</span>') +
        '</div>' +
        '<header class="reader-head">' +
          '<div class="ep-chips">' +
            '<span class="chip chip-accent">한국 보물 찾기 ' + t.no + '화</span>' +
            (t.category ? '<span class="chip chip-cat">' + esc(t.category) + '</span>' : '') +
            '<span class="chip">' + esc(t.heritage) + '</span>' +
          '</div>' +
          '<h1>' + esc(t.title) + '</h1>' +
          (t.designation ? '<p class="reader-sub">' + esc(t.designation) + '</p>' : '') +
        '</header>' +
        '<div class="strip" id="strip"></div>' +
        '<nav class="ep-nav" aria-label="이전·다음 화">' +
          (prev ? '<a href="#/webtoon/treasures/' + prev.no + '"><small>← 이전 화</small><strong>' + prev.no + '화 · ' + esc(prev.title) + '</strong></a>' : '<span class="is-empty"><small>← 이전 화</small><strong>처음 회차예요</strong></span>') +
          (next ? '<a class="next" href="#/webtoon/treasures/' + next.no + '"><small>다음 화 →</small><strong>' + next.no + '화 · ' + esc(next.title) + '</strong></a>' : '<span class="next is-empty"><small>다음 화 →</small><strong>마지막 회차예요</strong></span>') +
        '</nav>' +
        '<div id="comments-root"></div>' +
      '</article>';

    var strip = document.getElementById('strip');
    if (t.available) attachStripFallback(strip, t.images, t.title);
    else probeTreasure(t, strip);

    mountComments('comments-root', 'treasure:' + pad2(t.no));
  }

  function renderDiaryReader(id) {
    var d = diaryById(id);
    if (!d) return renderNotFound();
    setTitle(fmtDate(d.date) + ' ' + d.title);
    markNav('webtoon');
    var idx = CAT.diary.indexOf(d);
    var prev = CAT.diary[idx - 1];
    var next = CAT.diary[idx + 1];

    view.innerHTML = '' +
      '<article class="reader">' +
        '<div class="reader-bar">' +
          '<a class="btn-ghost" href="#/webtoon/diary">← 목차</a>' +
          '<div class="rb-title">' + esc(fmtDate(d.date) + ' · ' + d.title) + '</div>' +
          (prev ? '<a class="step" href="#/webtoon/diary/' + esc(prev.id) + '" aria-label="이전 편">‹</a>' : '<span class="step is-disabled" aria-hidden="true">‹</span>') +
          (next ? '<a class="step" href="#/webtoon/diary/' + esc(next.id) + '" aria-label="다음 편">›</a>' : '<span class="step is-disabled" aria-hidden="true">›</span>') +
        '</div>' +
        '<header class="reader-head">' +
          '<div class="ep-chips"><span class="chip chip-accent">일상과 일기</span><span class="chip">' + esc(fmtDate(d.date)) + '</span><span class="chip">' + esc(d.parts) + '장' + (d.cuts ? ' · ' + esc(d.cuts) + '컷' : '') + '</span></div>' +
          '<h1>' + esc(d.title) + '</h1>' +
          (d.teaser ? '<p class="reader-note">' + esc(d.teaser) + '</p>' : '') +
        '</header>' +
        '<div class="strip" id="strip"></div>' +
        '<nav class="ep-nav" aria-label="이전·다음 편">' +
          (prev ? '<a href="#/webtoon/diary/' + esc(prev.id) + '"><small>← 이전 편</small><strong>' + esc(fmtDate(prev.date)) + ' · ' + esc(prev.title) + '</strong></a>' : '<span class="is-empty"><small>← 이전 편</small><strong>최신 편이에요</strong></span>') +
          (next ? '<a class="next" href="#/webtoon/diary/' + esc(next.id) + '"><small>다음 편 →</small><strong>' + esc(fmtDate(next.date)) + ' · ' + esc(next.title) + '</strong></a>' : '<span class="next is-empty"><small>다음 편 →</small><strong>마지막 편이에요</strong></span>') +
        '</nav>' +
        '<div id="comments-root"></div>' +
      '</article>';

    attachStripFallback(document.getElementById('strip'), d.images, d.title);
    mountComments('comments-root', 'diary:' + d.id);
  }

  // ---------------------------------------------------------------- AI 드라마
  function renderDramaHub(focusKey) {
    var s0 = seriesByKey(focusKey);
    setTitle(s0 ? s0.title : 'AI 드라마');
    markNav('drama');
    view.innerHTML = '' +
      '<div class="page-head"><div class="crumbs"><a href="#/">홈</a><span>/</span>AI 드라마</div>' +
      '<h1>AI 드라마 웹툰</h1><p>유튜브 AI 드라마 「수상한 알림」을 각색한 웹툰과 새로 쓴 시나리오 「우리만 모르는 약속」. 두 작품 모두 회차별 세로 스크롤로 읽을 수 있어요.</p></div>' +
      CAT.drama.map(function (s) {
        return '<section class="series" id="series-' + esc(s.key) + '">' +
          '<div class="series-head">' +
            (s.intro ? '<img src="' + esc(s.intro) + '" alt="' + esc(s.title) + ' 캐릭터 소개" loading="lazy">' : '') +
            '<div><span class="chip chip-accent">' + esc(s.subtitle) + '</span>' +
            '<h2>' + esc(s.title) + '</h2><p>' + esc(s.description) + '</p>' +
            (s.youtube ? '<a class="btn btn-outline btn-sm" href="' + esc(s.youtube) + '" target="_blank" rel="noopener">유튜브에서 보기 ↗</a>' : '') +
            '</div>' +
          '</div>' +
          '<ol class="ep-list">' +
            s.episodes.map(function (ep) {
              return '<li><a href="#/drama/' + esc(s.key) + '/' + ep.no + '">' +
                '<span class="num">' + pad2(ep.no) + '화</span>' +
                '<span class="ep-list-body"><strong>' + esc(ep.title) + '</strong>' + (ep.teaser ? '<p>' + esc(ep.teaser) + '</p>' : '') + '</span>' +
                '<span class="cuts">' + (ep.cuts ? esc(ep.cuts) + '컷' : '') + ' · ' + esc(ep.parts) + '장</span>' +
                '</a></li>';
            }).join('') +
          '</ol>' +
        '</section>';
      }).join('');

    if (s0) {
      var target = document.getElementById('series-' + s0.key);
      if (target && target.scrollIntoView) target.scrollIntoView({ block: 'start' });
    }
  }

  function renderDramaReader(seriesKey, epNoStr) {
    var s = seriesByKey(seriesKey);
    if (!s) return renderNotFound();
    var epNo = parseInt(epNoStr, 10);
    var idx = -1;
    for (var i = 0; i < s.episodes.length; i++) if (s.episodes[i].no === epNo) idx = i;
    if (idx === -1) return renderNotFound();
    var ep = s.episodes[idx];
    var prev = s.episodes[idx - 1];
    var next = s.episodes[idx + 1];
    setTitle(s.title + ' ' + ep.no + '화 ' + ep.title);
    markNav('drama');

    view.innerHTML = '' +
      '<article class="reader">' +
        '<div class="reader-bar">' +
          '<a class="btn-ghost" href="#/drama/' + esc(s.key) + '">← 목차</a>' +
          '<div class="rb-title">' + esc(s.title + ' ' + ep.no + '화 · ' + ep.title) + '</div>' +
          (prev ? '<a class="step" href="#/drama/' + esc(s.key) + '/' + prev.no + '" aria-label="이전 화">‹</a>' : '<span class="step is-disabled" aria-hidden="true">‹</span>') +
          (next ? '<a class="step" href="#/drama/' + esc(s.key) + '/' + next.no + '" aria-label="다음 화">›</a>' : '<span class="step is-disabled" aria-hidden="true">›</span>') +
        '</div>' +
        '<header class="reader-head">' +
          '<div class="ep-chips"><span class="chip chip-accent">' + esc(s.title) + ' ' + ep.no + '화</span><span class="chip">' + esc(s.subtitle) + '</span>' + (ep.cuts ? '<span class="chip">' + esc(ep.cuts) + '컷</span>' : '') + '</div>' +
          '<h1>' + esc(ep.title) + '</h1>' +
          (ep.teaser ? '<p class="reader-note">' + esc(ep.teaser) + '</p>' : '') +
        '</header>' +
        '<div class="strip" id="strip"></div>' +
        '<nav class="ep-nav" aria-label="이전·다음 화">' +
          (prev ? '<a href="#/drama/' + esc(s.key) + '/' + prev.no + '"><small>← 이전 화</small><strong>' + prev.no + '화 · ' + esc(prev.title) + '</strong></a>' : '<span class="is-empty"><small>← 이전 화</small><strong>첫 회차예요</strong></span>') +
          (next ? '<a class="next" href="#/drama/' + esc(s.key) + '/' + next.no + '"><small>다음 화 →</small><strong>' + next.no + '화 · ' + esc(next.title) + '</strong></a>' : '<span class="next is-empty"><small>다음 화 →</small><strong>마지막 회차예요</strong></span>') +
        '</nav>' +
        '<div id="comments-root"></div>' +
      '</article>';

    attachStripFallback(document.getElementById('strip'), ep.images, s.title + ' ' + ep.no + '화 ' + ep.title);
    mountComments('comments-root', 'drama:' + s.key + ':' + pad2(ep.no));
  }

  // ---------------------------------------------------------------- 404
  function renderNotFound() {
    setTitle('페이지를 찾을 수 없어요');
    markNav('');
    view.innerHTML = '' +
      '<div class="empty-state" style="margin-top:30px">' +
        '<h1 style="margin:0 0 8px;font-size:22px;color:var(--text)">페이지를 찾을 수 없어요</h1>' +
        '<p>주소가 바뀌었거나 없는 콘텐츠입니다.</p>' +
        '<p><a class="btn btn-primary btn-sm" href="#/">홈으로 돌아가기</a></p>' +
      '</div>';
  }

  // ---------------------------------------------------------------- 라우터
  function render() {
    if (!CAT) return;
    var parts = parseRoute();
    var key = parts[0] || '';

    if (!key) return renderHome();
    if (key === 'apps') {
      if (parts[1]) return renderAppDetail(parts[1]);
      return renderApps();
    }
    if (key === 'webtoon') {
      if (parts[1] === 'diary') {
        if (parts[2]) return renderDiaryReader(parts[2]);
        return renderDiaryList();
      }
      if (parts[1] === 'treasures' || !parts[1]) {
        if (parts[2]) return renderTreasureReader(parts[2]);
        return renderTreasures();
      }
      return renderNotFound();
    }
    if (key === 'drama') {
      if (parts[1] && parts[2]) return renderDramaReader(parts[1], parts[2]);
      return renderDramaHub(parts[1] || null);
    }
    return renderNotFound();
  }

  function onRouteChange() {
    render();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- 테마 토글
  function initTheme() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    function paint() {
      var dark = document.documentElement.dataset.theme === 'dark';
      btn.textContent = dark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
      btn.title = dark ? '라이트 모드로 전환' : '다크 모드로 전환';
    }
    btn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('dkf_theme', next); } catch (e) { /* 무시 */ }
      paint();
    });
    paint();
  }

  // ---------------------------------------------------------------- 시작
  function start() {
    initTheme();
    CAT = window.DKF_CATALOG || null;
    if (!CAT) {
      view.innerHTML = '<div class="empty-state" style="margin-top:30px"><h1 style="margin:0 0 8px;font-size:20px;color:var(--text)">콘텐츠를 불러오지 못했어요</h1><p>data/catalog.js 파일이 같은 폴더에 있는지 확인해 주세요.</p></div>';
      return;
    }
    window.addEventListener('hashchange', onRouteChange);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
