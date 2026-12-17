/* 超级爸妈 APP · 课程页（按源码 sixQEducation-mp/pages/tabBar/course 复刻）
   源码结构：
   - 顶部 TabContainer：线下课程 / 线上课程 / 6Q领袖营
   - 每个 Tab 内：左侧 ClassifyList 分类栏（172rpx）；右侧课程列表
   - 线下课程：二级分类 chips + 筛选按钮（RightFilter 抽屉：开课地区 / 主讲导师 / 开课时间 / 是否为报读课程）+ 筛选预览 + 课程卡（box-1）+ 期数列表 PlanItem（box-2）
   - 线上课程：课程卡（封面左下资源类型标签、免费/价格+划线价、学习人数）
   - 6Q领袖营：课程卡（封面、标签、价格、学习人数）
   源码接口：goods/api/goods/category/product/list、goods/api/goods/product/list、goods/api/product/periods/list、
             goods/api/goods/category/online/list、goods/api/goods/onlineGoodsList、
             goods/api/goods/category/camps/list、goods/api/goods/camps/list。
   当前原型使用本地演示数据，保留同样的字段名与分页/筛选行为。 */
(function (global) {
  "use strict";

  var PLAN_PAGE_SIZE = 2;

  var CLASSIFY_OFFLINE = [
    { id: "all", name: "全部", children: [] },
    { id: "eq", name: "高EQ智慧父母", children: [
      { id: "eq-1", name: "一阶" },
      { id: "eq-2", name: "二阶" },
      { id: "eq-share", name: "分享会" }
    ] },
    { id: "relation", name: "亲密关系", children: [
      { id: "rel-work", name: "亲密关系工作坊" },
      { id: "rel-share", name: "亲密关系分享会" }
    ] },
    { id: "parent", name: "亲子沟通", children: [
      { id: "pc-teen", name: "青春期" },
      { id: "pc-study", name: "学习力" }
    ] },
    { id: "self", name: "个人成长", children: [
      { id: "self-emo", name: "情绪管理" }
    ] }
  ];

  var CLASSIFY_ONLINE = [
    { id: "", name: "全部" },
    { id: "eq", name: "高EQ智慧父母" },
    { id: "relation", name: "亲密关系" },
    { id: "parent", name: "亲子沟通" },
    { id: "self", name: "个人成长" }
  ];

  var CLASSIFY_CAMP = [
    { id: "", name: "全部" },
    { id: "camp-6q", name: "6Q 领袖营" },
    { id: "camp-teen", name: "青少年成长营" },
    { id: "camp-family", name: "家庭成长营" }
  ];

  var ONLINE_TAG = {
    3: { name: "视频", unit: "人已学习" },
    4: { name: "直播", unit: "人已学习" },
    5: { name: "会员", unit: "人已学习" },
    6: { name: "专栏", unit: "人已学习" },
    25: { name: "训练营", unit: "人已学习" }
  };

  var CITIES = ["广州", "深圳", "上海", "北京", "成都", "杭州"];
  var TEACHERS = [
    { userId: "t1", teacherName: "刘老师" },
    { userId: "t2", teacherName: "李老师" },
    { userId: "t3", teacherName: "王老师" },
    { userId: "t4", teacherName: "陈老师" }
  ];

  var COVER_IMGS = {
    family: "assets/sketch/qzai-family.png",
    book: "assets/sketch/qzai-book.png",
    share: "assets/sketch/qzai-share.png",
    read: "assets/sketch/qzai-read.png",
    steps: "assets/sketch/qzai-steps.png"
  };

  function cover(theme, title, sub, img) {
    return { theme: theme, title: title, sub: sub, img: img };
  }

  var OFFLINE_COURSES = [
    {
      id: "oc-eq1", type: 1, goodsType: 1, cat: "eq", sub: "eq-1",
      name: "高EQ智慧父母 · 一阶", tag: 3, labelList: ["高情商沟通", "情绪管理", "自主学习"],
      minPrice: 3980, buyNum: 2860, signType: 2, hasActivityPresent: false,
      cover: cover("a", "高EQ智慧父母", "一阶 · 高情商沟通", COVER_IMGS.family),
      plans: [
        { id: "oc-eq1-p43", name: "第 43 期 · 广州（周末走读）", cityName: "广州", startTime: "2027-01-09", endTime: "2027-01-10", unitPrice: 3980, teacherList: ["刘老师"] },
        { id: "oc-eq1-p44", name: "第 44 期 · 深圳（周末走读）", cityName: "深圳", startTime: "2027-01-16", endTime: "2027-01-17", unitPrice: 3980, teacherList: ["李老师"] },
        { id: "oc-eq1-p45", name: "第 45 期 · 成都（周末走读）", cityName: "成都", startTime: "2027-01-23", endTime: "2027-01-24", unitPrice: 4280, teacherList: ["王老师"] },
        { id: "oc-eq1-p46", name: "第 46 期 · 上海（周末走读）", cityName: "上海", startTime: "2027-02-20", endTime: "2027-02-21", unitPrice: 4280, teacherList: ["陈老师"] }
      ]
    },
    {
      id: "oc-eq2", type: 1, goodsType: 1, cat: "eq", sub: "eq-2",
      name: "高EQ智慧父母 · 二阶", tag: 3, labelList: ["天生气质", "心理成长", "家庭关系"],
      minPrice: 4980, buyNum: 1420, signType: 2, hasActivityPresent: false,
      cover: cover("b", "高EQ智慧父母", "二阶 · 天生气质", COVER_IMGS.read),
      plans: [
        { id: "oc-eq2-p18", name: "第 18 期 · 广州（周末走读）", cityName: "广州", startTime: "2027-02-27", endTime: "2027-02-28", unitPrice: 4980, teacherList: ["刘老师"] },
        { id: "oc-eq2-p19", name: "第 19 期 · 深圳（周末走读）", cityName: "深圳", startTime: "2027-03-06", endTime: "2027-03-07", unitPrice: 4980, teacherList: ["李老师"] },
        { id: "oc-eq2-p20", name: "第 20 期 · 杭州（周末走读）", cityName: "杭州", startTime: "2027-03-13", endTime: "2027-03-14", unitPrice: 5280, teacherList: ["王老师"] }
      ]
    },
    {
      id: "oc-share", type: 1, goodsType: 1, cat: "eq", sub: "eq-share",
      name: "6Q 分享会", tag: 1, labelList: ["先听懂", "再决定", "线下沙龙"],
      minPrice: 99, buyNum: 5320, signType: 1, hasActivityPresent: true,
      cover: cover("f", "6Q 分享会", "先听懂，再决定要不要一起学", COVER_IMGS.share),
      plans: [
        { id: "oc-share-p12", name: "第 12 期 · 广州", cityName: "广州", startTime: "2026-12-20", endTime: "2026-12-20", unitPrice: 99, teacherList: ["刘老师"] },
        { id: "oc-share-p13", name: "第 13 期 · 深圳", cityName: "深圳", startTime: "2026-12-27", endTime: "2026-12-27", unitPrice: 99, teacherList: ["李老师"] },
        { id: "oc-share-p14", name: "第 14 期 · 北京", cityName: "北京", startTime: "2027-01-03", endTime: "2027-01-03", unitPrice: 99, teacherList: ["王老师"] }
      ]
    },
    {
      id: "oc-rel-work", type: 1, goodsType: 1, cat: "relation", sub: "rel-work",
      name: "亲密关系工作坊", tag: 2, labelList: ["夫妻关系", "爱语说明书", "家庭关系"],
      minPrice: 5980, buyNum: 860, signType: 2, hasActivityPresent: false,
      cover: cover("d", "亲密关系工作坊", "爱语 · 夫妻关系与家庭", COVER_IMGS.share),
      plans: [
        { id: "oc-rel-work-p9", name: "第 9 期 · 广州", cityName: "广州", startTime: "2027-01-16", endTime: "2027-01-17", unitPrice: 5980, teacherList: ["陈老师"] },
        { id: "oc-rel-work-p10", name: "第 10 期 · 上海", cityName: "上海", startTime: "2027-02-06", endTime: "2027-02-07", unitPrice: 5980, teacherList: ["王老师"] }
      ]
    },
    {
      id: "oc-rel-share", type: 1, goodsType: 1, cat: "relation", sub: "rel-share",
      name: "亲密关系分享会", tag: 2, labelList: ["一阶后可选", "分支分享会"],
      minPrice: 199, buyNum: 520, signType: 1, hasActivityPresent: false,
      cover: cover("e", "亲密关系分享会", "一阶后 / 二阶后可选分支", COVER_IMGS.family),
      plans: [
        { id: "oc-rel-share-p5", name: "第 5 期 · 广州", cityName: "广州", startTime: "2027-02-13", endTime: "2027-02-13", unitPrice: 199, teacherList: ["刘老师"] },
        { id: "oc-rel-share-p6", name: "第 6 期 · 成都", cityName: "成都", startTime: "2027-02-27", endTime: "2027-02-27", unitPrice: 199, teacherList: ["李老师"] }
      ]
    },
    {
      id: "oc-teen", type: 1, goodsType: 1, cat: "parent", sub: "pc-teen",
      name: "青春期家长必修 · 线下工作坊", tag: 3, labelList: ["青春期", "亲子沟通"],
      minPrice: 1980, buyNum: 730, signType: 2, hasActivityPresent: false,
      cover: cover("c", "青春期家长必修", "读懂青春期，走进孩子心", COVER_IMGS.family),
      plans: [
        { id: "oc-teen-p21", name: "第 21 期 · 广州", cityName: "广州", startTime: "2027-03-06", endTime: "2027-03-07", unitPrice: 1980, teacherList: ["刘老师"] },
        { id: "oc-teen-p22", name: "第 22 期 · 深圳", cityName: "深圳", startTime: "2027-03-20", endTime: "2027-03-21", unitPrice: 1980, teacherList: ["李老师"] }
      ]
    },
    {
      id: "oc-study", type: 1, goodsType: 1, cat: "parent", sub: "pc-study",
      name: "学习力家长工作坊", tag: 3, labelList: ["学习力", "自主学习"],
      minPrice: 1680, buyNum: 410, signType: 1, hasActivityPresent: false,
      cover: cover("f", "学习力家长工作坊", "自主学习 · 亲子共学", COVER_IMGS.steps),
      plans: [
        { id: "oc-study-p8", name: "第 8 期 · 成都", cityName: "成都", startTime: "2027-03-13", endTime: "2027-03-14", unitPrice: 1680, teacherList: ["王老师"] },
        { id: "oc-study-p9", name: "第 9 期 · 杭州", cityName: "杭州", startTime: "2027-03-27", endTime: "2027-03-28", unitPrice: 1680, teacherList: ["陈老师"] }
      ]
    },
    {
      id: "oc-emo", type: 1, goodsType: 1, cat: "self", sub: "self-emo",
      name: "情绪管理一日工作坊", tag: 1, labelList: ["情绪管理", "自我成长"],
      minPrice: 980, buyNum: 320, signType: 1, hasActivityPresent: false,
      cover: cover("e", "情绪管理一日工作坊", "先接住情绪，再好好说话", COVER_IMGS.read),
      plans: [
        { id: "oc-emo-p6", name: "第 6 期 · 广州", cityName: "广州", startTime: "2027-01-17", endTime: "2027-01-17", unitPrice: 980, teacherList: ["陈老师"] },
        { id: "oc-emo-p7", name: "第 7 期 · 上海", cityName: "上海", startTime: "2027-02-28", endTime: "2027-02-28", unitPrice: 980, teacherList: ["刘老师"] }
      ]
    }
  ];

  var ONLINE_COURSES = [
    {
      id: "on-eq1", type: 2, cat: "eq", name: "高EQ智慧父母一阶 · 线上视频课",
      goslingResourceType: 3, isFree: false, minPrice: 1980, price: 2980, buyNum: 5320, hasActivityPresent: true,
      cover: cover("a", "高EQ智慧父母", "一阶 · 线上视频课", COVER_IMGS.family)
    },
    {
      id: "on-eq2", type: 2, cat: "eq", name: "高EQ智慧父母二阶 · 线上专栏",
      goslingResourceType: 6, isFree: false, minPrice: 2980, price: 3980, buyNum: 2210, hasActivityPresent: false,
      cover: cover("b", "高EQ智慧父母", "二阶 · 线上专栏", COVER_IMGS.read)
    },
    {
      id: "on-rel", type: 2, cat: "relation", name: "亲密关系线上会员卡",
      goslingResourceType: 5, isFree: false, minPrice: 1280, price: 1980, buyNum: 960, hasActivityPresent: false,
      cover: cover("d", "亲密关系会员卡", "夫妻关系 · 家庭关系", COVER_IMGS.share)
    },
    {
      id: "on-parent", type: 2, cat: "parent", name: "青春期家长必修 50 讲",
      goslingResourceType: 3, isFree: false, minPrice: 199, price: 399, buyNum: 12400, hasActivityPresent: false,
      cover: cover("c", "青春期家长必修 50 讲", "听懂孩子，走进青春期", COVER_IMGS.family)
    },
    {
      id: "on-emo", type: 2, cat: "self", name: "情绪词练习 · 线上训练营",
      goslingResourceType: 25, isFree: false, minPrice: 299, price: 599, buyNum: 8320, hasActivityPresent: true,
      cover: cover("e", "情绪词练习", "线上训练营 · 228 个情绪词", COVER_IMGS.steps)
    },
    {
      id: "on-think", type: 2, cat: "self", name: "6Q思维法 · 线上直播课",
      goslingResourceType: 4, isFree: true, minPrice: 0, price: 0, buyNum: 6810, hasActivityPresent: false,
      cover: cover("f", "6Q思维法", "线上直播课 · 免费学习", COVER_IMGS.family)
    }
  ];

  var CAMP_COURSES = [
    {
      id: "camp-winter", type: 3, cat: "camp-6q", name: "2027 冬令营 · 6Q 少年领袖营",
      labelList: ["7–15 岁", "第 12 期", "7 天 6 夜"], minPrice: 12800, buyNum: 1280, hasActivityPresent: false,
      cover: cover("f", "6Q 少年领袖营", "2027 冬令营", COVER_IMGS.family)
    },
    {
      id: "camp-emo", type: 3, cat: "camp-teen", name: "青少年情绪表达营",
      labelList: ["10–16 岁", "4 天 3 夜"], minPrice: 6800, buyNum: 540, hasActivityPresent: false,
      cover: cover("a", "青少年情绪表达营", "表达情绪，也照顾自己", COVER_IMGS.read)
    },
    {
      id: "camp-family", type: 3, cat: "camp-family", name: "6Q 亲子成长营",
      labelList: ["6–12 岁", "亲子同行"], minPrice: 8800, buyNum: 760, hasActivityPresent: false,
      cover: cover("c", "6Q 亲子成长营", "亲子同行 · 共同成长", COVER_IMGS.share)
    }
  ];

  /* 解锁落地页「前往学习」→ 课程页：按章节定位并高亮对应课程 */
  var UNLOCK_TARGETS = {
    1: { chapter: "分享会", product: "6Q 分享会", courseId: "oc-share" },
    2: { chapter: "一阶《高EQ智慧父母》", product: "高EQ智慧父母 · 一阶", courseId: "oc-eq1" },
    3: { chapter: "二阶", product: "高EQ智慧父母 · 二阶", courseId: "oc-eq2" },
    4: { chapter: "亲密关系工作坊", product: "亲密关系工作坊", courseId: "oc-rel-work" },
    5: { chapter: "亲密关系分享会", product: "亲密关系分享会", courseId: "oc-rel-share" }
  };

  var root = null;
  var bound = false;

  var state = {
    topTab: "offline",
    sideIndex: { offline: 0, online: 0, leaderCamp: 0 },
    offline: {
      subId: "",
      filter: { cityName: "", teacherIds: [], startTime: "", endTime: "", signTypeLimit: "" }
    },
    pending: null,
    cityPickerOpen: false,
    filterOpen: false,
    planPages: {},
    unlock: 0
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function emptyFilter() {
    return { cityName: "", teacherIds: [], startTime: "", endTime: "", signTypeLimit: "" };
  }

  function cloneFilter(f) {
    return {
      cityName: (f && f.cityName) || "",
      teacherIds: (f && f.teacherIds ? f.teacherIds.slice() : []),
      startTime: (f && f.startTime) || "",
      endTime: (f && f.endTime) || "",
      signTypeLimit: (f && f.signTypeLimit) || ""
    };
  }

  function toast(text) {
    if (global.SixQDevice) global.SixQDevice.toast(text);
  }

  function money(v) {
    var n = Number(v);
    if (isNaN(n)) n = 0;
    return n.toFixed(2);
  }

  function numSetUnit(v) {
    var n = Number(v || 0);
    if (n >= 10000) return (n / 10000).toFixed(1) + "万";
    return String(n);
  }

  function teacherName(id) {
    var item = TEACHERS.filter(function (t) { return t.userId === id; })[0];
    return item ? item.teacherName : "";
  }

  function coverHtml(course, small) {
    var c = course.cover || { theme: "a", title: course.name || "", sub: "", img: COVER_IMGS.book };
    return '<div class="course-cover course-cover--' + esc(c.theme) + '">'
      + "<b>" + esc(c.title) + "</b>"
      + (c.sub ? "<small>" + esc(c.sub) + "</small>" : "")
      + (c.img ? '<img src="' + esc(c.img) + '" alt="" aria-hidden="true">' : "")
      + "</div>";
  }

  function sideList() {
    if (state.topTab === "online") return CLASSIFY_ONLINE;
    if (state.topTab === "leaderCamp") return CLASSIFY_CAMP;
    return CLASSIFY_OFFLINE;
  }

  function renderSide() {
    var list = sideList();
    var active = state.sideIndex[state.topTab] || 0;
    if (active >= list.length) active = 0;
    var html = '<div class="course-side-inner">';
    list.forEach(function (item, i) {
      var cls = "course-side-item";
      if (i === active) cls += " is-active";
      else if (i === active - 1) cls += " is-prev";
      else if (i === active + 1) cls += " is-next";
      html += '<button type="button" class="' + cls + '" data-ca="side" data-index="' + i + '">' + esc(item.name) + "</button>";
    });
    html += '<div class="course-side-empty' + (active === list.length - 1 ? " is-active" : "") + '"></div>';
    html += "</div>";
    return html;
  }

  function previewItems(filter) {
    var preview = [];
    if (filter.cityName) preview.push(filter.cityName);
    if (filter.teacherIds && filter.teacherIds.length) {
      filter.teacherIds.forEach(function (id) {
        var name = teacherName(id);
        if (name) preview.push(name);
      });
    }
    var start = filter.startTime, end = filter.endTime;
    if (start && end) preview.push(start + " 至 " + end);
    else if (start) preview.push("开始时间：" + start);
    else if (end) preview.push("结束时间：" + end);
    return preview;
  }

  function hasAnyFilter(filter) {
    return !!(filter.cityName || (filter.teacherIds && filter.teacherIds.length) || filter.startTime || filter.endTime || filter.signTypeLimit);
  }

  function filterPlans(course, filter) {
    var plans = (course.plans || []).slice();
    return plans.filter(function (p) {
      if (filter.cityName && p.cityName !== filter.cityName) return false;
      if (filter.teacherIds && filter.teacherIds.length) {
        var names = (p.teacherList || []).map(function (n) { return n; });
        var wanted = filter.teacherIds.map(teacherName).filter(Boolean);
        if (!wanted.some(function (n) { return names.indexOf(n) >= 0; })) return false;
      }
      if (filter.startTime && p.endTime && p.endTime < filter.startTime) return false;
      if (filter.endTime && p.startTime && p.startTime > filter.endTime) return false;
      return true;
    });
  }

  function offlineCoursesFiltered() {
    var list = CLASSIFY_OFFLINE;
    var si = state.sideIndex.offline || 0;
    if (si >= list.length) si = 0;
    var cat = list[si];
    var subId = state.offline.subId;
    var filter = state.offline.filter;
    var hasFilter = hasAnyFilter(filter);
    return OFFLINE_COURSES.filter(function (c) {
      if (cat.id !== "all" && c.cat !== cat.id) return false;
      if (subId && c.sub !== subId) return false;
      if (filter.signTypeLimit === "true" && !(c.signType && c.signType !== 1)) return false;
      if (filter.signTypeLimit === "false" && (c.signType && c.signType !== 1)) return false;
      if (hasFilter) {
        var matched = filterPlans(c, filter);
        if (!matched.length) return false;
      }
      return true;
    });
  }

  function renderOfflineCard(course) {
    var filter = state.offline.filter;
    var hasFilter = hasAnyFilter(filter);
    var plans = hasFilter ? filterPlans(course, filter) : (course.plans || []).slice();
    var pages = state.planPages[course.id] || 1;
    var loaded = hasFilter ? plans.length : pages * PLAN_PAGE_SIZE;
    var shown = plans.slice(0, loaded);
    var unlockTarget = state.unlock && UNLOCK_TARGETS[state.unlock];
    var isPick = !!(unlockTarget && unlockTarget.courseId === course.id);
    var tagCls = course.tag === 2 ? "red" : course.tag === 3 ? "green" : "orange";
    var tagText = course.tag === 2 ? "家庭" : course.tag === 3 ? "亲子" : "个人";
    var html = '<div class="course-item' + (isPick ? " is-pick" : "") + '" data-course="' + esc(course.id) + '">';
    if (isPick) html += '<span class="course-pick-flag">推荐</span>';
    html += '<div class="course-card" data-ca="open-course" data-course="' + esc(course.id) + '">';
    html += '<div class="course-thumb">';
    html += coverHtml(course);
    if (course.signType && course.signType !== 1) html += '<span class="course-corner">报读课程</span>';
    html += "</div>";
    html += '<div class="course-info">';
    html += '<div class="course-title-wrap">';
    if (course.hasActivityPresent) html += '<span class="course-activity-icon">送</span>';
    html += '<span class="course-title">' + esc(course.name) + "</span></div>";
    html += '<div class="course-tags">';
    html += '<span class="course-tag ' + tagCls + '">' + tagText + "</span>";
    (course.labelList || []).forEach(function (label) {
      html += '<span class="course-tag default">' + esc(label) + "</span>";
    });
    html += "</div>";
    html += '<div class="course-bottom"><div class="course-price"><span class="unit">￥</span><span class="big">' + money(course.minPrice) + "</span></div>"
      + '<div class="course-learners">' + numSetUnit(course.buyNum) + "人已学习</div></div>";
    html += "</div></div>";

    html += '<div class="course-plans">';
    if (!plans.length) {
      html += '<div class="course-plans-bottom">暂无期数</div>';
    } else {
      shown.forEach(function (plan) {
        html += '<div class="plan-item" data-ca="open-plan" data-course="' + esc(course.id) + '" data-plan="' + esc(plan.id) + '">';
        html += '<div class="plan-thumb">' + coverHtml(course, true)
          + '<span class="plan-city-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6c-3.8 0-6.8 3-6.8 6.7 0 4.7 6.8 11.9 6.8 11.9s6.8-7.2 6.8-11.9c0-3.7-3-6.7-6.8-6.7Zm0 9.4a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"/></svg>'
          + "<span>" + esc(plan.cityName || "-") + "</span></span></div>";
        html += '<div class="plan-content"><div class="plan-name">' + esc(plan.name || "-") + "</div>";
        html += '<div class="plan-bottom">';
        if (plan.teacherList && plan.teacherList.length) {
          html += '<div class="plan-txt">' + esc(plan.teacherList.join("、")) + "</div>";
        }
        html += '<div class="plan-txt">' + esc(plan.startTime || "-") + " - " + esc(plan.endTime || "-") + "</div>";
        html += "</div></div></div>";
      });
      if (!hasFilter && plans.length > pages * PLAN_PAGE_SIZE) {
        html += '<div class="course-plans-bottom is-more" data-ca="more-plan" data-course="' + esc(course.id) + '">展开更多期数</div>';
      } else {
        html += '<div class="course-plans-bottom">没有更多期数了</div>';
      }
    }
    html += "</div></div>";
    return html;
  }

  function renderOnlineCard(course) {
    var typeInfo = ONLINE_TAG[course.goslingResourceType] || { name: "课程", unit: "人已学习" };
    var html = '<div class="course-item" data-course="' + esc(course.id) + '">';
    html += '<div class="course-card" data-ca="open-course" data-course="' + esc(course.id) + '">';
    html += '<div class="course-thumb">' + coverHtml(course);
    html += '<span class="course-type-tag">' + esc(typeInfo.name) + "</span></div>";
    html += '<div class="course-info"><div class="course-title-wrap">';
    if (course.hasActivityPresent) html += '<span class="course-activity-icon">送</span>';
    html += '<span class="course-title">' + esc(course.name) + "</span></div>";
    html += '<div class="course-bottom"><div class="course-price">';
    if (course.isFree) {
      html += '<span class="big">免费</span>';
    } else {
      html += '<span class="unit">￥</span><span class="big">' + money(course.minPrice) + '</span><span class="del">￥' + money(course.price) + "</span>";
    }
    html += '</div><div class="course-learners">' + numSetUnit(course.buyNum) + esc(typeInfo.unit) + "</div></div>";
    html += "</div></div></div>";
    return html;
  }

  function renderCampCard(course) {
    var html = '<div class="course-item" data-course="' + esc(course.id) + '">';
    html += '<div class="course-card" data-ca="open-course" data-course="' + esc(course.id) + '">';
    html += '<div class="course-thumb">' + coverHtml(course) + "</div>";
    html += '<div class="course-info"><div class="course-title-wrap">';
    if (course.hasActivityPresent) html += '<span class="course-activity-icon">送</span>';
    html += '<span class="course-title">' + esc(course.name) + "</span></div>";
    html += '<div class="course-tags">';
    (course.labelList || []).forEach(function (label) {
      html += '<span class="course-tag default">' + esc(label) + "</span>";
    });
    html += "</div>";
    html += '<div class="course-bottom"><div class="course-price"><span class="unit">￥</span><span class="big">' + money(course.minPrice) + "</span></div>"
      + '<div class="course-learners">' + numSetUnit(course.buyNum) + "人已学习</div></div>";
    html += "</div></div></div>";
    return html;
  }

  function renderRight() {
    if (state.topTab === "offline") {
      var cat = CLASSIFY_OFFLINE[state.sideIndex.offline || 0] || CLASSIFY_OFFLINE[0];
      var second = [{ id: "", name: "全部" }].concat(cat.children || []);
      if (state.offline.subId && !second.some(function (s) { return s.id === state.offline.subId; })) state.offline.subId = "";
      var filter = state.offline.filter;
      var preview = previewItems(filter);
      var html = "";
      html += '<div class="course-filter-row"><div class="course-subchips">';
      second.forEach(function (sub) {
        html += '<button type="button" class="course-subchip' + (state.offline.subId === sub.id ? " is-on" : "") + '" data-ca="sub" data-id="' + esc(sub.id) + '">' + esc(sub.name) + "</button>";
      });
      html += "</div>";
      html += '<button type="button" class="course-filter-btn' + (hasAnyFilter(filter) ? " is-on" : "") + '" data-ca="open-filter" aria-label="筛选">'
        + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16l-6.2 7.4v5.2l-3.6 1.8v-7L4 5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
        + "<span>筛选</span></button></div>";
      if (preview.length) {
        html += '<div class="course-preview-row">';
        preview.forEach(function (text) {
          html += '<span class="course-preview-chip">' + esc(text) + "</span>";
        });
        html += "</div>";
      }
      var unlockTarget = state.unlock && UNLOCK_TARGETS[state.unlock];
      if (unlockTarget) {
        html += '<div class="course-unlock-tip"><span>正在为「<b>' + esc(unlockTarget.chapter) + "</b>」准备解锁：找到「" + esc(unlockTarget.product)
          + "」完成报名与会务核销</span><a href=\"#/tutor/flow\">回到导学师 ›</a></div>";
      }
      var courses = offlineCoursesFiltered();
      html += '<div class="course-list-scroll" id="course-list-scroll"><div class="course-list">';
      if (!courses.length) {
        html += '<div class="course-empty">数据有止境，但学无止境</div>';
      } else {
        courses.forEach(function (c) { html += renderOfflineCard(c); });
      }
      html += "</div></div>";
      return html;
    }
    if (state.topTab === "online") {
      var catOnline = CLASSIFY_ONLINE[state.sideIndex.online || 0] || CLASSIFY_ONLINE[0];
      var onlineList = ONLINE_COURSES.filter(function (c) {
        return !catOnline.id || c.cat === catOnline.id;
      });
      var h = '<div class="course-list-scroll"><div class="course-list">';
      if (!onlineList.length) h += '<div class="course-empty">数据有止境，但学无止境</div>';
      else onlineList.forEach(function (c) { h += renderOnlineCard(c); });
      h += "</div></div>";
      return h;
    }
    var catCamp = CLASSIFY_CAMP[state.sideIndex.leaderCamp || 0] || CLASSIFY_CAMP[0];
    var campList = CAMP_COURSES.filter(function (c) {
      return !catCamp.id || c.cat === catCamp.id;
    });
    var ch = '<div class="course-list-scroll"><div class="course-list">';
    if (!campList.length) ch += '<div class="course-empty">数据有止境，但学无止境</div>';
    else campList.forEach(function (c) { ch += renderCampCard(c); });
    ch += "</div></div>";
    return ch;
  }

  function renderFilterPanel() {
    var p = state.pending || emptyFilter();
    var html = '<div class="course-filter-head"><button type="button" data-cf="close" aria-label="返回">‹</button><b>筛选</b></div>';
    html += '<div class="course-filter-body">';

    html += '<div class="cf-section"><h4>开课地区</h4>';
    html += '<button type="button" class="cf-city-row' + (p.cityName ? " is-on" : "") + '" data-cf="toggle-city">'
      + (p.cityName ? "<b>" + esc(p.cityName) + "</b>" : '<span style="color:#c7c2c2">选择开课地区</span>')
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6c-3.8 0-6.8 3-6.8 6.7 0 4.7 6.8 11.9 6.8 11.9s6.8-7.2 6.8-11.9c0-3.7-3-6.7-6.8-6.7Zm0 9.4a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z" fill="currentColor"/></svg></button>';
    if (state.cityPickerOpen) {
      html += '<div class="cf-options" style="margin-top:10px">';
      html += '<button type="button" class="cf-opt' + (!p.cityName ? " is-on" : "") + '" data-cf="city" data-city="">全部</button>';
      CITIES.forEach(function (city) {
        html += '<button type="button" class="cf-opt' + (p.cityName === city ? " is-on" : "") + '" data-cf="city" data-city="' + esc(city) + '">' + esc(city) + "</button>";
      });
      html += "</div>";
    }
    html += "</div>";

    html += '<div class="cf-section"><h4>主讲导师</h4><div class="cf-options">';
    html += '<button type="button" class="cf-opt' + (!p.teacherIds.length ? " is-on" : "") + '" data-cf="teacher-all">全部</button>';
    TEACHERS.forEach(function (t) {
      html += '<button type="button" class="cf-opt' + (p.teacherIds.indexOf(t.userId) >= 0 ? " is-on" : "") + '" data-cf="teacher" data-id="' + esc(t.userId) + '">' + esc(t.teacherName) + "</button>";
    });
    html += "</div></div>";

    html += '<div class="cf-section"><h4>开课时间</h4><div class="cf-date-row">'
      + '<input type="date" id="cf-start" value="' + esc(p.startTime) + '" aria-label="开课开始时间"><span>至</span>'
      + '<input type="date" id="cf-end" value="' + esc(p.endTime) + '" aria-label="开课结束时间"></div></div>';

    html += '<div class="cf-section"><h4>是否为报读课程</h4><div class="cf-options">';
    [["", "不限"], ["true", "是"], ["false", "否"]].forEach(function (pair) {
      html += '<button type="button" class="cf-opt' + (p.signTypeLimit === pair[0] ? " is-on" : "") + '" data-cf="sign" data-val="' + pair[0] + '">' + pair[1] + "</button>";
    });
    html += "</div></div>";
    html += "</div>";
    html += '<div class="course-filter-foot"><button type="button" class="cf-reset" data-cf="reset">重置</button><button type="button" class="cf-confirm" data-cf="confirm">确定</button></div>';
    return html;
  }

  function render() {
    if (!root) return;
    var prevScroll = null;
    var oldScroll = root.querySelector(".course-list-scroll");
    if (oldScroll) prevScroll = oldScroll.scrollTop;
    var sideScroll = root.querySelector(".course-side");
    var prevSideScroll = sideScroll ? sideScroll.scrollTop : 0;

    var tabs = [
      { id: "offline", name: "线下课程" },
      { id: "online", name: "线上课程" },
      { id: "leaderCamp", name: "6Q领袖营" }
    ];
    var html = '<div class="course-page">';
    html += '<div class="course-top"><div class="course-tabs" role="tablist" aria-label="课程分类">';
    tabs.forEach(function (t) {
      html += '<button type="button" role="tab" aria-selected="' + (state.topTab === t.id ? "true" : "false") + '" class="course-tab' + (state.topTab === t.id ? " is-on" : "") + '" data-ca="top" data-tab="' + t.id + '">' + t.name + "</button>";
    });
    html += "</div></div>";
    html += '<div class="course-body"><div class="course-side" id="course-side">' + renderSide() + '</div><div class="course-main">' + renderRight() + "</div></div>";
    html += '<div class="course-filter-mask" id="course-filter-mask"' + (state.filterOpen ? "" : " hidden") + "></div>";
    html += '<aside class="course-filter-panel' + (state.filterOpen ? " is-open" : "") + '" id="course-filter-panel"' + (state.filterOpen ? "" : " hidden") + '>' + renderFilterPanel() + "</aside>";
    html += "</div>";
    root.innerHTML = html;

    var newSide = root.querySelector(".course-side");
    if (newSide) newSide.scrollTop = prevSideScroll;
    var newList = root.querySelector(".course-list-scroll");
    if (newList && prevScroll != null) newList.scrollTop = prevScroll;
  }

  function openFilter() {
    state.pending = cloneFilter(state.offline.filter);
    state.cityPickerOpen = false;
    state.filterOpen = true;
    render();
    var panel = root.querySelector("#course-filter-panel");
    if (panel) {
      panel.hidden = false;
      requestAnimationFrame(function () { panel.classList.add("is-open"); });
    }
    var mask = root.querySelector("#course-filter-mask");
    if (mask) mask.hidden = false;
  }

  function closeFilter() {
    state.filterOpen = false;
    state.cityPickerOpen = false;
    var panel = root.querySelector("#course-filter-panel");
    var mask = root.querySelector("#course-filter-mask");
    if (panel) panel.classList.remove("is-open");
    if (mask) mask.hidden = true;
    setTimeout(function () {
      if (state.filterOpen) return;
      if (panel) panel.hidden = true;
      render();
    }, 240);
  }

  function paintFilterPanel(keepScroll) {
    var panel = root.querySelector("#course-filter-panel");
    if (!panel) return;
    var body = panel.querySelector(".course-filter-body");
    var prev = body ? body.scrollTop : 0;
    panel.innerHTML = renderFilterPanel();
    if (keepScroll) {
      var nextBody = panel.querySelector(".course-filter-body");
      if (nextBody) nextBody.scrollTop = prev;
    }
  }

  function onClick(ev) {
    var target = ev.target;
    if (!target || !target.closest) return;

    if (target.closest("#course-filter-mask")) {
      closeFilter();
      return;
    }

    var cf = target.closest("[data-cf]");
    if (cf) {
      ev.preventDefault();
      ev.stopPropagation();
      var act = cf.getAttribute("data-cf");
      if (!state.pending) state.pending = cloneFilter(state.offline.filter);
      var p = state.pending;
      if (act === "close") { closeFilter(); return; }
      if (act === "toggle-city") { state.cityPickerOpen = !state.cityPickerOpen; paintFilterPanel(true); return; }
      if (act === "city") { p.cityName = cf.getAttribute("data-city") || ""; state.cityPickerOpen = false; paintFilterPanel(true); return; }
      if (act === "teacher-all") { p.teacherIds = []; paintFilterPanel(true); return; }
      if (act === "teacher") {
        var id = cf.getAttribute("data-id");
        var idx = p.teacherIds.indexOf(id);
        if (idx >= 0) p.teacherIds.splice(idx, 1);
        else p.teacherIds.push(id);
        paintFilterPanel(true);
        return;
      }
      if (act === "sign") { p.signTypeLimit = cf.getAttribute("data-val") || ""; paintFilterPanel(true); return; }
      if (act === "reset") {
        state.pending = emptyFilter();
        state.cityPickerOpen = false;
        paintFilterPanel(false);
        return;
      }
      if (act === "confirm") {
        state.offline.filter = cloneFilter(p);
        state.filterOpen = false;
        state.cityPickerOpen = false;
        render();
        return;
      }
      return;
    }

    var ca = target.closest("[data-ca]");
    if (!ca) return;
    var action = ca.getAttribute("data-ca");
    if (action === "top") {
      state.topTab = ca.getAttribute("data-tab") || "offline";
      state.filterOpen = false;
      render();
      return;
    }
    if (action === "side") {
      var index = parseInt(ca.getAttribute("data-index"), 10) || 0;
      state.sideIndex[state.topTab] = index;
      if (state.topTab === "offline") {
        var item = CLASSIFY_OFFLINE[index] || CLASSIFY_OFFLINE[0];
        state.offline.subId = item.children && item.children.length ? item.children[0].id : "";
        state.offline.filter = emptyFilter();
      }
      render();
      return;
    }
    if (action === "sub") {
      state.offline.subId = ca.getAttribute("data-id") || "";
      render();
      return;
    }
    if (action === "open-filter") {
      openFilter();
      return;
    }
    if (action === "more-plan") {
      var cid = ca.getAttribute("data-course");
      state.planPages[cid] = (state.planPages[cid] || 1) + 1;
      render();
      return;
    }
    if (action === "open-course") {
      var course = allCourseById(ca.getAttribute("data-course"));
      if (course) toast("演示：进入「" + course.name + "」课程详情");
      return;
    }
    if (action === "open-plan") {
      var c2 = allCourseById(ca.getAttribute("data-course"));
      var planId = ca.getAttribute("data-plan");
      var plan = null;
      if (c2 && c2.plans) plan = c2.plans.filter(function (x) { return x.id === planId; })[0];
      if (c2 && plan) toast("演示：查看「" + c2.name + " · " + plan.name + "」期次详情");
      return;
    }
  }

  function onChange(ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === "cf-start" || t.id === "cf-end") {
      if (!state.pending) state.pending = cloneFilter(state.offline.filter);
      if (t.id === "cf-start") state.pending.startTime = t.value || "";
      else state.pending.endTime = t.value || "";
    }
  }

  function allCourseById(id) {
    var lists = [OFFLINE_COURSES, ONLINE_COURSES, CAMP_COURSES];
    for (var i = 0; i < lists.length; i++) {
      var found = lists[i].filter(function (c) { return c.id === id; })[0];
      if (found) return found;
    }
    return null;
  }

  function show(unlockId) {
    root = document.getElementById("q6-course-view");
    if (!root) return;
    if (!bound) {
      root.onclick = onClick;
      root.onchange = onChange;
      bound = true;
    }
    var uid = parseInt(unlockId || 0, 10) || 0;
    if (!UNLOCK_TARGETS[uid]) uid = 0;
    state.unlock = uid;
    state.topTab = "offline";
    state.sideIndex = { offline: 0, online: 0, leaderCamp: 0 };
    state.offline = { subId: "", filter: emptyFilter() };
    state.pending = null;
    state.filterOpen = false;
    state.cityPickerOpen = false;
    state.planPages = {};

    var target = uid ? UNLOCK_TARGETS[uid] : null;
    if (target) {
      var course = OFFLINE_COURSES.filter(function (c) { return c.id === target.courseId; })[0];
      if (course) {
        var ci = 0;
        for (var i = 0; i < CLASSIFY_OFFLINE.length; i++) {
          if (CLASSIFY_OFFLINE[i].id === course.cat) { ci = i; break; }
        }
        state.sideIndex.offline = ci;
        state.offline.subId = course.sub || "";
      }
    } else {
      var first = CLASSIFY_OFFLINE[0];
      state.offline.subId = first.children && first.children.length ? first.children[0].id : "";
    }
    render();
    if (target) {
      setTimeout(function () {
        var pick = root.querySelector(".course-item.is-pick");
        if (pick && pick.scrollIntoView) pick.scrollIntoView({ block: "center" });
      }, 80);
    }
  }

  global.SuperCourse = {
    show: show,
    rerender: render
  };
})(window);
