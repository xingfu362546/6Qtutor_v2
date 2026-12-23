/* 超级爸妈 APP · 学习 Tab + 线上课程学习详情页 / 商品详情页（原型复刻）
   - 学习 Tab 底部「学习」进入 #/study
   - 已拥有线上课程商品对应产品资格：进入产品学习详情页（复刻 packageB/pages/study/courseDetail/comp/Online）
   - 未拥有资格：进入课程商品详情页
   - 若由导学师学节点进入（带 ci/li/ki/role），按 LearnData 的完成规则统计有效观看秒数并回写完成状态 */
(function (global) {
  "use strict";

  var LESSON_STORE_KEY = "tutor-online-lesson-done-v1";
  var TYPE_META = { 3: "视频", 4: "直播", 5: "会员", 6: "专栏", 25: "训练营" };

  var COURSES = [
    {
      id: "88001", name: "高EQ智慧父母一阶 · 线上专栏",
      productName: "高EQ智慧父母一阶", productCode: "P-20001",
      goslingResourceType: 6, teacher: "秋香", validity: "长期有效", updatePeriods: 12, buyNum: 5320,
      price: "¥1980", origin: "¥2980",
      cover: "linear-gradient(135deg,#2c5f8a,#4a86c5 56%,#7db6e6)",
      desc: "围绕「情绪—关系—沟通」三个模块，把课堂方法拆成可反复观看的线上专栏课，每期 10 分钟左右，适合碎片时间学习。",
      lessons: [
        { id: "l1", title: "第 1 讲 · 情绪来了，先做什么", duration: "09:20" },
        { id: "l2", title: "第 2 讲 · 把事实和情绪分开听", duration: "11:05" },
        { id: "l3", title: "第 3 讲 · 一致性表达：我状况三步", duration: "10:48" },
        { id: "l4", title: "第 4 讲 · 孩子不想上学，怎么接话", duration: "08:32" },
        { id: "l5", title: "第 5 讲 · 吵架时先喊暂停", duration: "09:16" },
        { id: "l6", title: "第 6 讲 · 欣赏：带归因而不是空夸", duration: "07:54" }
      ]
    },
    {
      id: "88002", name: "高EQ智慧父母二阶 · 线上视频课",
      productName: "高EQ智慧父母二阶", productCode: "P-20002",
      goslingResourceType: 3, teacher: "导师团", validity: "购买后 1 年", updatePeriods: 18, buyNum: 2210,
      price: "¥2980", origin: "¥3980",
      cover: "linear-gradient(135deg,#6a4c93,#a16ae8 58%,#d3b8ff)",
      desc: "二阶段线上视频课，聚焦家庭关系与亲子协作，从「知道」到「做到」的 18 节视频精讲。",
      lessons: [
        { id: "l1", title: "第 1 讲 · 从控制到合作", duration: "12:10" },
        { id: "l2", title: "第 2 讲 · 看见孩子的真实需要", duration: "10:42" },
        { id: "l3", title: "第 3 讲 · 夫妻教养口径不一致怎么办", duration: "11:30" },
        { id: "l4", title: "第 4 讲 · 家庭会议的 4 个步骤", duration: "09:58" }
      ]
    },
    {
      id: "88003", name: "亲密关系工作坊 · 线上会员卡",
      productName: "亲密关系工作坊", productCode: "P-30001",
      goslingResourceType: 5, teacher: "秋香", validity: "开通后 1 年", updatePeriods: 6, buyNum: 960,
      price: "¥1280", origin: "¥1980",
      cover: "linear-gradient(135deg,#8a3b5c,#d5678c 58%,#ffb3c9)",
      desc: "线上会员卡包含亲密关系工作坊录播、每月直播答疑与情绪练习卡，帮助夫妻把话说到心里。",
      lessons: [
        { id: "l1", title: "会员课 · 爱语一：肯定的语言", duration: "13:25" },
        { id: "l2", title: "会员课 · 爱语二：精心的时刻", duration: "12:08" },
        { id: "l3", title: "会员课 · 冲突后的修复对话", duration: "10:36" }
      ]
    }
  ];

  var current = { course: null, params: {}, key: "", rule: null, fromTutor: false, timer: null };
  var toastTimer = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function root() { return document.getElementById("q6-study-view"); }
  function courseById(id) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].id === String(id)) return COURSES[i];
    return null;
  }
  function isOwned(id) {
    if (global.LearnData && global.LearnData.hasOnlineQual) return global.LearnData.hasOnlineQual(id);
    try {
      var arr = JSON.parse(localStorage.getItem("tutor-online-owned-v1") || "null");
      return Array.isArray(arr) ? arr.map(String).indexOf(String(id)) >= 0 : String(id) === "88001";
    } catch (e) { return String(id) === "88001"; }
  }
  function setOwned(id) {
    if (global.LearnData && global.LearnData.setOnlineOwned) {
      var cur = global.LearnData.ownedOnlineIds();
      if (cur.indexOf(String(id)) < 0) cur.push(String(id));
      global.LearnData.setOnlineOwned(cur);
      return;
    }
    try {
      var arr = JSON.parse(localStorage.getItem("tutor-online-owned-v1") || "[\"88001\"]");
      if (arr.indexOf(String(id)) < 0) arr.push(String(id));
      localStorage.setItem("tutor-online-owned-v1", JSON.stringify(arr));
    } catch (e) { /* ignore */ }
  }
  function readLessonDone() {
    try {
      var raw = JSON.parse(localStorage.getItem(LESSON_STORE_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch (e) { return {}; }
  }
  function writeLessonDone(v) {
    try { localStorage.setItem(LESSON_STORE_KEY, JSON.stringify(v)); } catch (e) { /* ignore */ }
  }
  function lessonsDone(course) {
    var all = readLessonDone();
    var list = all[course.id];
    return Array.isArray(list) ? list : [];
  }
  function coursePercent(course) {
    var done = lessonsDone(course).length;
    var total = course.lessons.length || 1;
    return Math.min(100, Math.round((done / total) * 100));
  }
  function markLessonDone(course, lessonId, done) {
    var all = readLessonDone();
    var list = Array.isArray(all[course.id]) ? all[course.id].slice() : [];
    if (done === false) list = list.filter(function (x) { return x !== lessonId; });
    else if (list.indexOf(lessonId) < 0) list.push(lessonId);
    all[course.id] = list;
    writeLessonDone(all);
  }
  function toast(msg) {
    var el = document.getElementById("st-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "st-toast";
      el.className = "st-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("on"); }, 2000);
  }

  function stopTimer() {
    if (current.timer) { clearInterval(current.timer); current.timer = null; }
  }
  function fromTutorParams(p) {
    if (!p) return false;
    return p.ci != null && p.ci !== "" && p.ki != null && p.ki !== "" && p.li != null && p.li !== "";
  }
  function ensureTutorMap() {
    try {
      var saved = JSON.parse(sessionStorage.getItem("tutor-map") || "null");
      if (saved && saved.seen) return;
      var ci = parseInt(current.params.ci || "0", 10) || 0;
      var li = parseInt(current.params.li || "0", 10) || 0;
      var ki = parseInt(current.params.ki || "4", 10) || 4;
      var to = parseInt(sessionStorage.getItem("tutor-demo-to") || "0", 10) || 0;
      if (ci > to) to = ci;
      sessionStorage.setItem("tutor-map", JSON.stringify({ seen: true, to: to, ci: ci, li: li, ni: ki, role: current.params.role || "student" }));
    } catch (e) { /* ignore */ }
  }
  function leaveToTutor(doneOverride) {
    stopTimer();
    if (!current.fromTutor) { location.hash = "#/study"; return; }
    var role = current.params.role || sessionStorage.getItem("tutor-role") || "student";
    var ci = parseInt(current.params.ci || "0", 10) || 0;
    var li = parseInt(current.params.li || "0", 10) || 0;
    var ki = parseInt(current.params.ki || "4", 10) || 4;
    var LD = global.LearnData;
    var done = doneOverride;
    var watchedSec = 0;
    if (done == null && LD) {
      done = LD.isCompleted(current.key);
      watchedSec = LD.getProgress(current.key).watchedSec || 0;
    }
    var payload = {
      ci: ci, li: li, ki: ki, role: role, done: !!done,
      id: current.course ? current.course.id : "", kind: "线上课程", watchedSec: watchedSec || 0
    };
    try { sessionStorage.setItem("tutor-learn-return", JSON.stringify(payload)); } catch (e) { /* ignore */ }
    ensureTutorMap();
    location.hash = "#/tutor/flow";
  }

  function ruleText(info) {
    if (!info || !info.fromTutor) return "";
    var prog = info.LD.getProgress(info.key);
    if (info.rule.secondsEnabled && info.rule.seconds > 0) {
      var cur = Math.min(prog.watchedSec, info.rule.seconds);
      return "学完条件：累计有效观看 " + info.rule.seconds + " 秒（当前 " + cur + " / " + info.rule.seconds + " 秒）" + (prog.completed ? " · 已学完" : " · 学习中…");
    }
    return "学完条件：进入学习详情页即算学完" + (prog.completed ? " · 已学完" : "");
  }
  function ruleBarHtml(info) {
    if (!info || !info.fromTutor) return "";
    var done = info.LD.isCompleted(info.key);
    return '<div class="st-rulebar' + (done ? " done" : "") + '" id="st-rulebar">' + esc(ruleText(info)) + "</div>";
  }

  function renderHome() {
    stopTimer();
    var el = root();
    if (!el) return;
    var cards = COURSES.map(function (c) {
      var owned = isOwned(c.id);
      var pct = coursePercent(c);
      var typeName = TYPE_META[c.goslingResourceType] || "课程";
      var statusTag = owned ? '<em class="owned">' + (pct >= 100 ? "已完成" : "进行中") + "</em>" : '<em class="gray">未拥有</em>';
      return '<div class="st-course-card" data-st-course="' + esc(c.id) + '">'
        + '<div class="st-cover" style="background:' + c.cover + '"><i>' + typeName + "</i>" + statusTag + "<span>" + esc(c.productName) + "</span></div>"
        + '<div class="st-card-body"><b>' + esc(c.name) + "</b>"
        + "<small>" + (owned ? ("已学 " + pct + "% · ") : "未拥有该线上课程商品 · ") + esc(c.teacher) + "</small>"
        + '<div class="st-row"><span class="st-pill' + (owned ? "" : " gray") + '">' + (owned ? "已拥有 · 查看学习详情" : "查看商品详情") + "</span><small>更新至 " + c.updatePeriods + " 期</small></div>"
        + "</div></div>";
    }).join("");
    el.innerHTML = '<div class="st-page">'
      + '<div class="st-home">'
      + '<div class="st-topbar"><h1>学习</h1></div>'
      + '<div class="st-search">🔍 搜索课程</div>'
      + '<div class="st-tabs"><span>线下课程</span><span>6Q领袖营</span><span class="on">线上课程</span></div>'
      + '<div class="st-section-title">线上课程（演示数据：88001 已拥有资格；88002 / 88003 未拥有）</div>'
      + cards
      + '<div class="st-notice">复刻自超级爸妈 APP「学习」Tab：已拥有线上课程商品对应产品资格 → 进入产品学习详情页；未拥有 → 进入课程商品详情页。点击卡片查看对应页面。</div>'
      + '</div></div>';
    el.querySelectorAll("[data-st-course]").forEach(function (card) {
      card.onclick = function () {
        var id = card.getAttribute("data-st-course");
        location.hash = "#/study?id=" + encodeURIComponent(id);
      };
    });
  }

  function renderLearning(course) {
    var el = root();
    if (!el) return;
    var info = current;
    var pct = coursePercent(course);
    var doneList = lessonsDone(course);
    var typeName = TYPE_META[course.goslingResourceType] || "课程";
    var tabsSt = { detail: false, catalog: true };
    var lessonHtml = course.lessons.map(function (l, i) {
      var done = doneList.indexOf(l.id) >= 0;
      return '<div class="st-lesson' + (done ? " done" : "") + '" data-st-lesson="' + esc(l.id) + '">'
        + '<span class="no">' + (i + 1) + "</span>"
        + '<span class="tx"><b>' + esc(l.title) + "</b><small>约 " + esc(l.duration) + " · 可反复观看</small></span>"
        + "<em>" + (done ? "已学完 ✓" : "去学习") + "</em></div>";
    }).join("");
    var statusCard = "";
    if (course.goslingResourceType === 3) {
      statusCard = '<div class="st-status-card"><div class="st-sc-label">视频课程</div><div class="st-progress"><span>当前已学习</span><div class="bar"><i style="width:' + pct + '%"></i></div><b>' + pct + "%</b></div></div>";
    } else if (course.goslingResourceType === 6) {
      statusCard = '<div class="st-status-card"><div class="st-sc-label">专栏课程</div><div class="st-sc-big">' + (pct >= 100 ? "已学完" : "学习中") + '</div><div class="st-progress"><span>课程进度</span><div class="bar"><i style="width:' + pct + '%"></i></div><b>' + pct + "%</b></div></div>";
    } else if (course.goslingResourceType === 5) {
      statusCard = '<div class="st-status-card"><div class="st-sc-label">开通中，有效期至</div><div class="st-sc-big">' + esc(course.validity) + '</div><div class="st-progress"><span>课程进度</span><div class="bar"><i style="width:' + pct + '%"></i></div><b>' + pct + "%</b></div></div>";
    } else {
      statusCard = '<div class="st-status-card"><div class="st-sc-label">直播课程</div><div class="st-sc-big">直播已结束，查看录播重温课程内容吧</div></div>';
    }

    el.innerHTML = '<div class="st-page">'
      + '<div class="st-banner" style="background:' + course.cover + '">'
      + '<button class="st-bback" type="button" id="st-back">‹ ' + (info.fromTutor ? "学习地图" : "返回") + "</button>"
      + '<div class="st-banner-kicker">' + typeName + " · 共 " + course.lessons.length + " 期</div>"
      + "<h2>" + esc(course.name) + "</h2><p>关联产品：" + esc(course.productName) + "（" + esc(course.productCode) + "） · " + esc(course.teacher) + " 主讲</p>"
      + "</div>"
      + ruleBarHtml(info)
      + statusCard
      + '<div class="st-info"><div class="st-info-type">' + typeName + " · 共 " + course.lessons.length + " 期</div><h3>" + esc(course.name) + '</h3><p class="st-sub">' + esc(course.desc) + "</p>"
      + '<div class="st-info-items">'
      + '<div class="st-info-item"><span>主讲人</span><b>' + esc(course.teacher) + "</b></div>"
      + '<div class="st-info-item"><span>有效期</span><b>' + esc(course.validity) + "</b></div>"
      + '<div class="st-info-item"><span>学习人数</span><b>' + course.buyNum + " 人已学习</b></div>"
      + "</div></div>"
      + '<div class="st-detail-tabs"><span data-st-tab="catalog" class="on">目录</span><span data-st-tab="detail">详情</span></div>'
      + '<div class="st-detail-body" id="st-detail-body">'
      + '<div id="st-tab-catalog">' + lessonHtml + "</div>"
      + '<div id="st-tab-detail" hidden><div class="st-desc"><p>' + esc(course.desc) + "</p><p>课程类型：" + typeName + " · 关联课程产品：" + esc(course.productName) + "（" + esc(course.productCode) + "）。</p></div></div>"
      + "</div>"
      + '<div class="st-bottom-bar"><button class="st-btn-ghost" type="button" id="st-pick-done">标记下一节学完</button><button class="st-btn-main" type="button" id="st-go-learn">去学习</button></div>'
      + "</div>";

    el.querySelector("#st-back").onclick = function () { leaveToTutor(); };
    el.querySelectorAll("[data-st-tab]").forEach(function (t) {
      t.onclick = function () {
        el.querySelectorAll("[data-st-tab]").forEach(function (x) { x.classList.remove("on"); });
        t.classList.add("on");
        var id = t.getAttribute("data-st-tab");
        el.querySelector("#st-tab-catalog").hidden = id !== "catalog";
        el.querySelector("#st-tab-detail").hidden = id !== "detail";
        el.classList.add("st-detail-body");
      };
    });
    function completeNextLesson() {
      var done = lessonsDone(course);
      var next = course.lessons.filter(function (l) { return done.indexOf(l.id) < 0; })[0];
      if (!next) { toast("全部课时已学完"); return; }
      markLessonDone(course, next.id, true);
      toast("已完成：" + next.title);
      renderLearning(course);
    }
    el.querySelectorAll("[data-st-lesson]").forEach(function (row, idx) {
      row.onclick = function () {
        var lid = row.getAttribute("data-st-lesson");
        markLessonDone(course, lid, true);
        renderLearning(course);
      };
    });
    el.querySelector("#st-go-learn").onclick = completeNextLesson;
    el.querySelector("#st-pick-done").onclick = completeNextLesson;
  }

  function renderProduct(course) {
    var el = root();
    if (!el) return;
    var info = current;
    var typeName = TYPE_META[course.goslingResourceType] || "课程";
    el.innerHTML = '<div class="st-page">'
      + '<div class="st-banner" style="background:' + course.cover + '">'
      + '<button class="st-bback" type="button" id="st-back">‹ ' + (info.fromTutor ? "返回" : "返回学习") + "</button>"
      + '<div class="st-banner-kicker">线上课程商品 · ' + typeName + "</div>"
      + "<h2>" + esc(course.name) + "</h2><p>关联课程产品：" + esc(course.productName) + "（" + esc(course.productCode) + "）</p>"
      + "</div>"
      + '<div class="st-info">'
      + '<span class="st-product-badge" id="st-noqual">你还没有拥有该线上课程资格 · 当前为商品详情页</span>'
      + '<div class="st-price-row"><b>' + esc(course.price) + '</b><s>' + esc(course.origin) + "</s><small style=\"color:#86909c\">" + course.buyNum + " 人已学习</small></div>"
      + "<h3>" + esc(course.name) + "</h3>"
      + "<p class=\"st-sub\">" + esc(course.desc) + "</p>"
      + '<div class="st-info-items">'
      + '<div class="st-info-item"><span>课程类型</span><b>' + typeName + " · 更新至 " + course.updatePeriods + " 期</b></div>"
      + '<div class="st-info-item"><span>主讲人</span><b>' + esc(course.teacher) + "</b></div>"
      + '<div class="st-info-item"><span>有效期</span><b>' + esc(course.validity) + "</b></div>"
      + '<div class="st-info-item"><span>包含课时</span><b>共 ' + course.lessons.length + " 讲</b></div>"
      + "</div></div>"
      + '<div class="st-rulebar">拥有该线上课程商品对应产品资格后，将进入「学习详情页」按课时学习；当前未拥有资格，先展示商品详情。</div>'
      + '<div class="st-detail-body" style="border-radius:14px;padding-bottom:16px"><div class="st-desc"><p><b>适合谁学：</b>希望系统学习 6Q 方法、需要反复回看的家长。</p><p><b>学习方式：</b>购买/核销后获得课程资格，进入学习详情页按目录学习，进度自动记录。</p></div></div>'
      + '<div class="st-bottom-bar">'
      + '<button class="st-btn-ghost" type="button" id="st-back-bottom">' + (info.fromTutor ? "返回学习地图" : "返回学习") + "</button>"
      + '<button class="st-btn-main" type="button" id="st-buy">立即购买（演示开通）</button>'
      + "</div>"
      + "</div>";
    el.querySelector("#st-back").onclick = function () { leaveToTutor(false); };
    el.querySelector("#st-back-bottom").onclick = function () { leaveToTutor(false); };
    el.querySelector("#st-buy").onclick = function () {
      setOwned(course.id);
      toast("已开通课程资格，进入学习详情页");
      renderLearning(course);
      startTutorTracking(course);
    };
  }

  function show(params) {
    params = params || {};
    stopTimer();
    current.params = params;
    current.fromTutor = fromTutorParams(params);
    current.course = null;
    current.key = "";
    current.rule = null;
    current.LD = global.LearnData;
    var el = root();
    if (!el) return;
    if (params.id) {
      var course = courseById(params.id);
      if (course) {
        current.course = course;
        var LD = global.LearnData;
        var role = params.role || sessionStorage.getItem("tutor-role") || "student";
        var ci = parseInt(params.ci, 10) || 0;
        var li = parseInt(params.li, 10) || 0;
        var ki = parseInt(params.ki, 10) || 4;
        if (current.fromTutor && LD) {
          current.key = LD.nodeKey(role, ci, li, ki);
          current.rule = LD.getRule(current.key);
        }
        if (!isOwned(course.id)) { renderProduct(course); return; }
        renderLearning(course);
        startTutorTracking(course);
        return;
      }
    }
    renderHome();
  }

  /* 已进入（或刚开通）学习详情页后，按学节点规则开始统计完成状态 */
  function startTutorTracking(course) {
    stopTimer();
    if (!current.fromTutor) return;
    var LD = global.LearnData;
    if (!LD || !current.key || !current.rule) return;
    var p = current.params || {};
    var role = p.role || sessionStorage.getItem("tutor-role") || "student";
    var ci = parseInt(p.ci, 10) || 0;
    var li = parseInt(p.li, 10) || 0;
    var ki = parseInt(p.ki, 10) || 4;
    if (!current.rule.secondsEnabled) {
      LD.completeNode(role, ci, li, ki, { kind: "线上课程", id: course.id, name: course.name });
      var bar0 = document.getElementById("st-rulebar");
      if (bar0) {
        bar0.textContent = ruleText({ fromTutor: true, key: current.key, rule: current.rule, LD: LD });
        bar0.classList.add("done");
      }
      return;
    }
    if (!(current.rule.seconds > 0)) return;
    var sec = current.rule.seconds;
    current.timer = setInterval(function () {
      if (document.hidden) return;
      var before = LD.isCompleted(current.key);
      var prog = LD.addWatched(role, ci, li, ki, 1, { kind: "线上课程", id: course.id, name: course.name });
      if (!before && prog.completed) toast("已累计观看 " + sec + " 秒，本节已学完！");
      var bar = document.getElementById("st-rulebar");
      if (bar) {
        bar.textContent = ruleText({ fromTutor: true, key: current.key, rule: current.rule, LD: LD });
        if (prog.completed) bar.classList.add("done");
      }
    }, 1000);
  }

  global.SuperStudy = {
    show: show,
    courses: COURSES,
    courseById: courseById,
    isOwned: isOwned,
    setOwned: setOwned,
    resetLessons: function () { try { localStorage.removeItem(LESSON_STORE_KEY); } catch (e) { /* ignore */ } }
  };
})(window);
