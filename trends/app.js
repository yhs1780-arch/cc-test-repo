/* ==========================================================================
   트랜드스코프 — 애플리케이션 로직
   데이터 로드 → 필터/정렬 → 렌더링. 외부 의존성 없는 순수 바닐라 JS.
   ========================================================================== */
(function () {
  "use strict";

  // ----- 상수/라벨 -------------------------------------------------------
  var PLATFORMS = [
    { key: "all", label: "전체" },
    { key: "youtube", label: "유튜브" },
    { key: "instagram", label: "인스타그램" },
    { key: "x", label: "X" }
  ];

  var FORMATS = [
    { key: "all", label: "전체" },
    { key: "long", label: "롱폼" },
    { key: "short", label: "숏폼" }
  ];

  var PLATFORM_LABEL = { youtube: "유튜브", instagram: "인스타그램", x: "X" };
  var FORMAT_LABEL = { long: "롱폼", short: "숏폼" };
  var SURGE_THRESHOLD = 300; // 급등 기준(%)

  // ----- 상태 ------------------------------------------------------------
  var state = {
    all: [],
    platform: "all",
    format: "all",
    sort: "spike",
    query: ""
  };

  // ----- DOM 참조 --------------------------------------------------------
  var els = {
    list: document.getElementById("trend-list"),
    empty: document.getElementById("empty-state"),
    search: document.getElementById("search"),
    sort: document.getElementById("sort"),
    platformFilter: document.getElementById("platform-filter"),
    formatFilter: document.getElementById("format-filter"),
    resultCount: document.getElementById("result-count"),
    statTotal: document.getElementById("stat-total"),
    statSurge: document.getElementById("stat-surge"),
    statViews: document.getElementById("stat-views"),
    statCat: document.getElementById("stat-cat"),
    statCatSub: document.getElementById("stat-cat-sub")
  };

  // ----- 유틸 ------------------------------------------------------------
  // 숫자를 한국식 축약 단위(천/만/억)로 표기합니다.
  function formatCount(n) {
    if (n >= 100000000) return round(n / 100000000) + "억";
    if (n >= 10000) return round(n / 10000) + "만";
    if (n >= 1000) return round(n / 1000) + "천";
    return String(n);
  }

  function round(n) {
    return (Math.round(n * 10) / 10).toString();
  }

  function formatAge(hours) {
    if (hours < 1) return "방금 전";
    if (hours < 24) return hours + "시간 전";
    return Math.floor(hours / 24) + "일 전";
  }

  // 텍스트를 HTML에 안전하게 삽입하기 위한 이스케이프(XSS 방지).
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  // ----- 필터 칩 렌더링 --------------------------------------------------
  function renderChips(container, options, activeKey, onSelect) {
    options.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = opt.label;
      btn.setAttribute("aria-pressed", String(opt.key === activeKey));
      btn.addEventListener("click", function () {
        onSelect(opt.key);
        // 같은 그룹 내 버튼 상태 갱신
        Array.prototype.forEach.call(container.querySelectorAll(".chip"), function (c) {
          c.setAttribute("aria-pressed", String(c === btn));
        });
      });
      container.appendChild(btn);
    });
  }

  // ----- 필터/정렬 적용 --------------------------------------------------
  function getVisible() {
    var q = state.query.trim().toLowerCase();
    var items = state.all.filter(function (it) {
      if (state.platform !== "all" && it.platform !== state.platform) return false;
      if (state.format !== "all" && it.format !== state.format) return false;
      if (q) {
        var hay = (it.title + " " + it.creator + " " + it.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var sorters = {
      spike: function (a, b) { return b.spike - a.spike; },
      views: function (a, b) { return b.views - a.views; },
      likes: function (a, b) { return b.likes - a.likes; },
      comments: function (a, b) { return b.comments - a.comments; },
      recent: function (a, b) { return a.ageHours - b.ageHours; }
    };
    items.sort(sorters[state.sort] || sorters.spike);
    return items;
  }

  // ----- 카드 렌더링 -----------------------------------------------------
  function cardHtml(item, rank) {
    var delta = item.rankDelta;
    var deltaClass = delta > 0 ? "up" : delta < 0 ? "down" : "same";
    var deltaText = delta > 0 ? "▲" + delta : delta < 0 ? "▼" + Math.abs(delta) : "—";
    var isSurge = item.spike >= SURGE_THRESHOLD;

    return (
      '<li class="trend-card">' +
        '<div class="rank-col">' +
          '<span class="rank-num' + (rank <= 3 ? " top" : "") + '">' + rank + "</span>" +
          '<span class="rank-delta ' + deltaClass + '">' + deltaText + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          '<div class="card-top">' +
            '<span class="badge platform ' + item.platform + '">' + PLATFORM_LABEL[item.platform] + "</span>" +
            '<span class="badge format">' + FORMAT_LABEL[item.format] + "</span>" +
            '<span class="badge category">' + escapeHtml(item.category) + "</span>" +
            (isSurge ? '<span class="badge surge">🔥 급등 ' + item.spike + "%</span>" : "") +
          "</div>" +
          '<h3 class="card-title"><a href="' + escapeHtml(item.url) + '" rel="noopener">' + escapeHtml(item.title) + "</a></h3>" +
          '<p class="card-creator">' + escapeHtml(item.creator) + " · " + formatAge(item.ageHours) + "</p>" +
          '<div class="metrics">' +
            metric("👁️", "조회수", formatCount(item.views)) +
            metric("❤️", "좋아요", formatCount(item.likes)) +
            metric("💬", "댓글", formatCount(item.comments)) +
            metricSpike(item.spike) +
          "</div>" +
        "</div>" +
      "</li>"
    );
  }

  function metric(icon, label, value) {
    return (
      '<span class="metric"><span class="m-icon" aria-hidden="true">' + icon + "</span>" +
      '<span class="sr">' + label + " </span>" +
      '<span class="m-val">' + value + "</span></span>"
    );
  }

  function metricSpike(spike) {
    return (
      '<span class="metric spike"><span class="m-icon" aria-hidden="true">📈</span>' +
      '<span class="m-val">+' + spike + "%</span></span>"
    );
  }

  // ----- 요약 통계 -------------------------------------------------------
  function renderStats() {
    var all = state.all;
    els.statTotal.textContent = all.length;
    els.statSurge.textContent = all.filter(function (i) { return i.spike >= SURGE_THRESHOLD; }).length;
    var totalViews = all.reduce(function (s, i) { return s + i.views; }, 0);
    els.statViews.textContent = formatCount(totalViews);

    // 카테고리별 조회수 합계로 가장 뜨거운 카테고리 선정
    var byCat = {};
    all.forEach(function (i) { byCat[i.category] = (byCat[i.category] || 0) + i.views; });
    var top = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })[0];
    if (top) {
      els.statCat.textContent = top;
      els.statCatSub.textContent = formatCount(byCat[top]) + " 조회";
    }
  }

  // ----- 렌더링 진입점 ---------------------------------------------------
  function render() {
    var items = getVisible();
    els.resultCount.textContent = items.length + "개 표시";

    if (items.length === 0) {
      els.list.innerHTML = "";
      els.empty.hidden = false;
      return;
    }
    els.empty.hidden = true;
    els.list.innerHTML = items.map(function (it, idx) {
      return cardHtml(it, idx + 1);
    }).join("");
  }

  function showSkeletons() {
    var rows = [];
    for (var i = 0; i < 5; i++) rows.push('<li class="skeleton" aria-hidden="true"></li>');
    els.list.innerHTML = rows.join("");
  }

  // ----- 초기화 ----------------------------------------------------------
  function init() {
    renderChips(els.platformFilter, PLATFORMS, state.platform, function (key) {
      state.platform = key;
      render();
    });
    renderChips(els.formatFilter, FORMATS, state.format, function (key) {
      state.format = key;
      render();
    });

    els.sort.addEventListener("change", function () {
      state.sort = els.sort.value;
      render();
    });

    // 검색 입력 디바운스로 렌더 호출 최소화(토큰/성능 최적화 관점)
    var debounce;
    els.search.addEventListener("input", function () {
      clearTimeout(debounce);
      var value = els.search.value;
      debounce = setTimeout(function () {
        state.query = value;
        render();
      }, 180);
    });

    showSkeletons();
    window.TrendSource.fetchTrends().then(function (data) {
      state.all = data;
      renderStats();
      render();
    }).catch(function () {
      els.list.innerHTML = "";
      els.empty.hidden = false;
      els.empty.querySelector("p").textContent = "데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
