/* 学节点内容目录：与后台 content-admin.js 共用 localStorage tutor-content-catalog-v1 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "tutor-content-catalog-v1";

  var SEED = {
    liveRooms: [
      { id: "10021", name: "序章开学直播", liveStatus: 1, status: 1, livePlaybackStatus: 1, anchor: "秋香", startTime: "2026-03-01 19:30:00" },
      { id: "10022", name: "分享会直播", liveStatus: 2, status: 1, livePlaybackStatus: 1, anchor: "小明", startTime: "2026-03-08 19:30:00" },
      { id: "10023", name: "一阶答疑直播", liveStatus: 3, status: 1, livePlaybackStatus: 1, anchor: "导师团", startTime: "2026-02-16 20:00:00" }
    ],
    shortVideos: [
      { id: "SV-1001", title: "分享会开场", shortVideoCategoryName: "分享会", type: 2, durationFormat: "01:28", status: 1, likeNum: 186 },
      { id: "SV-1002", title: "一阶课堂片段", shortVideoCategoryName: "一阶", type: 1, durationFormat: "02:45", status: 1, likeNum: 92 }
    ],
    columns: [
      { id: "88001", name: "高EQ智慧父母一阶", goslingResourceId: "GOS-OC-001", updatePeriods: 24, productName: "高EQ智慧父母一阶", status: 1 },
      { id: "88002", name: "高EQ智慧父母二阶", goslingResourceId: "GOS-OC-002", updatePeriods: 18, productName: "高EQ智慧父母二阶", status: 1 }
    ]
  };

  function readStore() {
    try {
      var raw = JSON.parse(global.localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && raw.liveRooms && raw.shortVideos && raw.columns) return raw;
    } catch (e) { /* ignore */ }
    return null;
  }

  function catalog() {
    var s = readStore();
    if (s) return s;
    if (global.CONTENT_CATALOG && global.CONTENT_CATALOG.state) return global.CONTENT_CATALOG.state();
    return SEED;
  }

  function kindForKi(ki) {
    if (ki === 0) return "直播间";
    if (ki === 2) return "短视频";
    if (ki === 4) return "线上课程";
    return "";
  }

  function listForKind(kind) {
    var c = catalog();
    if (kind === "直播间") return c.liveRooms || [];
    if (kind === "短视频") return c.shortVideos || [];
    if (kind === "线上课程") return c.columns || [];
    return [];
  }

  function pickId(kind, ci, li) {
    var rows = listForKind(kind).filter(function (r) {
      if (kind === "直播间") return r.livePlaybackStatus !== 2;
      if (kind === "短视频") return r.status === 1;
      if (kind === "线上课程") return r.status === 1;
      return true;
    });
    if (!rows.length) rows = listForKind(kind);
    if (!rows.length) return { id: "", title: "" };
    var idx = ((ci || 0) * 11 + (li || 0)) % rows.length;
    var row = rows[idx];
    var title = row.name || row.title || row.label || "";
    return { id: String(row.id), title: title };
  }

  function findById(kind, id) {
    if (!id) return null;
    var rows = listForKind(kind);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].id) === String(id)) return rows[i];
    }
    return null;
  }

  function routeForKi(ki, ci, li, explicitId) {
    var kind = kindForKi(ki);
    if (!kind) return null;
    var pick = explicitId ? { id: explicitId, title: (findById(kind, explicitId) || {}).name || "" } : pickId(kind, ci, li);
    if (!pick.id) return null;
    if (kind === "直播间") return "#/tutor/live?id=" + encodeURIComponent(pick.id);
    if (kind === "短视频") return "#/tutor/short-video?id=" + encodeURIComponent(pick.id);
    return "#/tutor/column?id=" + encodeURIComponent(pick.id);
  }

  global.LearnData = {
    catalog: catalog,
    kindForKi: kindForKi,
    listForKind: listForKind,
    pickId: pickId,
    findById: findById,
    routeForKi: routeForKi
  };
})(typeof window !== "undefined" ? window : globalThis);