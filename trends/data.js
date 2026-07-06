/*
 * 트랜드 샘플 데이터
 * ------------------------------------------------------------------
 * 실제 서비스에서는 이 파일 대신 각 플랫폼의 공식 API(YouTube Data API,
 * Instagram Graph API, X API)를 서버에서 호출해 정규화한 결과를 내려줍니다.
 * API 키는 절대 프런트엔드/저장소에 하드코딩하지 않으며, 서버 환경변수로만
 * 주입합니다. 아래 스키마(fetchTrends 반환 형태)를 그대로 유지하면 됩니다.
 *
 * TrendItem 스키마:
 *   id        : string   고유 식별자
 *   title     : string   콘텐츠 제목
 *   creator   : string   채널/계정명
 *   platform  : 'youtube' | 'instagram' | 'x'
 *   format    : 'long' | 'short'          롱폼 / 숏폼
 *   category  : string   카테고리(음악, 게임 ...)
 *   views     : number   조회수
 *   likes     : number   좋아요 수
 *   comments  : number   댓글 수
 *   spike     : number   최근 조회수 급등률(%) — 클수록 급상승
 *   rankDelta : number   이전 집계 대비 순위 변동(+ 상승, - 하락, 0 유지)
 *   ageHours  : number   업로드 후 경과 시간(시간)
 *   url       : string   원본 링크(데모용 #)
 */
(function (global) {
  "use strict";

  var TREND_DATA = [
    { id: "yt1", title: "10분 만에 끝내는 여름 홈트 루틴", creator: "핏데일리", platform: "youtube", format: "long", category: "운동", views: 3820000, likes: 214000, comments: 12800, spike: 342, rankDelta: 4, ageHours: 18, url: "#" },
    { id: "ig1", title: "요즘 유행하는 옷 조합 5가지", creator: "@daily.look", platform: "instagram", format: "short", category: "패션", views: 5210000, likes: 488000, comments: 9300, spike: 511, rankDelta: 7, ageHours: 9, url: "#" },
    { id: "x1", title: "AI가 바꾼 하루 일과 스레드", creator: "@tech_note", platform: "x", format: "short", category: "테크", views: 2740000, likes: 132000, comments: 21400, spike: 288, rankDelta: 2, ageHours: 6, url: "#" },
    { id: "yt2", title: "초보자를 위한 주식 완전 정복 강의", creator: "머니클래스", platform: "youtube", format: "long", category: "경제", views: 1950000, likes: 88000, comments: 7600, spike: 96, rankDelta: -3, ageHours: 52, url: "#" },
    { id: "ig2", title: "감성 카페 브이로그", creator: "@cafe.moment", platform: "instagram", format: "long", category: "일상", views: 1420000, likes: 176000, comments: 5400, spike: 134, rankDelta: 1, ageHours: 30, url: "#" },
    { id: "yt3", title: "신작 게임 첫 공개 하이라이트", creator: "게임존", platform: "youtube", format: "short", category: "게임", views: 6650000, likes: 402000, comments: 33500, spike: 620, rankDelta: 9, ageHours: 5, url: "#" },
    { id: "x2", title: "오늘의 경제 브리핑 요약", creator: "@econ_brief", platform: "x", format: "short", category: "경제", views: 890000, likes: 41000, comments: 6800, spike: 74, rankDelta: 0, ageHours: 12, url: "#" },
    { id: "ig3", title: "5분 완성 홈메이드 디저트", creator: "@sweet.home", platform: "instagram", format: "short", category: "요리", views: 3980000, likes: 356000, comments: 14200, spike: 402, rankDelta: 5, ageHours: 14, url: "#" },
    { id: "yt4", title: "실시간 인기 음악 플레이리스트", creator: "무드믹스", platform: "youtube", format: "long", category: "음악", views: 4720000, likes: 268000, comments: 9800, spike: 158, rankDelta: -1, ageHours: 40, url: "#" },
    { id: "x3", title: "스타트업 창업 회고 스레드", creator: "@founder_log", platform: "x", format: "long", category: "테크", views: 1120000, likes: 73000, comments: 15600, spike: 210, rankDelta: 3, ageHours: 22, url: "#" },
    { id: "ig4", title: "여행지 숨은 명소 모음", creator: "@travel.pick", platform: "instagram", format: "long", category: "여행", views: 2260000, likes: 198000, comments: 4700, spike: 88, rankDelta: -2, ageHours: 48, url: "#" },
    { id: "yt5", title: "숏폼으로 배우는 영어 회화", creator: "잉글리시탭", platform: "youtube", format: "short", category: "교육", views: 3110000, likes: 241000, comments: 8900, spike: 366, rankDelta: 6, ageHours: 11, url: "#" },
    { id: "x4", title: "밈으로 보는 오늘의 이슈", creator: "@meme_daily", platform: "x", format: "short", category: "유머", views: 4450000, likes: 289000, comments: 27300, spike: 470, rankDelta: 8, ageHours: 4, url: "#" },
    { id: "ig5", title: "미니멀 인테리어 룸투어", creator: "@room.tour", platform: "instagram", format: "long", category: "일상", views: 1680000, likes: 154000, comments: 3900, spike: 61, rankDelta: 0, ageHours: 60, url: "#" },
    { id: "yt6", title: "프로가 알려주는 사진 보정 팁", creator: "포토랩", platform: "youtube", format: "long", category: "테크", views: 980000, likes: 62000, comments: 4100, spike: 47, rankDelta: -4, ageHours: 70, url: "#" },
    { id: "ig6", title: "3초 컷 데일리 메이크업", creator: "@beauty.tip", platform: "instagram", format: "short", category: "뷰티", views: 5870000, likes: 512000, comments: 18600, spike: 548, rankDelta: 10, ageHours: 7, url: "#" },
    { id: "x5", title: "축구 경기 실시간 반응 모음", creator: "@sports_now", platform: "x", format: "short", category: "스포츠", views: 3320000, likes: 176000, comments: 41200, spike: 395, rankDelta: 5, ageHours: 3, url: "#" },
    { id: "yt7", title: "자연 소리로 듣는 집중 음악", creator: "릴랙스채널", platform: "youtube", format: "long", category: "음악", views: 2040000, likes: 91000, comments: 2600, spike: 52, rankDelta: -2, ageHours: 66, url: "#" }
  ];

  /**
   * 트랜드 데이터를 비동기로 가져옵니다.
   * 실제 API 연동 시 이 함수 내부만 fetch 호출로 교체하면 됩니다.
   * @returns {Promise<Array>} TrendItem 배열
   */
  function fetchTrends() {
    return new Promise(function (resolve) {
      // 네트워크 지연을 흉내 내어 로딩 UI를 확인할 수 있게 합니다.
      setTimeout(function () {
        // 원본을 보호하기 위해 얕은 복사본을 반환합니다.
        resolve(TREND_DATA.map(function (item) {
          return Object.assign({}, item);
        }));
      }, 400);
    });
  }

  global.TrendSource = { fetchTrends: fetchTrends };
})(window);
