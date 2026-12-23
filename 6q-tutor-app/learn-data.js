/* 学节点内容目录：与后台 content-admin.js 共用 localStorage tutor-content-catalog-v1 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "tutor-content-catalog-v1";
  var RULES_KEY = "tutor-learn-rules-v1";
  var PROGRESS_KEY = "tutor-learn-progress-v1";
  var OWNED_ONLINE_KEY = "tutor-online-owned-v1";
  var DEFAULT_OWNED_ONLINE = ["88001"];

  function readJson(key, fallback) {
    try {
      var raw = JSON.parse(global.localStorage.getItem(key) || "null");
      return raw && typeof raw === "object" ? raw : fallback;
    } catch (e) { return fallback; }
  }
  function writeJson(key, val) {
    try { global.localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }
  function nodeKey(role, ci, li, ki) {
    return (role || "student") + ":" + (ci || 0) + "-" + (li || 0) + "-" + (ki || 0);
  }
  /* 学节点完成规则：默认不开启按秒数（进入 / 开始播放即算学完）；
     开启后按累计有效观看秒数达标才算学完；不设固定默认秒数。 */
  function defaultRule() { return { secondsEnabled: false, seconds: 0 }; }
  function getRule(role, ci, li, ki) {
    var all = readJson(RULES_KEY, {});
    var key = typeof role === "string" && ci == null ? role : nodeKey(role, ci, li, ki);
    var r = all[key];
    if (!r || typeof r !== "object") return defaultRule();
    return { secondsEnabled: !!r.secondsEnabled, seconds: Math.max(0, parseInt(r.seconds, 10) || 0) };
  }
  function setRule(role, ci, li, ki, rule) {
    var all = readJson(RULES_KEY, {});
    var key = typeof role === "string" && ci == null ? role : nodeKey(role, ci, li, ki);
    all[key] = { secondsEnabled: !!(rule && rule.secondsEnabled), seconds: Math.max(0, parseInt(rule && rule.seconds, 10) || 0) };
    writeJson(RULES_KEY, all);
  }
  function getProgress(role, ci, li, ki) {
    var all = readJson(PROGRESS_KEY, {});
    var key = typeof role === "string" && ci == null ? role : nodeKey(role, ci, li, ki);
    var rec = all[key];
    return {
      watchedSec: rec && rec.watchedSec ? +rec.watchedSec : 0,
      completed: !!(rec && rec.completed),
      completedAt: (rec && rec.completedAt) || 0,
      role: role, ci: ci, li: li, ki: ki
    };
  }
  function isCompleted(role, ci, li, ki) { return getProgress(role, ci, li, ki).completed; }
  function completeNode(role, ci, li, ki, meta) {
    var all = readJson(PROGRESS_KEY, {});
    var key = nodeKey(role, ci, li, ki);
    var rec = all[key] || {};
    rec.watchedSec = rec.watchedSec || 0;
    rec.completed = true;
    rec.completedAt = rec.completedAt || Date.now();
    if (meta) {
      if (meta.kind) rec.kind = meta.kind;
      if (meta.id) rec.id = String(meta.id);
      if (meta.name) rec.name = meta.name;
      if (meta.watchedSec != null && meta.watchedSec > rec.watchedSec) rec.watchedSec = meta.watchedSec;
    }
    all[key] = rec;
    writeJson(PROGRESS_KEY, all);
    return getProgress(role, ci, li, ki);
  }
  /* 记录累计有效观看秒数（前台 + 播放中），到达阈值自动标记完成；返回最新进度与是否达标 */
  function addWatched(role, ci, li, ki, deltaSec, meta) {
    var all = readJson(PROGRESS_KEY, {});
    var key = nodeKey(role, ci, li, ki);
    var rec = all[key] || {};
    rec.watchedSec = Math.min(86400, (rec.watchedSec || 0) + Math.max(0, Math.round(deltaSec || 0)));
    if (meta) {
      if (meta.kind) rec.kind = meta.kind;
      if (meta.id) rec.id = String(meta.id);
      if (meta.name) rec.name = meta.name;
    }
    var rule = getRule(role, ci, li, ki);
    if (!rec.completed && rule.secondsEnabled && rule.seconds > 0 && rec.watchedSec >= rule.seconds) {
      rec.completed = true;
      rec.completedAt = Date.now();
    }
    all[key] = rec;
    writeJson(PROGRESS_KEY, all);
    return getProgress(role, ci, li, ki);
  }
  function parseDuration(str) {
    var m = String(str || "").match(/(\d+):(\d+)/);
    return m ? (parseInt(m[1], 10) || 0) * 60 + (parseInt(m[2], 10) || 0) : 0;
  }
  function ownedOnlineIds() {
    var arr = readJson(OWNED_ONLINE_KEY, null);
    if (Array.isArray(arr)) return arr.map(String);
    return DEFAULT_OWNED_ONLINE.slice();
  }
  function hasOnlineQual(columnId) {
    return ownedOnlineIds().indexOf(String(columnId)) >= 0;
  }
  function setOnlineOwned(ids) {
    writeJson(OWNED_ONLINE_KEY, (ids || []).map(String));
  }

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
    routeForKi: routeForKi,
    nodeKey: nodeKey,
    defaultRule: defaultRule,
    getRule: getRule,
    setRule: setRule,
    getProgress: getProgress,
    isCompleted: isCompleted,
    completeNode: completeNode,
    addWatched: addWatched,
    parseDuration: parseDuration,
    ownedOnlineIds: ownedOnlineIds,
    hasOnlineQual: hasOnlineQual,
    setOnlineOwned: setOnlineOwned
  };
})(typeof window !== "undefined" ? window : globalThis);