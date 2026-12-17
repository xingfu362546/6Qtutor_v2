/* AI 专区后台原型（从 6Q_AIarea/admin 迁入统一 6Q 管理端）
   菜单：6Q AI → AI专区 → 工具管理 / 积分规则 / 补给包 / 消耗返还 / 订单管理 / 情绪词数据源
   数据保存在 localStorage["tutor-admin-ai-v1"]，刷新/切菜单不丢。 */
(function (global) {
  "use strict";

  var STORE_KEY = "tutor-admin-ai-v1";

  var DEFAULTS = {
    version: "v1.0.2",
    tools: [
      {
        sort: 1, name: "心画测评", key: "xinhua", sub: "12 分钟", href: "xinhua.html",
        online: true, unlocked: true,
        unit: "session", unitLabel: "每次生成心画", chargeAt: "generate",
        chargeAtLabel: "点「生成心画」后，生成成功才扣", chargeOnSuccess: true,
        points: 3, dailyCap: 0, freeUsable: true, lockReason: "",
        note: "看 4 步不扣；点「生成心画」发起生成，成功出图才扣 1 次，异常不扣。"
      },
      {
        sort: 2, name: "6Q思维法", key: "think", sub: "对话", href: "chat.html?tool=think",
        online: true, unlocked: true,
        unit: "round", unitLabel: "每次提问", chargeAt: "send",
        chargeAtLabel: "每次发送问题，回答正常返回才扣", chargeOnSuccess: true,
        points: 2, dailyCap: 0, freeUsable: true, lockReason: "",
        note: "对话走智能体：发一次、回一次算一次；接口异常或空返回不扣。"
      },
      {
        sort: 3, name: "情绪词练习", key: "emotion", sub: "228 个", href: "emotion.html",
        online: true, unlocked: true,
        unit: "session", unitLabel: "每次开始学习", chargeAt: "start",
        chargeAtLabel: "点「开始学习」时", chargeOnSuccess: false,
        points: 2, dailyCap: 0, freeUsable: true, lockReason: "",
        note: "选牌、翻牌、看词义不扣；点「开始学习」时结算，本次学习里的提问不再扣。"
      },
      {
        sort: 4, name: "亲子互动26问", key: "q26", sub: "待解锁", href: "chat.html?tool=q26",
        online: true, unlocked: false,
        unit: "round", unitLabel: "每次提问", chargeAt: "send",
        chargeAtLabel: "每次发送问题，回答正常返回才扣", chargeOnSuccess: true,
        points: 2, dailyCap: 0, freeUsable: true, lockReason: "v1.0.0 暂不开放",
        note: "v1.0.0 锁定，不可进入，不产生扣费。开放后按对话类口径，成功返回才扣。"
      },
      {
        sort: 5, name: "100个问题", key: "q100", sub: "待解锁", href: "",
        online: true, unlocked: false,
        unit: "round", unitLabel: "每次提问", chargeAt: "send",
        chargeAtLabel: "每次发送问题，回答正常返回才扣", chargeOnSuccess: true,
        points: 2, dailyCap: 0, freeUsable: true, lockReason: "待解锁",
        note: "v1.0.0 不开放，首页显示为待解锁。"
      }
    ],
    freeQuota: {
      monthly: 1,
      scope: "全专区共用",
      reset: "自然月 1 日 0 点",
      hint: "全专区每月共 1 次免费会话额度，所有已开放工具一起用。",
      insufficient: "打开补给包"
    },
    pack: {
      name: "补给包",
      orderType: "AI补给包",
      minorCanPurchase: false,
      discount: false,
      plans: [
        { points: 60, price: "¥99", badge: "最划算", online: true, sort: 1 },
        { points: 20, price: "¥39.9", badge: "最多人选", online: true, sort: 2 },
        { points: 6, price: "¥19.9", badge: "", online: true, sort: 3 }
      ]
    },
    returnTiers: [
      { name: "萌芽", minSpent: 0, percent: 0, online: true },
      { name: "初绽", minSpent: 50, percent: 10, online: true },
      { name: "盛放", minSpent: 200, percent: 20, online: true },
      { name: "满档", minSpent: 500, percent: 30, online: true }
    ],
    settle: {
      period: "自然日",
      time: "次日 0 点",
      queue: "进入系统发放队列，陆续到账"
    },
    orders: [
      { id: "AI202612020001", user: "小Q妈妈", type: "AI补给包", points: 60, price: "¥99", status: "已支付", at: "2026-12-02 10:21" },
      { id: "AI202612020002", user: "乐妈", type: "AI补给包", points: 20, price: "¥39.9", status: "已支付", at: "2026-12-02 09:48" },
      { id: "AI202612010014", user: "果果爸", type: "AI补给包", points: 6, price: "¥19.9", status: "待支付", at: "2026-12-01 22:05" },
      { id: "AI202612010009", user: "小Q妈妈", type: "AI补给包", points: 20, price: "¥39.9", status: "已支付", at: "2026-12-01 16:32" },
      { id: "AI202611300021", user: "安安妈", type: "AI补给包", points: 60, price: "¥99", status: "已退款", at: "2026-11-30 20:14" },
      { id: "AI202611300006", user: "晨晨爸", type: "AI补给包", points: 6, price: "¥19.9", status: "已支付", at: "2026-11-30 11:07" }
    ],
    emotion: {
      ontology: "emotion_word", version: "v2",
      objects: 6, relations: 6, actions: 8,
      words: 228,
      suits: [
        { name: "喜", count: 68, color: "#ff7a3c" },
        { name: "怒", count: 33, color: "#e2543c" },
        { name: "哀", count: 82, color: "#4f7ea8" },
        { name: "惧", count: 45, color: "#7d62b5" }
      ],
      bodySignals: 456, scenes: 228, sceneOptions: 912, glossOptions: 894,
      agent: "情绪词教练 Q仔",
      agentId: "2628e58c-53a5-4688-9ed1-8c9fcd4a2f35",
      agentStatus: "已发布",
      api: "POST /api/v1/open/agents/{id}/chat",
      platform: "http://127.0.0.1:8001",
      lastCheck: "2026-12-02 15:52"
    }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function loadData() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (raw && Array.isArray(raw.tools) && raw.pack && raw.emotion) return raw;
    } catch (e) { /* ignore */ }
    return clone(DEFAULTS);
  }
  var D = loadData();
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(D)); } catch (e) { /* ignore */ }
  }

  function he(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function nowText() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }
  function isNonNegInt(n) { return typeof n === "number" && isFinite(n) && Math.floor(n) === n && n >= 0; }

  function tag(text, cls) {
    return '<span class="tag ' + (cls || "tag-off") + '">' + he(text) + "</span>";
  }
  function sw(on, attrs) {
    return '<button type="button" class="ai-switch' + (on ? " is-on" : "") + '" role="switch" aria-checked="' +
      (on ? "true" : "false") + '" ' + (attrs || "") + "></button>";
  }
  function btn(label, cls, attrs) {
    return '<button type="button" class="btn ' + (cls || "") + '" ' + (attrs || "") + ">" + he(label) + "</button>";
  }

  function rerender() {
    if (typeof global.render === "function") global.render();
  }

  /* ---------- toast ---------- */
  var toastTimer = 0;
  function toast(msg) {
    var node = document.getElementById("ai-toast");
    if (!node) {
      node = document.createElement("div");
      node.id = "ai-toast";
      node.className = "ai-toast";
      document.body.appendChild(node);
    }
    node.textContent = msg;
    node.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove("is-show"); }, 2300);
  }

  /* ---------- dialog ---------- */
  function closeDialog() {
    var mask = document.getElementById("ai-dlg-mask");
    var dlg = document.getElementById("ai-dlg");
    if (mask) mask.remove();
    if (dlg) dlg.remove();
  }
  function openDialog(opts) {
    closeDialog();
    var mask = document.createElement("div");
    mask.className = "mask";
    mask.id = "ai-dlg-mask";
    var box = document.createElement("div");
    box.className = "ai-modal";
    box.id = "ai-dlg";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<div class="ai-modal-head"><h3>' + he(opts.title || "编辑") + '</h3>' +
        '<button type="button" class="btn iconbtn" data-ai-x aria-label="关闭">×</button></div>' +
      '<div class="ai-modal-body">' + (opts.body || "") + "</div>" +
      '<div class="ai-modal-foot">' +
        (opts.hideCancel ? "" : '<button type="button" class="btn" data-ai-cancel>取消</button>') +
        '<button type="button" class="btn primary" data-ai-ok>' + he(opts.okText || "确定") + "</button>" +
      "</div>";
    document.body.appendChild(mask);
    document.body.appendChild(box);
    mask.onclick = closeDialog;
    box.querySelector("[data-ai-x]").onclick = closeDialog;
    var cancel = box.querySelector("[data-ai-cancel]");
    if (cancel) cancel.onclick = closeDialog;
    box.querySelector("[data-ai-ok]").onclick = function () {
      if (opts.onOk && opts.onOk(box) === false) return;
      if (!opts.keepOpen) closeDialog();
    };
    box.querySelectorAll("[data-ai-toggle]").forEach(function (node) {
      node.onclick = function () {
        node.classList.toggle("is-on");
        node.setAttribute("aria-checked", node.classList.contains("is-on") ? "true" : "false");
      };
    });
    return box;
  }

  /* ---------- shared helpers ---------- */
  function bindPageSwitches(root) {
    root.querySelectorAll("[data-ai-toggle]").forEach(function (node) {
      if (node.closest("#ai-dlg")) return;
      node.onclick = function () {
        node.classList.toggle("is-on");
        node.setAttribute("aria-checked", node.classList.contains("is-on") ? "true" : "false");
      };
    });
  }
  function formRow(label, control, hint) {
    return '<div class="ai-form-row"><label class="ai-form-label">' + he(label) + '</label>' +
      '<div class="ai-form-control">' + control + (hint ? '<p class="ai-form-hint">' + he(hint) + "</p>" : "") + "</div></div>";
  }
  function statCard(label, value, sub) {
    return '<div class="ai-stat-card"><small>' + he(label) + "</small><b>" + he(value) + "</b><em>" + sub + "</em></div>";
  }

  /* ============================================================
     工具管理
     ============================================================ */
  var toolQuery = "";
  function sortedTools() {
    return D.tools.slice().sort(function (a, b) {
      return (a.sort || 0) - (b.sort || 0) || (a.key < b.key ? -1 : 1);
    });
  }
  function renderTools() {
    var rows = sortedTools().filter(function (t) {
      return !toolQuery || (t.name + " " + t.key).indexOf(toolQuery) >= 0;
    });
    var pg = AdminPager.paginate("aiTools", rows);
    var body = pg.rows.map(function (t) {
      return "<tr>"
        + '<td class="ai-num">' + t.sort + "</td>"
        + '<td class="ai-left"><b>' + he(t.name) + '</b><div class="ai-sub">' + he(t.sub || "") + "</div></td>"
        + '<td class="ai-mono">' + he(t.key) + "</td>"
        + '<td class="ai-mono ai-left">' + he(t.href || "—") + "</td>"
        + '<td class="ai-center">' + sw(t.online, 'data-ai-toggle-tool="online" data-key="' + he(t.key) + '"') + "</td>"
        + '<td class="ai-left">' + sw(t.unlocked, 'data-ai-toggle-tool="unlocked" data-key="' + he(t.key) + '"')
          + (t.unlocked ? "" : ' <span class="ai-sub">' + he(t.lockReason || "未解锁") + "</span>") + "</td>"
        + "<td>" + he(t.unitLabel) + "</td>"
        + '<td class="ai-left ai-sub" style="white-space:normal;max-width:200px">' + he(t.chargeAtLabel || "—") + "</td>"
        + '<td class="ai-num">' + t.points + "</td>"
        + '<td class="ai-num">' + (t.dailyCap ? t.dailyCap : "不限") + "</td>"
        + '<td><div class="ops"><button type="button" class="link" data-ai-act="edit-tool" data-key="' + he(t.key) + '">编辑</button></div></td>'
        + "</tr>";
    }).join("");
    if (!pg.rows.length) body = '<tr><td colspan="11" class="hint" style="padding:32px 0">没有符合条件的工具</td></tr>';
    return '' +
      '<div class="pad"><div class="ai-page">' +
        '<div class="card">' +
          '<div class="page-head"><div><h1>工具管理</h1>' +
            '<p class="hint" style="margin:4px 0 0">控制 C 端专区首页的五个入口、开放状态和计费口径。</p></div></div>' +
          '<div class="ai-alert">v1.0.0 只开放心画测评、6Q思维法、情绪词练习。26问陪练、100个问题保持未解锁：首页灰锁，直接打开也只显示锁定页。</div>' +
          '<div class="ai-alert">扣费时机按工具类型固定：情绪词点「开始学习」即结算；心画点「生成心画」且生成成功才扣；对话类发送问题后，回答正常返回才扣，接口异常或空返回不扣。</div>' +
          '<div class="filters" style="margin-top:12px">' +
            '<div class="filter" style="width:280px"><span>工具名称 / 标识</span>' +
              '<input id="ai-tool-q" placeholder="搜索工具名称 / 标识" value="' + he(toolQuery) + '"></div>' +
            '<div class="filter" style="width:auto"><span>&nbsp;</span><div class="filter-actions">' +
              btn("查询", "primary", 'data-ai-act="search-tools"') +
              btn("重置", "", 'data-ai-act="reset-tools"') +
              btn("刷新", "", 'data-ai-act="refresh-tools"') +
              btn("新增工具", "", 'disabled title="v1.0.0 工具固定五个"') +
            "</div></div>" +
          "</div>" +
          '<div class="table-wrap" style="margin-top:16px"><table class="grid ai-table"><thead><tr>' +
            '<th>排序</th><th class="ai-left">工具</th><th>标识</th><th class="ai-left">入口页</th>' +
            '<th>上架</th><th class="ai-left">解锁</th>' +
            "<th>计费单位</th><th class=\"ai-left\">扣费时机</th><th>单价</th><th>每日上限</th><th>操作</th>" +
          "</tr></thead><tbody>" + body + "</tbody></table></div>" +
          AdminPager.html(pg) +
          '<p class="hint" style="margin-top:12px">上架 = 专区里出不出现；解锁 = 出现后能不能进。两个开关独立。</p>' +
        "</div></div></div>";
  }
  function toolByKey(key) {
    return D.tools.filter(function (x) { return x.key === key; })[0] || null;
  }
  function openToolEditor(tool) {
    var body = '' +
      '<form id="tool-form">' +
        formRow("工具名称", '<input class="ai-input" data-f="name" value="' + he(tool.name) + '" maxlength="12" />') +
        formRow("副标题", '<input class="ai-input" data-f="sub" value="' + he(tool.sub || "") + '" />',
          "C 端卡片第二行，例如「228 个」「12 分钟」「待解锁」。") +
        formRow("入口页", '<input class="ai-input" data-f="href" value="' + he(tool.href || "") + '" />',
          "锁定工具可保留入口，前端只显示锁定页。") +
        formRow("上架", sw(tool.online, 'data-ai-toggle="online"') + '<span class="ai-sub" style="margin-left:8px">关闭后专区首页不出现</span>') +
        formRow("解锁", sw(tool.unlocked, 'data-ai-toggle="unlocked"') + '<span class="ai-sub" style="margin-left:8px">关闭后显示灰锁，不可进入</span>') +
        formRow("未解锁文案", '<input class="ai-input" data-f="lockReason" value="' + he(tool.lockReason || "") + '" placeholder="例如 v1.0.0 暂不开放" />') +
        formRow("计费单位", '<select class="ai-select" data-f="unit">' +
          '<option value="round"' + (tool.unit === "round" ? " selected" : "") + ">每次提问</option>" +
          '<option value="session"' + (tool.unit === "session" ? " selected" : "") + ">每次开始学习 / 生成心画</option>" +
          "</select>") +
        formRow("扣费时机", '<span class="ai-sub">' + he(tool.chargeAtLabel || "—") + "（由工具类型决定，不可改）</span>") +
        formRow("单价（积分）", '<input class="ai-input ai-num-input" type="number" min="0" step="1" data-f="points" value="' + tool.points + '" />') +
        formRow("每日上限", '<input class="ai-input ai-num-input" type="number" min="0" step="1" data-f="dailyCap" value="' + tool.dailyCap + '" />',
          "0 表示不限；达到上限后不再扣费。") +
        formRow("排序", '<input class="ai-input ai-num-input" type="number" min="1" step="1" data-f="sort" value="' + tool.sort + '" />') +
      "</form>";
    openDialog({
      title: "编辑工具 · " + tool.name,
      body: body,
      okText: "保存",
      onOk: function (modal) {
        var name = modal.querySelector('[data-f="name"]').value.trim();
        if (!name) { toast("工具名称不能为空"); return false; }
        if (name.length > 12) { toast("工具名称最长 12 个字"); return false; }
        var points = Number(modal.querySelector('[data-f="points"]').value);
        if (!isNonNegInt(points)) { toast("单价必须是不小于 0 的整数"); return false; }
        var cap = Number(modal.querySelector('[data-f="dailyCap"]').value);
        if (!isNonNegInt(cap)) { toast("每日上限必须是不小于 0 的整数"); return false; }
        var sort = Number(modal.querySelector('[data-f="sort"]').value);
        if (!(sort >= 1) || Math.floor(sort) !== sort) { toast("排序必须是从 1 开始的正整数"); return false; }
        tool.name = name;
        tool.sub = modal.querySelector('[data-f="sub"]').value.trim();
        tool.href = modal.querySelector('[data-f="href"]').value.trim();
        tool.lockReason = modal.querySelector('[data-f="lockReason"]').value.trim();
        tool.unit = modal.querySelector('[data-f="unit"]').value;
        if (tool.unit === "round") {
          tool.chargeAt = "send";
          tool.unitLabel = "每次提问";
          tool.chargeAtLabel = "每次发送问题，回答正常返回才扣";
        } else {
          if (tool.chargeAt !== "start" && tool.chargeAt !== "generate") tool.chargeAt = "start";
          tool.unitLabel = tool.chargeAt === "generate" ? "每次生成心画" : "每次开始学习";
          tool.chargeAtLabel = tool.chargeAt === "generate"
            ? "点「生成心画」后，生成成功才扣"
            : "点「开始学习」时";
        }
        tool.points = points;
        tool.dailyCap = cap;
        tool.sort = sort;
        tool.online = modal.querySelector('[data-ai-toggle="online"]').classList.contains("is-on");
        tool.unlocked = modal.querySelector('[data-ai-toggle="unlocked"]').classList.contains("is-on");
        if (!tool.unlocked && !tool.lockReason) tool.lockReason = "待解锁";
        persist();
        toast("已保存：" + tool.name);
        rerender();
      }
    });
  }

  /* ============================================================
     积分规则
     ============================================================ */
  function renderPoints() {
    var tools = sortedTools();
    var pg = AdminPager.paginate("aiPoints", tools);
    var rows = pg.rows.map(function (t) {
      return "<tr>"
        + '<td class="ai-left"><b>' + he(t.name) + "</b></td>"
        + "<td>" + he(t.unitLabel) + "</td>"
        + '<td class="ai-left ai-sub" style="white-space:normal;max-width:190px">' + he(t.chargeAtLabel || "—") + "</td>"
        + '<td><input class="ai-input ai-num-input" type="number" min="0" step="1" data-points-key="' + he(t.key) + '" value="' + t.points + '" /></td>'
        + '<td><input class="ai-input ai-num-input" type="number" min="0" step="1" data-cap-key="' + he(t.key) + '" value="' + t.dailyCap + '" /></td>'
        + '<td>' + sw(t.freeUsable, 'data-free-key="' + he(t.key) + '"') + "</td>"
        + '<td class="ai-left ai-sub" style="white-space:normal;max-width:240px">' + he(t.note || "") + "</td>"
        + "</tr>";
    }).join("");
    if (!pg.rows.length) rows = '<tr><td colspan="7" class="hint" style="padding:32px 0">暂无工具</td></tr>';
    return '' +
      '<div class="pad"><div class="ai-page">' +
        '<div class="card" style="margin-bottom:16px">' +
          '<div class="page-head"><div><h1>全局免费额度</h1>' +
            '<p class="hint" style="margin:4px 0 0">先定额度，再定每个工具怎么扣。</p></div></div>' +
          '<div class="ai-alert">v1.0.0 全专区共用 1 次/月，不按工具拆；免费额度不进入积分流水，也不参与返还计算。</div>' +
          formRow("每月免费次数", '<input class="ai-input ai-num-input" type="number" min="0" step="1" id="free-monthly" value="' + D.freeQuota.monthly + '" />',
            "所有已开放工具一起用，自然月 1 日 0 点重置。") +
          formRow("额度范围", '<select class="ai-select" id="free-scope"><option>全专区共用</option></select>',
            "本期只提供共用一种；按工具单独配额不在 v1.0.0。") +
          formRow("重置规则", '<input class="ai-input" id="free-reset" value="' + he(D.freeQuota.reset) + '" />') +
        "</div>" +
        '<div class="card" style="margin-bottom:16px">' +
          '<div class="page-head"><div><h1>工具级计费</h1>' +
            '<p class="hint" style="margin:4px 0 0">免费额度用完后，按这里的单位和单价扣积分；扣费时机由工具类型固定。</p></div></div>' +
          '<div class="ai-alert ai-alert--muted">情绪词点「开始学习」即结算；心画点「生成心画」且生成成功才扣；对话类发送问题后，回答正常返回才扣，异常不扣。</div>' +
          '<div class="table-wrap" style="margin-top:12px"><table class="grid ai-table"><thead><tr>' +
            '<th class="ai-left">工具</th><th>计费单位</th><th class="ai-left">扣费时机</th><th>单价（积分）</th>' +
            "<th>每日上限</th><th>可用免费额度</th><th class=\"ai-left\">计费说明</th>" +
          "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
          AdminPager.html(pg) +
          '<div style="display:flex;justify-content:flex-end;margin-top:14px">' +
            btn("保存积分规则", "primary", 'data-ai-act="save-points"') +
          "</div>" +
        "</div>" +
        '<div class="card">' +
          '<div class="page-head"><div><h1>积分不足处理</h1></div></div>' +
          formRow("不足时", '<select class="ai-select" id="insufficient"><option>打开补给包</option></select>',
            "不进入本轮回答，先让用户补积分。本期只有这一种兜底。") +
          '<div class="ai-alert ai-alert--muted" style="margin-top:12px">达到每日上限后提示「今天的积分上限已到」，不再扣费；上限 0 表示不限。</div>' +
        "</div></div></div>";
  }

  /* ============================================================
     补给包
     ============================================================ */
  function renderPack() {
    var plans = D.pack.plans.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    var pg = AdminPager.paginate("aiPack", plans);
    var rows = pg.rows.map(function (p) {
      var idx = D.pack.plans.indexOf(p);
      return "<tr>"
        + '<td><input class="ai-input ai-num-input" type="number" min="1" step="1" data-plan="' + idx + '" data-f="points" value="' + p.points + '" /></td>'
        + '<td><input class="ai-input ai-price-input" type="text" data-plan="' + idx + '" data-f="price" value="' + he(p.price) + '" /></td>'
        + '<td><input class="ai-input" type="text" data-plan="' + idx + '" data-f="badge" value="' + he(p.badge || "") + '" /></td>'
        + '<td>' + sw(p.online, 'data-plan-toggle="' + idx + '"') + "</td>"
        + '<td><input class="ai-input ai-num-input" type="number" min="1" step="1" data-plan="' + idx + '" data-f="sort" value="' + p.sort + '" /></td>'
        + "</tr>";
    }).join("");
    if (!pg.rows.length) rows = '<tr><td colspan="5" class="hint" style="padding:32px 0">还没有档位，点「新增档位」添加</td></tr>';
    return '' +
      '<div class="pad"><div class="ai-page">' +
        '<div class="card" style="margin-bottom:16px">' +
          '<div class="page-head"><div><h1>补给包设置</h1>' +
            '<p class="hint" style="margin:4px 0 0">只赠积分，支持反复购买，不打折。</p></div></div>' +
          '<div class="ai-alert">补给包不赠送会话次数，也不发权益。消耗档位的返还只返积分，不能抵扣购买金额。</div>' +
          formRow("名称", '<input class="ai-input" id="pack-name" value="' + he(D.pack.name) + '" />') +
          formRow("订单类型", '<input class="ai-input" value="' + he(D.pack.orderType) + '" readonly />',
            "订单在「我的 - 订单 - 全部订单」中按这个类型展示。") +
          formRow("未成年人可购买", sw(D.pack.minorCanPurchase, 'data-ai-toggle="minor"')) +
          formRow("是否打折", sw(D.pack.discount, 'data-ai-toggle="discount"')) +
        "</div>" +
        '<div class="card">' +
          '<div class="page-head"><div><h1>积分档位</h1>' +
            '<p class="hint" style="margin:4px 0 0">C 端按排序从左到右展示，可下架。</p></div>' +
            '<div>' + btn("新增档位", "", 'data-ai-act="add-plan"') + "</div></div>" +
          '<div class="table-wrap" style="margin-top:12px"><table class="grid ai-table"><thead><tr>' +
            '<th>积分数量</th><th>价格</th><th>角标</th><th>状态</th><th>排序</th>' +
          "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
          AdminPager.html(pg) +
          '<div style="display:flex;justify-content:flex-end;margin-top:14px">' +
            btn("保存补给包", "primary", 'data-ai-act="save-pack"') +
          "</div>" +
        "</div></div></div>";
  }

  /* ============================================================
     消耗返还
     ============================================================ */
  function renderReturn() {
    var tiers = D.returnTiers.slice();
    var pg = AdminPager.paginate("aiReturn", tiers);
    var rows = pg.rows.map(function (t) {
      var idx = D.returnTiers.indexOf(t);
      return "<tr>"
        + '<td><input class="ai-input ai-name-input" type="text" data-tier="' + idx + '" data-f="name" value="' + he(t.name) + '" /></td>'
        + '<td><input class="ai-input ai-num-input" type="number" min="0" step="1" data-tier="' + idx + '" data-f="minSpent" value="' + t.minSpent + '" /></td>'
        + '<td><input class="ai-input ai-num-input" type="number" min="0" max="100" step="1" data-tier="' + idx + '" data-f="percent" value="' + t.percent + '" /></td>'
        + '<td>' + sw(t.online, 'data-tier-toggle="' + idx + '"') + "</td>"
        + "</tr>";
    }).join("");
    if (!pg.rows.length) rows = '<tr><td colspan="4" class="hint" style="padding:32px 0">暂无返还档位</td></tr>';
    return '' +
      '<div class="pad"><div class="ai-page">' +
        '<div class="card" style="margin-bottom:16px">' +
          '<div class="page-head"><div><h1>返还档位</h1>' +
            '<p class="hint" style="margin:4px 0 0">按当日累计消耗升档，比例乘当日全部已消耗。</p></div></div>' +
          '<div class="ai-alert">返还积分 = 当日全部已消耗 × 当前档百分比，四舍五入。升档后整段重算并补发差额。</div>' +
          '<div class="table-wrap" style="margin-top:12px"><table class="grid ai-table"><thead><tr>' +
            '<th class="ai-left">档位名</th><th>门槛积分</th><th>返还比例（%）</th><th>状态</th>' +
          "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
          AdminPager.html(pg) +
          '<p class="hint" style="margin-top:10px">门槛必须升序且不重复，第一档门槛必须为 0；比例 0–100 的整数。</p>' +
        "</div>" +
        '<div class="card">' +
          '<div class="page-head"><div><h1>结算规则</h1></div></div>' +
          formRow("结算周期", '<select class="ai-select" id="settle-period"><option>自然日</option></select>') +
          formRow("结算时间", '<input class="ai-input" id="settle-time" value="' + he(D.settle.time) + '" />',
            "次日 0 点只结算前一天的消耗，结算后当日进度清零。") +
          formRow("发放方式", '<input class="ai-input" id="settle-queue" value="' + he(D.settle.queue) + '" />') +
          '<div style="display:flex;justify-content:flex-end;margin-top:12px">' +
            btn("保存返还规则", "primary", 'data-ai-act="save-return"') +
          "</div>" +
        "</div></div></div>";
  }

  /* ============================================================
     订单管理
     ============================================================ */
  var orderFilter = { id: "", status: "全部" };
  function renderOrders() {
    var list = D.orders.filter(function (o) {
      if (orderFilter.id && o.id.indexOf(orderFilter.id) < 0) return false;
      if (orderFilter.status !== "全部" && o.status !== orderFilter.status) return false;
      return true;
    }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var pg = AdminPager.paginate("aiOrders", list);
    var rows = pg.rows.map(function (o) {
      var cls = o.status === "已支付" ? "tag-green" : o.status === "待支付" ? "tag-orange" : "tag-red";
      return "<tr>"
        + '<td class="ai-mono">' + he(o.id) + "</td>"
        + "<td>" + he(o.user) + "</td>"
        + "<td>" + tag(o.type, "tag-blue") + "</td>"
        + '<td class="ai-num">' + o.points + "</td>"
        + '<td class="ai-num">' + he(o.price) + "</td>"
        + "<td>" + tag(o.status, cls) + "</td>"
        + '<td class="ai-sub">' + he(o.at) + "</td>"
        + '<td><div class="ops"><button type="button" class="link" data-ai-order="' + he(o.id) + '">查看</button></div></td>'
        + "</tr>";
    }).join("");
    if (!pg.rows.length) rows = '<tr><td colspan="8" class="hint" style="padding:32px 0">没有符合条件的订单</td></tr>';
    return '' +
      '<div class="pad"><div class="ai-page">' +
        '<div class="card">' +
          '<div class="page-head"><div><h1>订单管理 · AI补给包</h1>' +
            '<p class="hint" style="margin:4px 0 0">订单实际落在现有订单中心，本页只演示新增类型后的筛选和列表。</p></div></div>' +
          '<div class="ai-alert">开发要在「我的 - 订单 - 全部订单」这条链路上检索现有订单类型定义，新增 <code>AI补给包</code>；后台订单管理同步加类型，否则列表和筛选查不到。</div>' +
          '<div class="filters" style="margin-top:12px">' +
            '<div class="filter"><span>订单号</span><input id="f-order" placeholder="AI20261202…" value="' + he(orderFilter.id) + '" /></div>' +
            '<div class="filter"><span>类型</span><select id="f-type" disabled><option>AI补给包</option></select></div>' +
            '<div class="filter"><span>支付状态</span><select id="f-status">' +
              ["全部", "已支付", "待支付", "已退款"].map(function (s) {
                return "<option" + (orderFilter.status === s ? " selected" : "") + ">" + s + "</option>";
              }).join("") +
            "</select></div>" +
            '<div class="filter" style="width:auto"><span>&nbsp;</span><div class="filter-actions">' +
              btn("查询", "primary", 'data-ai-act="query-orders"') +
              btn("重置", "", 'data-ai-act="reset-orders"') +
            "</div></div>" +
          "</div>" +
          '<div class="table-wrap" style="margin-top:16px"><table class="grid ai-table"><thead><tr>' +
            "<th>订单号</th><th>用户</th><th>订单类型</th><th>积分</th><th>金额</th><th>支付状态</th><th>下单时间</th><th>操作</th>" +
          "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
          AdminPager.html(pg) +
        "</div></div></div>";
  }

  /* ============================================================
     情绪词数据源（只读）
     ============================================================ */
  function renderEmotionSource() {
    var e = D.emotion;
    var suitTags = e.suits.map(function (s) {
      return '<span class="ai-suit-tag" style="border-color:' + s.color + ";color:" + s.color + '">' + he(s.name) + " " + s.count + "</span>";
    }).join(" ");
    var kv = [
      ["本体编码", e.ontology], ["已发布版本", e.version], ["实体对象", e.objects + " 个"],
      ["对象关系", e.relations + " 条"], ["只读查询动作", e.actions + " 个"],
      ["身体信号", e.bodySignals + " 条"], ["智能体", e.agent], ["智能体状态", e.agentStatus],
      ["接口", e.api], ["Agent ID", e.agentId], ["最近检测", e.lastCheck]
    ].map(function (r) {
      return "<tr><th>" + he(r[0]) + '</th><td class="ai-left">' + he(r[1]) + "</td></tr>";
    }).join("");
    return '' +
      '<div class="pad"><div class="ai-page">' +
        '<div class="card" style="margin-bottom:16px">' +
          '<div class="page-head"><div><h1>情绪词数据源（只读）</h1>' +
            '<p class="hint" style="margin:4px 0 0">词和场面在元枢本体维护，后台不提供增删改。</p></div>' +
            '<div style="display:flex;gap:8px"><a class="btn" href="' + he(e.platform) + '" target="_blank" rel="noreferrer">打开本体平台</a>' +
              btn("重新检测", "", 'data-ai-act="recheck"') + "</div></div>" +
          '<div class="ai-alert ai-alert--warn">本页只读。情绪词的新增、编辑、删除、排序都在本体平台完成；在这里改不了词，也不应该改。</div>' +
          '<div class="ai-stat-grid">' +
            statCard("情绪词", e.words, suitTags) +
            statCard("情绪场景", e.scenes, "一词一场亲子场面") +
            statCard("场景选项", e.sceneOptions, "每场 4 个，1 个正确") +
            statCard("释义选项", e.glossOptions, "释义题备选") +
          "</div>" +
        "</div>" +
        '<div class="ai-split-2">' +
          '<div class="card"><div class="page-head"><div><h1>本体与智能体</h1></div></div>' +
            '<div class="table-wrap"><table class="grid ai-table ai-kv"><tbody>' + kv + "</tbody></table></div>" +
          "</div>" +
          '<div class="card"><div class="page-head"><div><h1>改词时的本体流程</h1></div></div>' +
            '<ol class="ai-ol">' +
              "<li>重建实例库：<code>emotion_word_graph_seed.py</code>。</li>" +
              "<li>注册本体并发布新版本：<code>register_emotion_word_ontology.py</code>。</li>" +
              "<li>更新智能体并跑一次测试，通过后发布。</li>" +
              "<li>回本页点「重新检测」，确认版本和规模。</li>" +
            "</ol>" +
            '<div class="ai-alert ai-alert--muted" style="margin-top:14px">原型通过同源代理读本体，agent key 只在服务端读取，不进前端。</div>' +
          "</div>" +
        "</div></div></div>";
  }

  /* ============================================================
     绑定
     ============================================================ */
  function bindTools(root) {
    root.onclick = function (e) {
      var node = e.target.closest("[data-ai-act], [data-ai-toggle-tool]");
      if (!node) return;
      var toggleField = node.getAttribute("data-ai-toggle-tool");
      if (toggleField) {
        var tool = toolByKey(node.getAttribute("data-key"));
        if (!tool) return;
        tool[toggleField] = !tool[toggleField];
        if (toggleField === "unlocked" && tool.unlocked === false && !tool.lockReason) tool.lockReason = "待解锁";
        persist();
        toast(tool.name + " · " + (toggleField === "online" ? "上架" : "解锁") + " 已" + (tool[toggleField] ? "打开" : "关闭"));
        rerender();
        return;
      }
      var act = node.getAttribute("data-ai-act");
      if (act === "search-tools") {
        toolQuery = (document.getElementById("ai-tool-q").value || "").trim();
        AdminPager.state.page.aiTools = 1;
        rerender();
        return;
      }
      if (act === "reset-tools") {
        toolQuery = "";
        AdminPager.state.page.aiTools = 1;
        rerender();
        return;
      }
      if (act === "refresh-tools") {
        D = loadData();
        toast("已刷新工具配置");
        rerender();
        return;
      }
      if (act === "edit-tool") {
        var t = toolByKey(node.getAttribute("data-key"));
        if (t) openToolEditor(t);
      }
    };
    AdminPager.bind(rerender);
  }

  function bindPoints(root) {
    AdminPager.bind(rerender);
    var save = root.querySelector('[data-ai-act="save-points"]');
    if (!save) return;
    save.onclick = function () {
      var monthly = Number(root.querySelector("#free-monthly").value);
      if (!isNonNegInt(monthly)) { toast("每月免费次数必须是不小于 0 的整数"); return; }
      var next = { points: {}, cap: {}, free: {} };
      for (var i = 0; i < D.tools.length; i++) {
        var t = D.tools[i];
        var pEl = root.querySelector('[data-points-key="' + t.key + '"]');
        var cEl = root.querySelector('[data-cap-key="' + t.key + '"]');
        var fEl = root.querySelector('[data-free-key="' + t.key + '"]');
        var pv = pEl ? Number(pEl.value) : t.points;
        var cv = cEl ? Number(cEl.value) : t.dailyCap;
        if (!isNonNegInt(pv)) { toast(t.name + " 的单价必须是不小于 0 的整数"); return; }
        if (!isNonNegInt(cv)) { toast(t.name + " 的每日上限必须是不小于 0 的整数"); return; }
        next.points[t.key] = pv;
        next.cap[t.key] = cv;
        next.free[t.key] = fEl ? fEl.classList.contains("is-on") : t.freeUsable;
      }
      D.freeQuota.monthly = monthly;
      D.freeQuota.reset = (root.querySelector("#free-reset").value || "").trim();
      D.tools.forEach(function (tool) {
        tool.points = next.points[tool.key];
        tool.dailyCap = next.cap[tool.key];
        tool.freeUsable = next.free[tool.key];
      });
      persist();
      toast("积分规则已保存");
      rerender();
    };
  }

  function bindPack(root) {
    bindPageSwitches(root);
    AdminPager.bind(rerender);
    root.querySelectorAll("[data-plan-toggle]").forEach(function (node) {
      node.onclick = function () {
        node.classList.toggle("is-on");
        node.setAttribute("aria-checked", node.classList.contains("is-on") ? "true" : "false");
      };
    });
    var add = root.querySelector('[data-ai-act="add-plan"]');
    if (add) {
      add.onclick = function () {
        openDialog({
          title: "新增补给包档位",
          body: '' +
            formRow("积分数量", '<input class="ai-input ai-num-input" type="number" min="1" step="1" data-f="points" value="30" />') +
            formRow("价格", '<input class="ai-input" data-f="price" value="¥49.9" />') +
            formRow("角标", '<input class="ai-input" data-f="badge" placeholder="可留空" />') +
            formRow("排序", '<input class="ai-input ai-num-input" type="number" min="1" step="1" data-f="sort" value="' + (D.pack.plans.length + 1) + '" />'),
          okText: "确定",
          onOk: function (modal) {
            var points = Number(modal.querySelector('[data-f="points"]').value);
            if (!(points >= 1) || Math.floor(points) !== points) { toast("积分数量必须是大于 0 的整数"); return false; }
            var sort = Number(modal.querySelector('[data-f="sort"]').value);
            if (!(sort >= 1) || Math.floor(sort) !== sort) { toast("排序必须是从 1 开始的正整数"); return false; }
            D.pack.plans.push({
              points: points,
              price: modal.querySelector('[data-f="price"]').value.trim() || "价格待定",
              badge: modal.querySelector('[data-f="badge"]').value.trim(),
              online: true,
              sort: sort
            });
            persist();
            toast("已新增档位");
            rerender();
          }
        });
      };
    }
    var save = root.querySelector('[data-ai-act="save-pack"]');
    if (save) {
      save.onclick = function () {
        var nextPlans = D.pack.plans.map(function (p) {
          return { points: p.points, price: p.price, badge: p.badge || "", online: p.online, sort: p.sort };
        });
        for (var i = 0; i < D.pack.plans.length; i++) {
          var pointsEl = root.querySelector('[data-plan="' + i + '"][data-f="points"]');
          var priceEl = root.querySelector('[data-plan="' + i + '"][data-f="price"]');
          var badgeEl = root.querySelector('[data-plan="' + i + '"][data-f="badge"]');
          var sortEl = root.querySelector('[data-plan="' + i + '"][data-f="sort"]');
          var toggleEl = root.querySelector('[data-plan-toggle="' + i + '"]');
          if (pointsEl) {
            var pv = Number(pointsEl.value);
            if (!(pv >= 1) || Math.floor(pv) !== pv) { toast("积分数量必须是大于 0 的整数"); return; }
            nextPlans[i].points = pv;
          }
          if (priceEl) {
            var price = priceEl.value.trim();
            if (!price) { toast("价格不能为空"); return; }
            nextPlans[i].price = price;
          }
          if (badgeEl) nextPlans[i].badge = badgeEl.value.trim();
          if (sortEl) {
            var sv = Number(sortEl.value);
            if (!(sv >= 1) || Math.floor(sv) !== sv) { toast("排序必须是从 1 开始的正整数"); return; }
            nextPlans[i].sort = sv;
          }
          if (toggleEl) nextPlans[i].online = toggleEl.classList.contains("is-on");
        }
        D.pack.name = (root.querySelector("#pack-name").value || "").trim() || "补给包";
        D.pack.minorCanPurchase = root.querySelector('[data-ai-toggle="minor"]').classList.contains("is-on");
        D.pack.discount = root.querySelector('[data-ai-toggle="discount"]').classList.contains("is-on");
        D.pack.plans = nextPlans;
        persist();
        toast("补给包已保存");
        rerender();
      };
    }
  }

  function bindReturn(root) {
    bindPageSwitches(root);
    AdminPager.bind(rerender);
    root.querySelectorAll("[data-tier-toggle]").forEach(function (node) {
      node.onclick = function () {
        node.classList.toggle("is-on");
        node.setAttribute("aria-checked", node.classList.contains("is-on") ? "true" : "false");
      };
    });
    var save = root.querySelector('[data-ai-act="save-return"]');
    if (!save) return;
    save.onclick = function () {
      var nextTiers = D.returnTiers.map(function (t) { return clone(t); });
      for (var i = 0; i < D.returnTiers.length; i++) {
        var nameEl = root.querySelector('[data-tier="' + i + '"][data-f="name"]');
        var minEl = root.querySelector('[data-tier="' + i + '"][data-f="minSpent"]');
        var pctEl = root.querySelector('[data-tier="' + i + '"][data-f="percent"]');
        var toggleEl = root.querySelector('[data-tier-toggle="' + i + '"]');
        var nm = nameEl ? nameEl.value.trim() : nextTiers[i].name;
        if (!nm) { toast("档位名不能为空"); return; }
        nextTiers[i].name = nm;
        if (minEl) {
          var mv = Number(minEl.value);
          if (!isNonNegInt(mv)) { toast("门槛积分必须是不小于 0 的整数"); return; }
          nextTiers[i].minSpent = mv;
        }
        if (pctEl) {
          var pv = Number(pctEl.value);
          if (!isNonNegInt(pv) || pv > 100) { toast("返还比例必须是 0–100 的整数"); return; }
          nextTiers[i].percent = pv;
        }
        if (toggleEl) nextTiers[i].online = toggleEl.classList.contains("is-on");
      }
      if (nextTiers.length && nextTiers[0].minSpent !== 0) { toast("第一档门槛必须为 0"); return; }
      for (var k = 1; k < nextTiers.length; k++) {
        if (!(nextTiers[k].minSpent > nextTiers[k - 1].minSpent)) { toast("门槛积分必须升序且不重复"); return; }
      }
      D.returnTiers = nextTiers;
      D.settle.time = (root.querySelector("#settle-time").value || "").trim();
      D.settle.queue = (root.querySelector("#settle-queue").value || "").trim();
      persist();
      toast("返还规则已保存");
      rerender();
    };
  }

  function bindOrders(root) {
    AdminPager.bind(rerender);
    root.onclick = function (e) {
      var actNode = e.target.closest("[data-ai-act]");
      if (actNode) {
        var act = actNode.getAttribute("data-ai-act");
        if (act === "query-orders") {
          orderFilter.id = (root.querySelector("#f-order").value || "").trim();
          orderFilter.status = root.querySelector("#f-status").value;
          AdminPager.state.page.aiOrders = 1;
          rerender();
          return;
        }
        if (act === "reset-orders") {
          orderFilter = { id: "", status: "全部" };
          AdminPager.state.page.aiOrders = 1;
          rerender();
          return;
        }
      }
      var orderNode = e.target.closest("[data-ai-order]");
      if (!orderNode) return;
      var id = orderNode.getAttribute("data-ai-order");
      var order = D.orders.filter(function (o) { return o.id === id; })[0];
      if (!order) return;
      var rows = [
        ["订单号", order.id], ["用户", order.user], ["订单类型", order.type], ["积分数量", order.points],
        ["金额", order.price], ["支付状态", order.status], ["下单时间", order.at]
      ].map(function (r) {
        return '<tr><th class="ai-left" style="width:120px">' + he(r[0]) + '</th><td class="ai-left">' + he(r[1]) + "</td></tr>";
      }).join("");
      openDialog({
        title: "订单详情",
        body: '<div class="table-wrap"><table class="grid ai-table ai-kv"><tbody>' + rows + "</tbody></table></div>" +
          '<p class="hint" style="margin:10px 0 0">补给包到账同时写积分流水，流水和订单号关联，方便对账。</p>',
        okText: "关闭",
        hideCancel: true,
        onOk: function () { return true; }
      });
    };
  }

  function bindEmotionSource(root) {
    var re = root.querySelector('[data-ai-act="recheck"]');
    if (!re) return;
    re.onclick = function () {
      D.emotion.lastCheck = nowText();
      persist();
      toast("连接正常：emotion_word " + D.emotion.version + " · " + D.emotion.words + " 词 · " + D.emotion.agentStatus);
      rerender();
    };
  }

  var AI_ADMIN_PAGES = {
    "ai-tools": { title: "工具管理", render: renderTools, bind: bindTools },
    "ai-points": { title: "积分规则", render: renderPoints, bind: bindPoints },
    "ai-pack": { title: "补给包", render: renderPack, bind: bindPack },
    "ai-return": { title: "消耗返还", render: renderReturn, bind: bindReturn },
    "ai-orders": { title: "订单管理", render: renderOrders, bind: bindOrders },
    "ai-emotion-source": { title: "情绪词数据源", render: renderEmotionSource, bind: bindEmotionSource }
  };

  global.AI_ADMIN_PAGES = AI_ADMIN_PAGES;
  global.AI_ADMIN_DATA = function () { return D; };
  global.AI_ADMIN_RESET = function () { D = clone(DEFAULTS); persist(); rerender(); };
})(window);
