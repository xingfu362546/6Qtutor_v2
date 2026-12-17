/* 导学师内部工具页与超级爸妈固定壳之间的路由桥：
   工具页在 iframe 内打开时，内部导航统一改成父壳的 hash 路由，避免整页跳转导致位置变化。 */
(function (global) {
  "use strict";

  if (global.self === global.top) return;
  document.documentElement.classList.add("embed-root");

  function queryString(params) {
    var list = [];
    Object.keys(params).forEach(function (key) {
      if (params[key] == null || params[key] === "") return;
      list.push(encodeURIComponent(key) + "=" + encodeURIComponent(params[key]));
    });
    return list.length ? "?" + list.join("&") : "";
  }

  function parseQuery(search) {
    var out = {};
    var q = String(search || "").replace(/^\?/, "");
    if (!q) return out;
    q.split("&").forEach(function (pair) {
      if (!pair) return;
      var bits = pair.split("=");
      var k = decodeURIComponent(bits.shift() || "");
      var v = decodeURIComponent(bits.join("=") || "");
      if (k) out[k] = v;
    });
    return out;
  }

  function pick(params, keys) {
    var out = {};
    keys.forEach(function (key) {
      if (params[key] != null) out[key] = params[key];
    });
    return out;
  }

  /* 把旧页面 href（如 proto.html?from=practice&review=1、emotion-draw.html?mode=word）
     解析成固定壳的 hash 路由。解析不了返回空字符串。 */
  function resolve(href) {
    if (!href) return "";
    var raw = String(href).trim();
    if (raw.charAt(0) === "#") return raw;
    if (/^(https?:|mailto:|javascript:|data:)/i.test(raw)) return "";
    var hashless = raw.replace(/^\.\.\//, "").replace(/^\.\//, "");
    var qIndex = hashless.indexOf("?");
    var path = qIndex >= 0 ? hashless.slice(0, qIndex) : hashless;
    var query = qIndex >= 0 ? hashless.slice(qIndex + 1) : "";
    var file = path.split("/").pop();
    var params = parseQuery(query);

    if (file === "proto.html") {
      var review = params.review === "1";
      return "#/tutor/flow" + (review ? "?review=1" : "");
    }
    if (file === "sifang.html") {
      return "#/tutor/sifang" + queryString(pick(params, ["review"]));
    }
    if (file === "baoshan.html") {
      return "#/tutor/baoshan" + queryString(pick(params, ["mountain", "review"]));
    }
    if (file === "ping.html") {
      return "#/tutor/ping" + queryString(pick(params, ["ci", "li", "ki", "role"]));
    }
    if (file === "abc.html") {
      return "#/tutor/abc" + queryString(pick(params, ["ci", "li", "ki", "group", "case", "role"]));
    }
    if (file === "live.html") {
      return "#/tutor/live" + queryString(pick(params, ["id", "ci", "li", "ki", "role"]));
    }
    if (file === "short-video.html") {
      return "#/tutor/short-video" + queryString(pick(params, ["id", "ci", "li", "ki", "role"]));
    }
    if (file === "column-course.html") {
      return "#/tutor/column" + queryString(pick(params, ["id", "ci", "li", "ki", "role"]));
    }
    if (file === "emotion-guide.html") {
      return "#/tutor/emotion-guide" + queryString(pick(params, ["mode", "review"]));
    }
    if (file === "emotion-draw.html") {
      return "#/tutor/emotion-draw" + queryString(pick(params, ["mode"]));
    }
    if (file === "emotion-study.html") {
      return "#/tutor/emotion-study" + queryString(pick(params, ["demo"]));
    }
    if (file === "emotion.html") {
      return "#/tutor/emotion" + queryString(pick(params, ["mode"]));
    }
    return "";
  }

  function routeTo(route) {
    if (!route) return false;
    try {
      global.parent.postMessage({ type: "q6-tutor-route", route: route }, "*");
      return true;
    } catch (e) {
      return false;
    }
  }

  /* 内部导航入口：嵌入时通知父壳改 hash；非嵌入时退回普通页面跳转。 */
  function go(href) {
    var route = resolve(href);
    if (!route) {
      global.location.href = href;
      return true;
    }
    if (routeTo(route)) return true;
    global.location.href = route;
    return true;
  }

  global.TutorEmbed = {
    resolve: resolve,
    go: go,
    route: routeTo,
    embedded: true
  };

  /* 拦截工具页内部普通 a[href] 跳转，统一走父壳路由 */
  document.addEventListener("click", function (ev) {
    var anchor = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!anchor) return;
    if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
    var href = anchor.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    var route = resolve(href);
    if (!route) return;
    ev.preventDefault();
    routeTo(route);
  }, true);
})(window);
