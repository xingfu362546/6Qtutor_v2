(function () {
  "use strict";

  /* 导学师内部路由 → 迁移后的内部页面文件 */
  var TUTOR_PAGES = {
    flow: { file: "proto.html", keep: ["review", "screen"], extra: { embed: "1" } },
    sifang: { file: "sifang.html", keep: ["review"] },
    baoshan: { file: "baoshan.html", keep: ["mountain", "review"] },
    abc: { file: "abc.html", keep: ["ci", "li", "ki", "group", "case", "role"] },
    live: { file: "live.html", keep: ["id", "ci", "li", "ki", "role"] },
    "short-video": { file: "short-video.html", keep: ["id", "ci", "li", "ki", "role"] },
    column: { file: "column-course.html", keep: ["id", "ci", "li", "ki", "role"] },
    ping: { file: "ping.html", keep: ["ci", "li", "ki", "role"] },
    "emotion-guide": { file: "emotion/emotion-guide.html", keep: ["mode", "review"] },
    "emotion-draw": { file: "emotion/emotion-draw.html", keep: ["mode"] },
    "emotion-study": { file: "emotion/emotion-study.html", keep: ["demo"] },
    emotion: { file: "emotion/emotion.html", keep: ["mode"] }
  };

  var homeView = document.getElementById("q6-home-view");
  var courseView = document.getElementById("q6-course-view");
  var studyView = document.getElementById("q6-study-view");
  var tutorView = document.getElementById("q6-tutor-view");
  var tutorFrame = document.getElementById("q6-tutor-frame");
  var frameShell = document.querySelector(".q6-frame");
  var screenShell = document.querySelector(".q6-screen");
  var tabHome = document.getElementById("q6-tab-home");
  var tabCourse = document.getElementById("q6-tab-course");
  var tabStudy = document.getElementById("q6-tab-study");
  var tabTutor = document.getElementById("q6-tab-tutor");
  var dockSelect = document.getElementById("demo-to");
  var dockRestart = document.getElementById("demo-restart");

  var currentRoute = { view: "home", tutorKey: null, params: {} };
  var currentTutorSrc = "";

  function parseHash(raw) {
    var text = String(raw || "").replace(/^#/, "");
    if (text.charAt(0) === "/") text = text.slice(1);
    var qi = text.indexOf("?");
    var path = qi >= 0 ? text.slice(0, qi) : text;
    var query = qi >= 0 ? text.slice(qi + 1) : "";
    var params = {};
    new URLSearchParams(query).forEach(function (v, k) { params[k] = v; });
    var segs = path.split("/").filter(Boolean);
    if (segs[0] === "tutor") {
      var key = segs[1] || "flow";
      if (!TUTOR_PAGES[key]) key = "flow";
      return { view: "tutor", tutorKey: key, params: params };
    }
    if (segs[0] === "course") return { view: "course", tutorKey: null, params: params };
    if (segs[0] === "study") return { view: "study", tutorKey: null, params: params };
    return { view: "home", tutorKey: null, params: {} };
  }

  function queryOf(params, keys) {
    var list = [];
    keys.forEach(function (key) {
      if (params && params[key] != null && params[key] !== "") {
        list.push(encodeURIComponent(key) + "=" + encodeURIComponent(params[key]));
      }
    });
    return list.length ? "?" + list.join("&") : "";
  }

  function hashFor(route) {
    if (route.view === "tutor") {
      var def = TUTOR_PAGES[route.tutorKey] || TUTOR_PAGES.flow;
      return "#/tutor/" + route.tutorKey + queryOf(route.params, def.keep);
    }
    if (route.view === "course") {
      return "#/course" + ((route.params && route.params.unlock) ? "?unlock=" + encodeURIComponent(route.params.unlock) : "");
    }
    if (route.view === "study") {
      var u = new URLSearchParams();
      Object.keys(route.params || {}).forEach(function (k) {
        if (route.params[k] != null && route.params[k] !== "") u.set(k, route.params[k]);
      });
      var q = u.toString();
      return "#/study" + (q ? "?" + q : "");
    }
    return "#/home";
  }

  function tutorSrcFor(key, params) {
    var def = TUTOR_PAGES[key] || TUTOR_PAGES.flow;
    var query = {};
    if (def.extra) {
      Object.keys(def.extra).forEach(function (k) { query[k] = def.extra[k]; });
    }
    def.keep.forEach(function (k) {
      if (params && params[k] != null && params[k] !== "") query[k] = params[k];
    });
    return def.file + queryOf(query, Object.keys(query));
  }

  function legacyHash() {
    var qs = new URLSearchParams(location.search);
    if (qs.get("tab") === "tutor") return "#/tutor/flow";
    if (qs.get("tab") === "course" || qs.has("unlock")) {
      return "#/course" + (qs.get("unlock") ? "?unlock=" + encodeURIComponent(qs.get("unlock")) : "");
    }
    return "#/home";
  }

  function savedQualification() {
    if (dockSelect) {
      var stored = parseInt(sessionStorage.getItem("tutor-demo-to") || "", 10);
      if (!isNaN(stored) && stored >= 0) return stored;
      try {
        var saved = JSON.parse(sessionStorage.getItem("tutor-map") || "null");
        if (saved && saved.seen) return parseInt(saved.to, 10) || 0;
      } catch (e) { /* ignore */ }
      return parseInt(dockSelect.value, 10) || 0;
    }
    return 0;
  }

  function applyRoute(route) {
    route = route || { view: "home", tutorKey: null, params: {} };
    currentRoute = route;
    var view = route.view;
    /* 从学习页返回导学师时强制重新加载导学师 iframe，让地图消费 tutor-learn-return 回传 */
    if (view === "study") {
      if (tutorFrame && currentTutorSrc !== "") tutorFrame.setAttribute("src", "about:blank");
      currentTutorSrc = "";
    }
    if (homeView) homeView.hidden = view !== "home";
    if (courseView) courseView.hidden = view !== "course";
    if (studyView) studyView.hidden = view !== "study";
    if (tutorView) tutorView.hidden = view !== "tutor";
    if (frameShell) {
      frameShell.classList.toggle("view-tutor", view === "tutor");
      frameShell.classList.toggle("view-course", view === "course");
      frameShell.classList.toggle("view-study", view === "study");
    }
    if (screenShell) {
      screenShell.classList.toggle("is-tutor", view === "tutor");
      screenShell.classList.toggle("is-course", view === "course");
      screenShell.classList.toggle("is-study", view === "study");
    }

    if (tabHome) {
      tabHome.classList.toggle("is-on", view === "home");
      if (view === "home") tabHome.setAttribute("aria-current", "page"); else tabHome.removeAttribute("aria-current");
    }
    if (tabCourse) {
      tabCourse.classList.toggle("is-on", view === "course");
      if (view === "course") tabCourse.setAttribute("aria-current", "page"); else tabCourse.removeAttribute("aria-current");
    }
    if (tabStudy) {
      tabStudy.classList.toggle("is-on", view === "study");
      if (view === "study") tabStudy.setAttribute("aria-current", "page"); else tabStudy.removeAttribute("aria-current");
    }
    if (tabTutor) {
      tabTutor.classList.toggle("is-on", view === "tutor");
      if (view === "tutor") tabTutor.setAttribute("aria-current", "page"); else tabTutor.removeAttribute("aria-current");
    }

    document.title = view === "course" ? "6Q 超级爸妈 · 课程（APP）"
      : view === "study" ? "6Q 超级爸妈 · 学习（APP）"
      : view === "tutor" ? "6Q 超级爸妈 · 导学师（APP）"
      : "6Q 超级爸妈 · 首页（APP）";

    if (view === "tutor") {
      var src = tutorSrcFor(route.tutorKey, route.params);
      if (tutorFrame && src !== currentTutorSrc) {
        currentTutorSrc = src;
        tutorFrame.setAttribute("src", src);
      }
    }

    if (view === "course") {
      var unlockId = parseInt(route.params.unlock || "0", 10) || 0;
      if (window.SuperCourse) window.SuperCourse.show(unlockId);
    }
    if (view === "study") {
      if (window.SuperStudy) window.SuperStudy.show(route.params || {});
    }

    if (dockSelect) dockSelect.value = String(savedQualification());

    if (view === "home" && homeView) homeView.scrollTop = 0;
  }

  function navigate(hash) {
    if (!hash) return;
    if (hash.charAt(0) !== "#") hash = "#" + hash;
    if (location.hash === hash) {
      applyRoute(parseHash(hash));
      return;
    }
    location.hash = hash;
  }

  function bootHash() {
    var hash = location.hash;
    if (!hash || hash === "#" || hash === "#/") hash = legacyHash();
    else hash = "#" + hash.replace(/^#/, "");
    var route = parseHash(hash);
    hash = hashFor(route);
    try {
      if (location.hash !== hash || location.search) {
        history.replaceState(null, "", location.pathname + hash);
      }
    } catch (e) { /* ignore */ }
    if (dockSelect) dockSelect.value = String(savedQualification());
    applyRoute(route);
  }

  window.addEventListener("hashchange", function () {
    applyRoute(parseHash(location.hash));
  });

  /* 页面内所有 hash 链接统一走内部路由，不整页刷新 */
  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest('a[href^="#/"]') : null;
    if (!link) return;
    ev.preventDefault();
    navigate(link.getAttribute("href"));
  });

  /* 与导学师 iframe 的消息桥：
     - q6-view：解锁前往学习 → 课程 Tab；返回 → 首页 Tab
     - q6-tutor-route：导学师内部换页（四方格 / 宝山探索 / 情绪词 / 评测评）
     - q6-tutor-state：导学师地图回传当前资格，同步左下角演示状态机 */
  window.addEventListener("message", function (ev) {
    if (ev.origin !== location.origin) return;
    var msg = ev.data || {};
    if (msg.type === "q6-view") {
      if (msg.view === "home") {
        navigate("#/home");
      } else if (msg.view === "course") {
        var nextUnlock = parseInt(msg.unlock || "0", 10) || 0;
        if (nextUnlock) {
          try { sessionStorage.setItem("tutor-unlock-ci", String(nextUnlock)); } catch (e) { /* ignore */ }
        }
        navigate("#/course" + (nextUnlock ? "?unlock=" + nextUnlock : ""));
      } else if (msg.view === "study") {
        var sp = msg.params || {};
        var u = new URLSearchParams();
        Object.keys(sp).forEach(function (k) { if (sp[k] != null && sp[k] !== "") u.set(k, sp[k]); });
        var qs = u.toString();
        navigate("#/study" + (qs ? "?" + qs : ""));
      }
      return;
    }
    if (msg.type === "q6-tutor-route" && typeof msg.route === "string") {
      var target = msg.route.charAt(0) === "#" ? msg.route : "#" + msg.route;
      var parsed = parseHash(target);
      navigate(hashFor(parsed));
      return;
    }
    if (msg.type === "q6-tutor-state") {
      var to = parseInt(msg.to, 10);
      if (!isNaN(to) && dockSelect) {
        dockSelect.value = String(to);
        try { sessionStorage.setItem("tutor-demo-to", String(to)); } catch (e) { /* ignore */ }
      }
    }
  });

  /* 左下角演示状态机：切资格立即按新资格重算学习地图；从头再走清空本次测评与进度 */
  if (dockSelect) {
    dockSelect.addEventListener("change", function () {
      var nextTo = parseInt(dockSelect.value, 10) || 0;
      try { sessionStorage.setItem("tutor-demo-to", String(nextTo)); } catch (e) { /* ignore */ }
      var route = currentRoute;
      if (route.view === "tutor" && route.tutorKey === "flow" && tutorFrame && tutorFrame.contentWindow) {
        try {
          tutorFrame.contentWindow.postMessage({ type: "q6-tutor-qual", to: nextTo }, "*");
          return;
        } catch (e) { /* fall through */ }
      }
      try { sessionStorage.setItem("tutor-demo-qual", String(nextTo)); } catch (e) { /* ignore */ }
      if (location.hash === "#/tutor/flow") applyRoute(parseHash("#/tutor/flow"));
      else navigate("#/tutor/flow");
    });
  }

  if (dockRestart) {
    dockRestart.addEventListener("click", function () {
      ["tutor-map", "tutor-quiz", "tutor-emotion-entry", "tutor-review", "tutor-ping-return", "tutor-unlock-ci"].forEach(function (k) {
        try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ }
      });
      try { localStorage.removeItem("tutor-quiz-record"); } catch (e) { /* ignore */ }
      var selected = dockSelect ? (parseInt(dockSelect.value, 10) || 0) : 0;
      try { sessionStorage.setItem("tutor-demo-to", String(selected)); } catch (e) { /* ignore */ }
      var route = currentRoute;
      if (route.view === "tutor" && route.tutorKey === "flow" && tutorFrame && tutorFrame.contentWindow) {
        try {
          tutorFrame.contentWindow.postMessage({ type: "q6-tutor-restart", to: selected }, "*");
          return;
        } catch (e) { /* fall through */ }
      }
      sessionStorage.setItem("tutor-demo-to", String(selected));
      if (location.hash === "#/tutor/flow") applyRoute(parseHash("#/tutor/flow"));
      else navigate("#/tutor/flow");
    });
  }

  bootHash();
})();
