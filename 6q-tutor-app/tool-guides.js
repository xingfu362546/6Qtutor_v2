/* 复习本的收录记录：同一域下各工具页与导学师首页共用。
   看完一次工具的教学引导就会记下来；再次看引导不重复记，只更新时间。 */
(function (global) {
  "use strict";
  var KEY = "tutor-tool-guides";
  var DEFS = {
    sifang: {
      id: "sifang",
      name: "四方格",
      short: "四个区，先看谁开心、谁不爽",
      img: "assets/tools/sifang.svg",
      review: "sifang.html?review=1"
    },
    baoshan: {
      id: "baoshan",
      name: "宝山探索",
      short: "从行为到自我，六层往里挖",
      img: "assets/tools/baoshan.svg",
      review: "baoshan.html?review=1"
    },
    word: {
      id: "word",
      name: "情绪词",
      short: "抽一张词，连到身体",
      img: "assets/tools/word.svg",
      review: "emotion/emotion-guide.html?mode=word&review=1"
    },
    scene: {
      id: "scene",
      name: "情绪场景",
      short: "从场景里选一个最贴的词",
      img: "assets/tools/scene.svg",
      review: "emotion/emotion-guide.html?mode=scene&review=1"
    }
  };
  function read() {
    try {
      var raw = global.localStorage.getItem(KEY);
      var map = raw ? JSON.parse(raw) : {};
      return map && typeof map === "object" ? map : {};
    } catch (e) {
      return {};
    }
  }
  function write(map) {
    try { global.localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) { /* ignore */ }
  }
  function legacyDone(id) {
    try {
      if (id === "sifang" && global.sessionStorage.getItem("tutor-sifang-intro") === "1") return true;
      if (id === "baoshan" && global.sessionStorage.getItem("tutor-baoshan-intro") === "1") return true;
    } catch (e) { /* ignore */ }
    return false;
  }
  function isDone(id) {
    var map = read();
    return !!(map[id] && map[id].done) || legacyDone(id);
  }
  function markDone(id) {
    if (!id || !DEFS[id]) return;
    var map = read();
    var prev = map[id] || {};
    map[id] = { done: true, first: prev.first || Date.now(), last: Date.now() };
    write(map);
    try {
      if (id === "sifang") global.sessionStorage.setItem("tutor-sifang-intro", "1");
      if (id === "baoshan") global.sessionStorage.setItem("tutor-baoshan-intro", "1");
    } catch (e) { /* ignore */ }
  }
  function doneList() {
    return Object.keys(DEFS).filter(isDone);
  }
  global.TutorGuides = {
    defs: DEFS,
    order: ["sifang", "baoshan", "word", "scene"],
    isDone: isDone,
    markDone: markDone,
    doneList: doneList,
    reset: function () { write({}); }
  };
})(window);
