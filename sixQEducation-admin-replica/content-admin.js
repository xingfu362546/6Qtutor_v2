/* 直播间 / 短视频 / 线上专栏：维护列表 + 学节点选择数据源（localStorage tutor-content-catalog-v1） */
(function (global) {
  "use strict";

  var STORAGE_KEY = "tutor-content-catalog-v1";
  var esc = global.esc || function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };

  var COVER = {
    live: "https://image.6qedu.cn/6q/202403/live-cover-demo.jpg",
    video: "https://image.6qedu.cn/6q/202403/short-cover-demo.jpg",
    column: "https://image.6qedu.cn/6q/202403/column-cover-demo.jpg"
  };

  var SEED_LIVE = [
    { id: "10021", name: "序章开学直播", coverImage: COVER.live, liveWay: 1, startTime: "2026-03-01 19:30:00", endTime: "2026-03-01 21:00:00", liveTeamName: "官方直播组", anchor: "秋香", type: 1, liveStatus: 1, status: 1, sort: 10, createTime: "2026-02-20 10:00:00", livePlaybackStatus: 1 },
    { id: "10022", name: "分享会直播", coverImage: COVER.live, liveWay: 1, startTime: "2026-03-08 19:30:00", endTime: "2026-03-08 21:30:00", liveTeamName: "华东直播组", anchor: "小明", type: 1, liveStatus: 2, status: 1, sort: 20, createTime: "2026-02-22 11:20:00", livePlaybackStatus: 1 },
    { id: "10023", name: "一阶答疑直播", coverImage: COVER.live, liveWay: 2, startTime: "2026-02-16 20:00:00", endTime: "2026-02-16 21:30:00", liveTeamName: "一阶教务组", anchor: "导师团", type: 1, liveStatus: 3, status: 1, sort: 30, createTime: "2026-02-10 09:00:00", livePlaybackStatus: 1 },
    { id: "10024", name: "亲密关系主题直播", coverImage: COVER.live, liveWay: 1, startTime: "2026-01-12 19:00:00", endTime: "2026-01-12 20:30:00", liveTeamName: "工作坊组", anchor: "琳达", type: 2, liveStatus: 3, status: 1, sort: 40, createTime: "2026-01-05 14:00:00", livePlaybackStatus: 2 }
  ];

  var SEED_VIDEO = [
    { id: "SV-1001", title: "分享会开场", coverImage: COVER.video, shortVideoCategoryName: "分享会", labelList: [{ labelName: "沟通" }], collectNum: 12, virtualPlayNum: 800, realPlayNum: 1200, playNum: 2000, likeNum: 186, commentNum: 24, shareNum: 31, fullPlayRate: 62, memberName: "6Q官方", memberSerialNo: "M10001", type: 2, durationFormat: "01:28", status: 1, createTime: "2026-02-18 16:00:00", sort: 5 },
    { id: "SV-1002", title: "一阶课堂片段", coverImage: COVER.video, shortVideoCategoryName: "一阶", labelList: [{ labelName: "情绪" }, { labelName: "亲子" }], collectNum: 8, virtualPlayNum: 500, realPlayNum: 900, playNum: 1400, likeNum: 92, commentNum: 11, shareNum: 15, fullPlayRate: 58, memberName: "学员小雅", memberSerialNo: "M20088", type: 1, durationFormat: "02:45", status: 1, createTime: "2026-02-21 09:30:00", sort: 8 },
    { id: "SV-1003", title: "二阶练习说明", coverImage: COVER.video, shortVideoCategoryName: "二阶", labelList: [], collectNum: 3, virtualPlayNum: 200, realPlayNum: 160, playNum: 360, likeNum: 45, commentNum: 6, shareNum: 4, fullPlayRate: 41, memberName: "6Q官方", memberSerialNo: "M10001", type: 2, durationFormat: "00:59", status: 2, createTime: "2026-02-25 11:00:00", sort: 12 }
  ];

  var SEED_COLUMN = [
    { id: "88001", goslingResourceId: "GOS-OC-001", name: "高EQ智慧父母一阶", coverImage: COVER.column, productName: "高EQ智慧父母一阶", productCode: "P-20001", signDeptName: "6Q教育", updatePeriods: 24, costPrice: 19900, iosLinePrice: 29900, androidLinePrice: 29900, subscriptionVolume: 1820, virtualBuyNum: 500, sort: 1, displayStatus: 1, sharePriceDisplayStatus: true, recommended: 1, status: 1, saleTime: "2025-06-01 10:00:00" },
    { id: "88002", goslingResourceId: "GOS-OC-002", name: "高EQ智慧父母二阶", coverImage: COVER.column, productName: "高EQ智慧父母二阶", productCode: "P-20002", signDeptName: "6Q教育", updatePeriods: 18, costPrice: 25900, iosLinePrice: 39900, androidLinePrice: 39900, subscriptionVolume: 960, virtualBuyNum: 200, sort: 2, displayStatus: 1, sharePriceDisplayStatus: false, recommended: 0, status: 1, saleTime: "2025-08-15 10:00:00" },
    { id: "88003", goslingResourceId: "GOS-OC-003", name: "亲密关系工作坊", coverImage: COVER.column, productName: "亲密关系工作坊", productCode: "P-30001", signDeptName: "6Q教育", updatePeriods: 12, costPrice: 15900, iosLinePrice: 19900, androidLinePrice: 19900, subscriptionVolume: 430, virtualBuyNum: 80, sort: 3, displayStatus: 1, sharePriceDisplayStatus: true, recommended: 1, status: 2, saleTime: "2026-01-01 10:00:00" }
  ];

  function loadState() {
    try {
      var raw = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && raw.liveRooms && raw.shortVideos && raw.columns) return raw;
    } catch (e) { /* ignore */ }
    return { liveRooms: JSON.parse(JSON.stringify(SEED_LIVE)), shortVideos: JSON.parse(JSON.stringify(SEED_VIDEO)), columns: JSON.parse(JSON.stringify(SEED_COLUMN)) };
  }

  function saveState(st) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
  }

  var state = loadState();
  saveState(state);

  var liveSt = { tab: 1, keyword: "", liveStatus: "", status: "", page: 1, pageSize: 10 };
  var videoSt = { keyword: "", status: "", type: "", page: 1, pageSize: 10 };
  var columnSt = { keyword: "", status: "", recommended: "", page: 1, pageSize: 10 };

  var PAGE_SIZES = [10, 20, 50];

  function paginate(rows, st) {
    var total = rows.length;
    var pages = Math.max(1, Math.ceil(total / st.pageSize));
    if (st.page > pages) st.page = pages;
    if (st.page < 1) st.page = 1;
    var start = (st.page - 1) * st.pageSize;
    return { rows: rows.slice(start, start + st.pageSize), total: total, pages: pages };
  }

  function pagerHtml(st, bindKey) {
    var p = paginate([], st);
    return '<div class="pager" data-pager="' + bindKey + '"><span>共 ' + p.total + ' 条</span><label>每页 <select data-ps="' + bindKey + '">' + PAGE_SIZES.map(function (n) {
      return "<option" + (st.pageSize === n ? " selected" : "") + ">" + n + "</option>";
    }).join("") + '</select></label><button type="button" class="btn" data-pg="' + bindKey + '" data-dir="prev"' + (st.page <= 1 ? " disabled" : "") + ">上一页</button><span>第 " + st.page + " / " + Math.max(1, Math.ceil((p.total || 1) / st.pageSize)) + " 页</span><button type=\"button\" class=\"btn\" data-pg=\"" + bindKey + "\" data-dir=\"next\">下一页</button></div>";
  }

  function bindPager(bindKey, st, rerender) {
    document.querySelectorAll("[data-ps=\"" + bindKey + "\"]").forEach(function (sel) {
      sel.onchange = function () { st.pageSize = parseInt(sel.value, 10) || 10; st.page = 1; rerender(); };
    });
    document.querySelectorAll("[data-pg=\"" + bindKey + "\"]").forEach(function (btn) {
      btn.onclick = function () {
        if (btn.dataset.dir === "prev" && st.page > 1) st.page -= 1;
        if (btn.dataset.dir === "next") st.page += 1;
        rerender();
      };
    });
  }

  function liveStatusText(n) { return ["", "待开播", "直播中", "已完播"][n] || "—"; }
  function liveWayText(n) { return ["", "App开播", "OBS开播"][n] || "—"; }
  function shelfText(n) { return n === 1 ? "上架" : n === 2 ? "下架" : n === 0 ? "草稿" : "定时上架"; }

  function renderLiveRoomPage() {
    var rows = state.liveRooms.filter(function (r) { return r.livePlaybackStatus === liveSt.tab; });
    if (liveSt.keyword) {
      var q = liveSt.keyword;
      rows = rows.filter(function (r) { return (r.name + " " + r.id + " " + r.anchor).indexOf(q) >= 0; });
    }
    if (liveSt.liveStatus) rows = rows.filter(function (r) { return String(r.liveStatus) === liveSt.liveStatus; });
    if (liveSt.status !== "") rows = rows.filter(function (r) { return String(r.status) === liveSt.status; });
    var pg = paginate(rows, liveSt);

    var html = '<div class="pad"><div class="card"><div class="page-head"><div><h1>直播间</h1><p class="hint" style="margin:4px 0 0">接口 live/live/room/list · 导学师「学」节点可从此表选择直播间</p></div></div>';
    html += '<div class="tabs"><button type="button" class="tab' + (liveSt.tab === 1 ? " on" : "") + '" data-live-tab="1">直播中</button><button type="button" class="tab' + (liveSt.tab === 2 ? " on" : "") + '" data-live-tab="2">直播回放</button></div>';
    html += '<div class="filters"><div class="filter"><span>标题</span><input id="lr-q" value="' + esc(liveSt.keyword) + '" placeholder="请输入标题"></div>';
    html += '<div class="filter"><span>直播状态</span><select id="lr-liveStatus"><option value="">全部</option><option value="1"' + (liveSt.liveStatus === "1" ? " selected" : "") + '>待开播</option><option value="2"' + (liveSt.liveStatus === "2" ? " selected" : "") + '>直播中</option><option value="3"' + (liveSt.liveStatus === "3" ? " selected" : "") + '>已完播</option></select></div>';
    html += '<div class="filter"><span>状态</span><select id="lr-status"><option value="">全部</option><option value="1"' + (liveSt.status === "1" ? " selected" : "") + '>上架</option><option value="2"' + (liveSt.status === "2" ? " selected" : "") + '>下架</option></select></div>';
    html += '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="lr-search" type="button">查询</button><button class="btn" id="lr-reset" type="button">重置</button></div></div></div>';
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr><th>封面</th><th style="text-align:left">标题</th><th>直播间ID</th><th>开播方式</th><th>开播时间</th><th>直播团队</th><th>直播导师</th><th>直播形式</th><th>直播状态</th><th>状态</th><th>排序值</th><th>创建时间</th></tr></thead><tbody>';
    if (!pg.rows.length) html += '<tr><td colspan="12" class="hint" style="text-align:center;padding:28px 0">暂无数据</td></tr>';
  else pg.rows.forEach(function (r) {
      html += "<tr><td><span class=\"thumb\" style=\"background:#e6f7ff\">图</span></td><td style=\"text-align:left\">" + esc(r.name) + "</td><td>" + esc(r.id) + "</td><td>" + liveWayText(r.liveWay) + "</td><td>" + esc(r.startTime) + "<br>" + esc(r.endTime) + "</td><td>" + esc(r.liveTeamName) + "</td><td>" + esc(r.anchor) + "</td><td>" + (r.type === 2 ? "私密直播" : "公开直播") + "</td><td>" + liveStatusText(r.liveStatus) + "</td><td>" + shelfText(r.status) + "</td><td>" + esc(r.sort) + "</td><td>" + esc(r.createTime) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += '<div class="pager" data-pager="live"><span>共 ' + pg.total + ' 条</span><label>每页 <select data-ps="live">' + PAGE_SIZES.map(function (n) {
      return "<option" + (liveSt.pageSize === n ? " selected" : "") + ">" + n + "</option>";
    }).join("") + '</select></label><button type="button" class="btn" data-pg="live" data-dir="prev"' + (liveSt.page <= 1 ? " disabled" : "") + ">上一页</button><span>第 " + liveSt.page + " / " + pg.pages + ' 页</span><button type="button" class="btn" data-pg="live" data-dir="next"' + (liveSt.page >= pg.pages ? " disabled" : "") + ">下一页</button></div>";
    html += "</div></div>";
    document.getElementById("content").innerHTML = html;
    document.querySelectorAll("[data-live-tab]").forEach(function (b) {
      b.onclick = function () { liveSt.tab = parseInt(b.dataset.liveTab, 10); liveSt.page = 1; renderLiveRoomPage(); };
    });
    var search = document.getElementById("lr-search");
    if (search) search.onclick = function () {
      liveSt.keyword = (document.getElementById("lr-q") || {}).value || "";
      liveSt.liveStatus = (document.getElementById("lr-liveStatus") || {}).value || "";
      liveSt.status = (document.getElementById("lr-status") || {}).value || "";
      liveSt.page = 1;
      renderLiveRoomPage();
    };
    var reset = document.getElementById("lr-reset");
    if (reset) reset.onclick = function () { liveSt.keyword = ""; liveSt.liveStatus = ""; liveSt.status = ""; liveSt.page = 1; renderLiveRoomPage(); };
    bindPager("live", liveSt, renderLiveRoomPage);
  }

  function renderShortVideoPage() {
    var rows = state.shortVideos.slice();
    if (videoSt.keyword) {
      var q = videoSt.keyword;
      rows = rows.filter(function (r) { return (r.title + " " + r.id).indexOf(q) >= 0; });
    }
    if (videoSt.status) rows = rows.filter(function (r) { return String(r.status) === videoSt.status; });
    if (videoSt.type) rows = rows.filter(function (r) { return String(r.type) === videoSt.type; });
    var pg = paginate(rows, videoSt);

    var html = '<div class="pad"><div class="card"><div class="page-head"><div><h1>短视频管理</h1><p class="hint" style="margin:4px 0 0">接口 video/short/video/list · 导学师「学」节点可从此表选择短视频</p></div></div>';
    html += '<div class="filters"><div class="filter"><span>短视频标题</span><input id="sv-q" value="' + esc(videoSt.keyword) + '"></div>';
    html += '<div class="filter"><span>视频类型</span><select id="sv-type"><option value="">全部</option><option value="1"' + (videoSt.type === "1" ? " selected" : "") + '>付费视频</option><option value="2"' + (videoSt.type === "2" ? " selected" : "") + '>免费视频</option></select></div>';
    html += '<div class="filter"><span>状态</span><select id="sv-status"><option value="">全部</option><option value="1"' + (videoSt.status === "1" ? " selected" : "") + '>上架</option><option value="2"' + (videoSt.status === "2" ? " selected" : "") + '>下架</option></select></div>';
    html += '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="sv-search" type="button">查询</button><button class="btn" id="sv-reset" type="button">重置</button></div></div></div>';
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr><th style="text-align:left">短视频标题</th><th>封面</th><th>分类</th><th>播放</th><th>点赞</th><th>完播率</th><th>上传用户</th><th>视频类型</th><th>时长</th><th>状态</th><th>创建时间</th><th>排序值</th></tr></thead><tbody>';
    if (!pg.rows.length) html += '<tr><td colspan="12" class="hint" style="text-align:center;padding:28px 0">暂无数据</td></tr>';
    else pg.rows.forEach(function (r) {
      html += '<tr><td style="text-align:left">' + esc(r.title) + '</td><td><span class="thumb">图</span></td><td>' + esc(r.shortVideoCategoryName) + "</td><td>" + r.playNum + "</td><td>" + r.likeNum + "</td><td>" + (r.fullPlayRate || 0) + "%</td><td>" + esc(r.memberName) + "</td><td>" + (r.type === 1 ? "付费视频" : "免费视频") + "</td><td>" + esc(r.durationFormat) + "</td><td>" + (r.status === 1 ? "上架" : "下架") + "</td><td>" + esc(r.createTime) + "</td><td>" + r.sort + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += '<div class="pager"><span>共 ' + pg.total + ' 条</span><label>每页 <select data-ps="video">' + PAGE_SIZES.map(function (n) {
      return "<option" + (videoSt.pageSize === n ? " selected" : "") + ">" + n + "</option>";
    }).join("") + '</select></label><button type="button" class="btn" data-pg="video" data-dir="prev"' + (videoSt.page <= 1 ? " disabled" : "") + ">上一页</button><span>第 " + videoSt.page + " / " + pg.pages + ' 页</span><button type="button" class="btn" data-pg="video" data-dir="next"' + (videoSt.page >= pg.pages ? " disabled" : "") + ">下一页</button></div>";
    html += "</div></div>";
    document.getElementById("content").innerHTML = html;
    document.getElementById("sv-search").onclick = function () {
      videoSt.keyword = document.getElementById("sv-q").value;
      videoSt.status = document.getElementById("sv-status").value;
      videoSt.type = document.getElementById("sv-type").value;
      videoSt.page = 1;
      renderShortVideoPage();
    };
    document.getElementById("sv-reset").onclick = function () { videoSt.keyword = ""; videoSt.status = ""; videoSt.type = ""; videoSt.page = 1; renderShortVideoPage(); };
    bindPager("video", videoSt, renderShortVideoPage);
  }

  function renderColumnPage() {
    var rows = state.columns.slice();
    if (columnSt.keyword) {
      var q = columnSt.keyword;
      rows = rows.filter(function (r) { return (r.name + " " + r.id + " " + r.goslingResourceId).indexOf(q) >= 0; });
    }
    if (columnSt.status !== "") rows = rows.filter(function (r) { return String(r.status) === columnSt.status; });
    if (columnSt.recommended !== "") rows = rows.filter(function (r) { return String(r.recommended) === columnSt.recommended; });
    var pg = paginate(rows, columnSt);

    var html = '<div class="pad"><div class="card"><div class="page-head"><div><h1>专栏管理</h1><p class="hint" style="margin:4px 0 0">接口 goods/online/specialColumn/list · 导学师「学」节点线上课程从此表选择「线上课程商品」</p></div></div>';
    html += '<div class="filters"><div class="filter"><span>专栏名称</span><input id="col-q" value="' + esc(columnSt.keyword) + '"></div>';
    html += '<div class="filter"><span>状态</span><select id="col-status"><option value="">全部</option><option value="1"' + (columnSt.status === "1" ? " selected" : "") + '>上架</option><option value="0"' + (columnSt.status === "0" ? " selected" : "") + '>下架</option><option value="2"' + (columnSt.status === "2" ? " selected" : "") + '>待上架</option></select></div>';
    html += '<div class="filter"><span>首页推荐</span><select id="col-rec"><option value="">全部</option><option value="1"' + (columnSt.recommended === "1" ? " selected" : "") + '>是</option><option value="0"' + (columnSt.recommended === "0" ? " selected" : "") + '>否</option></select></div>';
    html += '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="col-search" type="button">查询</button><button class="btn" id="col-reset" type="button">重置</button></div></div></div>';
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr><th>id</th><th>专栏ID</th><th>封面</th><th style="text-align:left">专栏名称</th><th>关联产品</th><th>签约主体</th><th>更新期数</th><th>真实/虚拟销量</th><th>排序值</th><th>前端显示</th><th>首页推荐</th><th>状态</th><th>上架时间</th></tr></thead><tbody>';
    if (!pg.rows.length) html += '<tr><td colspan="13" class="hint" style="text-align:center;padding:28px 0">暂无数据</td></tr>';
    else pg.rows.forEach(function (r) {
      html += "<tr><td>" + esc(r.id) + "</td><td>" + esc(r.goslingResourceId) + '</td><td><span class="thumb">图</span></td><td style="text-align:left">' + esc(r.name) + "</td><td>" + esc(r.productName) + "</td><td>" + esc(r.signDeptName) + "</td><td>" + r.updatePeriods + "</td><td>" + r.subscriptionVolume + "/" + r.virtualBuyNum + "</td><td>" + r.sort + "</td><td>" + (r.displayStatus ? "是" : "否") + "</td><td>" + (r.recommended ? "是" : "否") + "</td><td>" + (r.status === 1 ? "上架" : r.status === 0 ? "下架" : "待上架") + "</td><td>" + esc(r.saleTime) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += '<div class="pager"><span>共 ' + pg.total + ' 条</span><label>每页 <select data-ps="column">' + PAGE_SIZES.map(function (n) {
      return "<option" + (columnSt.pageSize === n ? " selected" : "") + ">" + n + "</option>";
    }).join("") + '</select></label><button type="button" class="btn" data-pg="column" data-dir="prev"' + (columnSt.page <= 1 ? " disabled" : "") + ">上一页</button><span>第 " + columnSt.page + " / " + pg.pages + ' 页</span><button type="button" class="btn" data-pg="column" data-dir="next"' + (columnSt.page >= pg.pages ? " disabled" : "") + ">下一页</button></div>";
    html += "</div></div>";
    document.getElementById("content").innerHTML = html;
    document.getElementById("col-search").onclick = function () {
      columnSt.keyword = document.getElementById("col-q").value;
      columnSt.status = document.getElementById("col-status").value;
      columnSt.recommended = document.getElementById("col-rec").value;
      columnSt.page = 1;
      renderColumnPage();
    };
    document.getElementById("col-reset").onclick = function () { columnSt.keyword = ""; columnSt.status = ""; columnSt.recommended = ""; columnSt.page = 1; renderColumnPage(); };
    bindPager("column", columnSt, renderColumnPage);
  }

  function learnSource(kind) {
    if (kind === "直播间") {
      return {
        module: "直播 · 直播间管理",
        api: "live/live/room/list",
        columns: ["直播间ID", "标题", "开播时间", "直播状态"],
        rows: state.liveRooms.filter(function (r) { return r.livePlaybackStatus === 1; }).map(function (r) {
          return { id: String(r.id), label: r.name, cells: [String(r.id), r.name, r.startTime, liveStatusText(r.liveStatus)] };
        })
      };
    }
    if (kind === "短视频") {
      return {
        module: "运营管理 · 短视频管理",
        api: "video/short/video/list",
        columns: ["短视频标题", "分类", "视频类型", "状态"],
        rows: state.shortVideos.filter(function (r) { return r.status === 1; }).map(function (r) {
          return { id: String(r.id), label: r.title, cells: [r.title, r.shortVideoCategoryName || "—", r.type === 1 ? "付费视频" : "免费视频", r.status === 1 ? "上架" : "下架"] };
        })
      };
    }
    if (kind === "线上课程") {
      var onlineTypeName = { 3: "视频", 4: "直播", 5: "会员", 6: "专栏", 25: "训练营" };
      return {
        module: "线上课程管理 · 线上课程商品",
        api: "goods/api/goods/onlineGoodsList",
        pickLabel: "选择一个线上课程商品",
        columns: ["商品ID", "线上课程商品", "关联课程产品", "课程类型", "状态"],
        rows: state.columns.filter(function (r) { return r.status === 1; }).map(function (r) {
          return {
            id: String(r.id),
            label: r.name,
            cells: [String(r.id), r.name, r.productName || "—", onlineTypeName[r.goslingResourceType] || "专栏", r.status === 1 ? "上架" : "待上架"]
          };
        })
      };
    }
    return null;
  }

  function refreshCanvasLearnSources() {
    if (!global.LEARN_SOURCES) return;
    ["直播间", "短视频", "线上课程"].forEach(function (k) {
      var src = learnSource(k);
      if (src) global.LEARN_SOURCES[k] = src;
    });
  }

  global.CONTENT_CATALOG = {
    state: function () { return state; },
    learnSource: learnSource,
    refresh: refreshCanvasLearnSources
  };
  global.renderLiveRoomPage = renderLiveRoomPage;
  global.renderShortVideoPage = renderShortVideoPage;
  global.renderColumnPage = renderColumnPage;

  refreshCanvasLearnSources();
})(window);