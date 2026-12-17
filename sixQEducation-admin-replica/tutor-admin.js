/* 导学师后台复刻：评题库、评节点配置、学习记录（学员 / 解锁流水 / 节点流水 / 奖励记录）
   由 index.html 在 canvas.js 之前加载。依赖 canvas.js 的 esc / render。 */
(function (global) {
  "use strict";

  function he(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(d) {
    if (!(d instanceof Date) || isNaN(d.getTime())) return "—";
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }
  function parseDate(s) {
    if (!s) return null;
    var d = new Date(String(s).replace(" ", "T") + (String(s).length <= 16 ? ":00" : ""));
    return isNaN(d.getTime()) ? null : d;
  }
  function addMin(d, m) { return new Date(d.getTime() + m * 60000); }
  function minutesBetween(a, b) { return Math.max(0, Math.round((b.getTime() - a.getTime()) / 60000)); }

  /* ============================================================
     评题库
     ============================================================ */
  var PING_BANK_KEY = "tutor-admin-ping-bank-v1";
  var PING_BANK_SEED = [
    { id: "PING-Q001", code: "PING-Q001", stem: "情绪来的时候，先做什么更有助于好好沟通？", options: ["马上把道理讲明白", "先接住自己的情绪，再表达", "把情绪憋回去不说", "换一个话题绕过去"], answer: 1, status: "启用", sort: 1 },
    { id: "PING-Q002", code: "PING-Q002", stem: "孩子说「同学不跟我玩」，很委屈。这时更适合先做什么？", options: ["马上教他怎么去解决", "说这没什么大不了", "积极聆听，先同理他的感受", "提醒他别太敏感"], answer: 2, status: "启用", sort: 2 },
    { id: "PING-Q003", code: "PING-Q003", stem: "表达对孩子的期待时，「我状况」更强调什么？", options: ["用「你应该」开头", "描述事实和自己的感受", "把以前的事一起翻出来", "先让孩子认错"], answer: 1, status: "启用", sort: 3 },
    { id: "PING-Q004", code: "PING-Q004", stem: "夫妻教育方式不一致时，第一步更建议怎么做？", options: ["当着孩子面先争出对错", "私下对齐共同的目标", "各管各的互不干涉", "让孩子自己选边站"], answer: 1, status: "启用", sort: 4 },
    { id: "PING-Q005", code: "PING-Q005", stem: "关于孩子的学习，下面哪一句更贴近本课的方法？", options: ["一次学会就永远不会忘", "情绪稳定时更容易学进去", "压力越大效果越好", "孩子应该一直保持专注"], answer: 1, status: "启用", sort: 5 }
  ];
  var PING_BANK = loadPingBank();
  var pingState = {
    keyword: "",
    status: "",
    notice: null,
    drawer: null,
    seq: nextPingSeq()
  };

  function loadPingBank() {
    try {
      var raw = JSON.parse(localStorage.getItem(PING_BANK_KEY) || "null");
      if (Array.isArray(raw) && raw.length) return raw;
    } catch (e) { /* ignore */ }
    return JSON.parse(JSON.stringify(PING_BANK_SEED));
  }
  function savePingBank() {
    try { localStorage.setItem(PING_BANK_KEY, JSON.stringify(PING_BANK)); } catch (e) { /* ignore */ }
  }
  function nextPingSeq() {
    var max = 0;
    PING_BANK.forEach(function (q) {
      var m = /PING-Q(\d+)/.exec(q.id || "");
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return max + 1;
  }
  function pingBankById(id) {
    return PING_BANK.filter(function (q) { return q.id === id; })[0] || null;
  }
  function activePingBank() {
    return PING_BANK.filter(function (q) { return q.status === "启用"; })
      .sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
  }

  /* 内容配置里「评」节点的抽屉表单 */
  function pingPickerHtml(n, lock) {
    var ids = n.pingQuestionIds || [];
    var active = activePingBank();
    var html = '<label>本节点题目（评题库）</label>';
    html += '<p class="hint">从评题库勾选本节点要做的题目，勾选顺序就是学员作答顺序。学员端一题一屏，点选项立即判定对错；答错扣 1 颗星，扣光立即结束。</p>';
    if (!active.length) {
      html += '<p class="warn">评题库里还没有启用的题目，请先到「评题库」新增。</p>';
    } else {
      html += '<div class="ping-pick-list">';
      active.forEach(function (q) {
        var at = ids.indexOf(q.id);
        html += '<label class="ping-pick-item' + (at >= 0 ? " on" : "") + '">'
          + '<input type="checkbox" data-ping-q="' + he(q.id) + '"' + (at >= 0 ? " checked" : "") + lock + '>'
          + '<span class="ping-pick-no">' + (at >= 0 ? (at + 1) : "·") + "</span>"
          + '<span class="ping-pick-main"><b>' + he(q.code || q.id) + "</b>" + he(q.stem)
          + '<small>' + q.options.length + " 个选项 · 正确答案：" + he(q.options[q.answer] || "—") + "</small></span></label>";
      });
      html += "</div>";
    }
    html += '<label for="f-ping-reward">满血奖励积分</label>';
    html += '<input id="f-ping-reward" type="number" min="1" max="999" step="1" value="' + he(n.pingReward == null ? 10 : n.pingReward) + '"' + lock + ">";
    html += '<p class="hint">范围 1–999，默认 10。只有 3 颗星满血通关才能打开宝箱领取；每个学员每个节点只发放一次，重做或换「可否反复学习」都不会重复发。宝箱打开后未领取时，再来仍可把积分收进账户。</p>';
    return html;
  }

  /* ============================================================
     评题库页面
     ============================================================ */
  function renderPingBankPage() {
    var rows = PING_BANK.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    if (pingState.keyword) {
      rows = rows.filter(function (q) {
        return (q.stem + " " + q.code + " " + q.id).indexOf(pingState.keyword) >= 0;
      });
    }
    if (pingState.status) rows = rows.filter(function (q) { return q.status === pingState.status; });
    var html = '<div class="pad"><div class="card">';
    html += '<div class="page-head"><div><h1>评题库</h1><p class="hint" style="margin:4px 0 0">统一维护「评」节点的单选题库。学员端一题一屏，点选项立即判定对错；每题 2–6 个选项、1 个正确答案，答错扣 1 颗星。</p></div>'
      + '<button class="btn primary" id="pb-add" type="button">+ 新增题目</button></div>';
    if (pingState.notice) html += '<p class="' + (pingState.notice.type === "ok" ? "ok" : "warn") + '">' + he(pingState.notice.msg) + "</p>";
    html += '<div class="filters">'
      + '<div class="filter"><span>题干关键词</span><input id="pb-key" placeholder="输入题干或题号" value="' + he(pingState.keyword) + '"></div>'
      + '<div class="filter"><span>状态</span><select id="pb-status"><option value="">全部</option><option' + (pingState.status === "启用" ? " selected" : "") + '>启用</option><option' + (pingState.status === "停用" ? " selected" : "") + '>停用</option></select></div>'
      + '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="pb-search" type="button">查询</button><button class="btn" id="pb-reset" type="button">重置</button></div></div>'
      + "</div>";
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr>'
      + "<th>题号</th><th style=\"text-align:left\">题干</th><th>选项数</th><th style=\"text-align:left\">正确答案</th><th>状态</th><th>排序</th><th>操作</th>"
      + "</tr></thead><tbody>";
    if (!rows.length) {
      html += '<tr><td colspan="7" class="hint" style="text-align:center;padding:32px 0">没有符合条件的题目</td></tr>';
    } else {
      rows.forEach(function (q) {
        html += "<tr>"
          + "<td>" + he(q.code || q.id) + "</td>"
          + '<td style="text-align:left;white-space:normal;max-width:420px">' + he(q.stem) + "</td>"
          + "<td>" + q.options.length + "</td>"
          + '<td style="text-align:left;white-space:normal">' + he(q.options[q.answer] || "—") + "</td>"
          + "<td>" + (q.status === "启用" ? '<span class="tag tag-ok">启用</span>' : '<span class="tag tag-off">停用</span>') + "</td>"
          + "<td>" + (q.sort == null ? 0 : q.sort) + "</td>"
          + '<td><div class="ops"><button class="link" data-pb-edit="' + he(q.id) + '" type="button">编辑</button>'
          + '<button class="link" data-pb-toggle="' + he(q.id) + '" type="button">' + (q.status === "启用" ? "停用" : "启用") + "</button>"
          + '<button class="link danger" data-pb-del="' + he(q.id) + '" type="button">删除</button></div></td>'
          + "</tr>";
      });
    }
    html += "</tbody></table></div></div></div>";
    html += pingDrawerHtml();
    document.getElementById("content").innerHTML = html;
    bindPingBankPage();
  }

  function syncPingDrawer() {
    var d = pingState.drawer;
    if (!d) return;
    var stem = document.getElementById("pb-d-stem");
    if (stem) d.stem = stem.value;
    d.options = [];
    document.querySelectorAll("[data-pb-opt]").forEach(function (input) {
      d.options.push(input.value);
    });
    var checked = document.querySelector('input[name="pb-correct"]:checked');
    if (checked) d.answer = parseInt(checked.value, 10);
    var status = document.getElementById("pb-d-status");
    if (status) d.status = status.value;
    var sort = document.getElementById("pb-d-sort");
    if (sort) d.sort = sort.value;
  }

  function pingDrawerHtml() {
    var d = pingState.drawer;
    if (!d) return "";
    var html = '<div class="mask" id="pb-dmask"></div><aside class="drawer"><div class="ph"><div class="ph-title"><span>'
      + (d.mode === "add" ? "新增题目" : "编辑题目") + '</span></div><button class="btn iconbtn" id="pb-dx" type="button">×</button></div><div class="pb">';
    if (d.error) html += '<p class="warn">' + he(d.error) + "</p>";
    html += '<label>题号</label><input id="pb-d-code" value="' + he(d.code) + '" disabled>';
    html += '<label>题干</label><textarea id="pb-d-stem" placeholder="学员看到的问题">' + he(d.stem) + "</textarea>";
    html += '<label>选项（2–6 个，点左侧圆点设正确答案）</label>';
    d.options.forEach(function (text, i) {
      html += '<div class="pb-opt-row"><input type="radio" name="pb-correct" value="' + i + '"' + (d.answer === i ? " checked" : "") + '>'
        + '<span class="pb-opt-key">' + String.fromCharCode(65 + i) + "</span>"
        + '<input data-pb-opt="' + i + '" value="' + he(text) + '" placeholder="选项 ' + String.fromCharCode(65 + i) + '">'
        + '<button class="link danger" type="button" data-pb-opt-del="' + i + '"' + (d.options.length <= 2 ? " disabled" : "") + ">删除</button></div>";
    });
    html += '<button class="btn" type="button" id="pb-opt-add"' + (d.options.length >= 6 ? " disabled" : "") + ">+ 添加选项</button>";
    html += '<p class="hint">最少 2 个、最多 6 个选项，只能有 1 个正确答案。学员点选项后立即判定对错，不设解析。</p>';
    html += '<label>状态</label><select id="pb-d-status"><option' + (d.status === "启用" ? " selected" : "") + '>启用</option><option' + (d.status === "停用" ? " selected" : "") + ">停用</option></select>";
    html += '<label>排序</label><input id="pb-d-sort" type="number" min="0" step="1" value="' + he(d.sort) + '">';
    html += '<p class="hint">停用的题目不会出现在评节点的可选列表里；已在节点勾选的停用题不会下发给学员。</p>';
    html += '</div><div class="drawer-foot"><button class="btn" id="pb-cancel" type="button">取消</button><button class="btn primary" id="pb-save" type="button">保存</button></div></aside>';
    return html;
  }

  function bindPingBankPage() {
    function hook(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
    hook("pb-add", function () {
      var seq = pingState.seq;
      pingState.drawer = {
        mode: "add", id: "PING-Q" + pad3(seq), code: "PING-Q" + pad3(seq),
        stem: "", options: ["", "", "", ""], answer: 0, status: "启用",
        sort: String((PING_BANK.reduce(function (m, q) { return Math.max(m, q.sort || 0); }, 0) || 0) + 1), error: ""
      };
      renderPingBankPage();
    });
    hook("pb-search", function () {
      pingState.keyword = (document.getElementById("pb-key").value || "").trim();
      pingState.status = document.getElementById("pb-status").value;
      pingState.notice = null;
      renderPingBankPage();
    });
    hook("pb-reset", function () {
      pingState.keyword = "";
      pingState.status = "";
      pingState.notice = null;
      renderPingBankPage();
    });
    document.querySelectorAll("[data-pb-edit]").forEach(function (btn) {
      btn.onclick = function () {
        var q = pingBankById(btn.dataset.pbEdit);
        if (!q) return;
        pingState.drawer = {
          mode: "edit", id: q.id, code: q.code || q.id, stem: q.stem,
          options: q.options.slice(), answer: q.answer, status: q.status,
          sort: String(q.sort == null ? 0 : q.sort), error: ""
        };
        renderPingBankPage();
      };
    });
    document.querySelectorAll("[data-pb-toggle]").forEach(function (btn) {
      btn.onclick = function () {
        var q = pingBankById(btn.dataset.pbToggle);
        if (!q) return;
        q.status = q.status === "启用" ? "停用" : "启用";
        savePingBank();
        pingState.notice = { type: "ok", msg: "题目 " + (q.code || q.id) + " 已" + q.status };
        renderPingBankPage();
      };
    });
    document.querySelectorAll("[data-pb-del]").forEach(function (btn) {
      btn.onclick = function () {
        var q = pingBankById(btn.dataset.pbDel);
        if (!q) return;
        if (!confirm("删除题目「" + (q.code || q.id) + "」？已勾选它的评节点不会自动移除引用，发布时会提示重新选题。")) return;
        PING_BANK = PING_BANK.filter(function (x) { return x.id !== q.id; });
        savePingBank();
        pingState.notice = { type: "ok", msg: "已删除 " + (q.code || q.id) };
        renderPingBankPage();
      };
    });

    /* drawer */
    function closeDrawer() { pingState.drawer = null; renderPingBankPage(); }
    hook("pb-dx", closeDrawer);
    hook("pb-dmask", closeDrawer);
    hook("pb-cancel", closeDrawer);
    var d = pingState.drawer;
    if (!d) return;
    hook("pb-opt-add", function () {
      syncPingDrawer();
      if (d.options.length < 6) d.options.push("");
      d.error = "";
      renderPingBankPage();
    });
    document.querySelectorAll("[data-pb-opt-del]").forEach(function (btn) {
      btn.onclick = function () {
        syncPingDrawer();
        var idx = parseInt(btn.dataset.pbOptDel, 10);
        if (d.options.length <= 2) return;
        d.options.splice(idx, 1);
        if (d.answer >= d.options.length) d.answer = 0;
        else if (d.answer > idx) d.answer -= 1;
        d.error = "";
        renderPingBankPage();
      };
    });
    document.querySelectorAll('input[name="pb-correct"]').forEach(function (radio) {
      radio.onchange = function () { d.answer = parseInt(radio.value, 10); };
    });
    hook("pb-save", function () {
      syncPingDrawer();
      d.stem = (d.stem || "").trim();
      d.options = d.options.map(function (o) { return String(o || "").trim(); });
      var sortNum = Number(d.sort);
      if (!d.stem) d.error = "请填写题干";
      else if (d.options.length < 2 || d.options.length > 6) d.error = "选项需要 2–6 个";
      else if (d.options.some(function (o) { return !o; })) d.error = "选项内容不能为空";
      else if (d.options.some(function (o, i) { return d.options.indexOf(o) !== i; })) d.error = "选项内容不能重复";
      else if (!(d.answer >= 0 && d.answer < d.options.length)) d.error = "请选择一个正确答案";
      else if (!(sortNum >= 0) || Math.floor(sortNum) !== sortNum) d.error = "排序需要是 0 以上的整数";
      if (d.error) { renderPingBankPage(); return; }
      var item = {
        id: d.id, code: d.code, stem: d.stem, options: d.options.slice(),
        answer: d.answer, status: d.status, sort: sortNum
      };
      if (d.mode === "add") {
        if (pingBankById(d.id)) d.id = "PING-Q" + pad3(++pingState.seq) + "B";
        item.id = d.id; item.code = d.code || d.id;
        PING_BANK.push(item);
        pingState.seq = Math.max(pingState.seq, nextPingSeq());
        pingState.notice = { type: "ok", msg: "已新增题目 " + item.code };
      } else {
        PING_BANK = PING_BANK.map(function (x) { return x.id === item.id ? item : x; });
        pingState.notice = { type: "ok", msg: "已保存题目 " + item.code };
      }
      savePingBank();
      pingState.drawer = null;
      renderPingBankPage();
    });
  }
  function pad3(n) { n = parseInt(n, 10) || 0; return (n < 10 ? "00" : n < 100 ? "0" : "") + n; }

  /* ============================================================
     学习记录：演示数据
     ============================================================ */
  var LR_BOOK = [
    { name: "序章", loops: [["1-1", "6Q 是什么"], ["1-2", "6Q 的六层修炼"], ["1-3", "我能怎么开始"]] },
    { name: "分享会", loops: [["2-1", "养娃不焦虑：5 堂课搞定学习与沟通"], ["2-2", "《青春期家长必修 50 讲》（初级）"]] },
    { name: "一阶《高EQ智慧父母》", loops: [["3-1", "高情商亲子沟通法"], ["3-2", "不吼不叫养出好孩子"], ["3-3", "情绪聆听训练营"]] },
    { name: "二阶《高EQ智慧父母》", loops: [["4-1", "二阶课程亮点"], ["4-2", "天生气质"]] },
    { name: "亲密关系工作坊", loops: [["5-1", "爱语说明书"], ["5-2", "夫妻关系相处之道"]] },
    { name: "亲密关系分享会", loops: [["6-1", "亲密关系分享会开场"]] }
  ];
  var LR_LOOP_NODES = [
    { ki: 0, type: "学", kind: "xue", label: "直播" },
    { ki: 1, type: "练", kind: "lian", label: "四方格" },
    { ki: 2, type: "学", kind: "xue", label: "短视频" },
    { ki: 3, type: "评", kind: "ping", label: "循环测评" }
  ];
  var LR_REWARD_POOL = [10, 12, 8, 15];
  function lrRewardAmount(ci, li) { return LR_REWARD_POOL[(ci + li) % LR_REWARD_POOL.length]; }

  /* ABC 对练记录（演示数据；学员端原型写 localStorage tutor-abc / tutor-abc-records，正式版上报入库） */
  var LR_ABC_RECORDS = {
    "ST-1001": [
      { at: "2026-12-12 20:05", loopCode: "0-2", groupName: "聆听四步", caseCode: "ABC-01", caseLine: "女儿（7岁半）：我就是不想活在这个世上了，学习太痛苦了。", passed: false, hearts: 0, attempt: 1, rounds: [{ role: "A", ok: false }, { role: "B", ok: true }, { role: "C", ok: false }] },
      { at: "2026-12-12 20:15", loopCode: "0-2", groupName: "聆听四步", caseCode: "ABC-01", caseLine: "女儿（7岁半）：我就是不想活在这个世上了，学习太痛苦了。", passed: true, hearts: 3, attempt: 2, rounds: [{ role: "A", ok: true }, { role: "B", ok: true }, { role: "C", ok: true }] },
      { at: "2026-12-13 19:40", loopCode: "1-0", groupName: "一致性表达", caseCode: "ABC-12", caseLine: "学员：我跟老公说学 3900，跟他说成 390。", passed: true, hearts: 2, attempt: 1, rounds: [{ role: "A", ok: true }, { role: "B", ok: false }, { role: "C", ok: true }] }
    ],
    "ST-1002": [
      { at: "2026-12-14 21:10", loopCode: "2-0", groupName: "辅导对练", caseCode: "ABC-11", caseLine: "妹妹 / 姐姐：妈妈，姐姐推我了，我的腿好痛。", passed: true, hearts: 3, attempt: 1, rounds: [{ role: "A", ok: true }, { role: "B", ok: true }, { role: "C", ok: true }] }
    ],
    "ST-1004": [
      { at: "2026-12-12 10:35", loopCode: "4-0", groupName: "吵架暂停", caseCode: "ABC-09", caseLine: "孩子（凌晨 2 点回家）：你烦不烦，你可以早点睡嘛？", passed: true, hearts: 1, attempt: 2, rounds: [{ role: "A", ok: true }, { role: "B", ok: false }, { role: "C", ok: false }] }
    ]
  };

  var LR_STUDENT_SPECS = [
    {
      id: "ST-1001", name: "林小满", phone: "138****2381", startAt: "2026-12-08 19:10",
      pre: { status: "已完成", completedAt: "2026-12-08 19:08", durationSec: 186, goal: "想让孩子写作业时不再跟我吵，我也能好好说话", focus: "和孩子的沟通", invest: "1–3千", time: "8–12 周" },
      unlocks: [
        { ci: 0, at: "2026-12-08 19:00", source: "初始资格", product: "—", ref: "—" },
        { ci: 1, at: "2026-12-10 20:05", source: "课程核销", product: "6Q 分享会", ref: "分享会 2026-12 期 · 订单 SO2026120901" }
      ],
      doneLoops: ["0-0", "0-1", "0-2", "1-0"],
      pingMap: {
        "0-0": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "0-1": { stars: 2, correct: 4, total: 5, attempts: 1, reward: null },
        "0-2": { stars: 3, correct: 5, total: 5, attempts: 2, reward: "pending" },
        "1-0": { stars: 3, correct: 3, total: 3, attempts: 1, reward: "claimed" }
      },
      current: { ci: 1, li: 1, doneNodes: 2, startedKi: 2 }
    },
    {
      id: "ST-1002", name: "陈一诺", phone: "139****5520", startAt: "2026-12-09 12:00",
      pre: { status: "已完成", completedAt: "2026-12-09 11:57", durationSec: 142, goal: "先把自己的情绪稳住，再和孩子好好沟通", focus: "自己的情绪管理", invest: "3–6千", time: "8–12 周" },
      unlocks: [
        { ci: 0, at: "2026-12-09 09:00", source: "初始资格", product: "—", ref: "—" },
        { ci: 1, at: "2026-12-11 10:30", source: "课程核销", product: "6Q 分享会", ref: "分享会 2026-12 期 · 订单 SO2026121004" },
        { ci: 2, at: "2026-12-14 11:20", source: "课程核销", product: "高EQ智慧父母一阶", ref: "一阶 2026-12 期 · 订单 SO2026121307" }
      ],
      doneLoops: ["0-0", "0-1", "0-2", "1-0", "1-1", "2-0"],
      pingMap: {
        "0-0": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "0-1": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "0-2": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "1-0": { stars: 2, correct: 3, total: 4, attempts: 1, reward: null },
        "1-1": { stars: 3, correct: 4, total: 4, attempts: 2, reward: "claimed" },
        "2-0": { stars: 3, correct: 4, total: 4, attempts: 2, reward: "claimed" }
      },
      current: { ci: 2, li: 1, doneNodes: 1, startedKi: 1 }
    },
    {
      id: "ST-1003", name: "周子航", phone: "137****8066", startAt: "2026-12-13 21:20",
      pre: { status: "已完成", completedAt: "2026-12-13 21:17", durationSec: 168, goal: "", focus: "夫妻在教育上的一致", invest: "暂时只想先了解", time: "<8 周" },
      unlocks: [
        { ci: 0, at: "2026-12-13 21:00", source: "初始资格", product: "—", ref: "—" },
        { ci: 1, at: "2026-12-15 09:40", source: "课程核销", product: "6Q 分享会", ref: "分享会 2026-12 期 · 订单 SO2026121402" }
      ],
      doneLoops: ["0-0"],
      pingMap: {
        "0-0": { stars: 2, correct: 3, total: 5, attempts: 2, reward: null }
      },
      current: { ci: 0, li: 1, doneNodes: 0, startedKi: 0 }
    },
    {
      id: "ST-1004", name: "苏雨桐", phone: "136****4412", startAt: "2026-12-05 18:30",
      pre: { status: "已完成", completedAt: "2026-12-05 18:27", durationSec: 205, goal: "把学过的真正用起来，让家里轻松一点", focus: "把学过的真正用起来", invest: "6千以上", time: ">12 周" },
      unlocks: [
        { ci: 0, at: "2026-12-05 18:00", source: "初始资格", product: "—", ref: "—" },
        { ci: 1, at: "2026-12-07 09:15", source: "课程核销", product: "6Q 分享会", ref: "分享会 2026-12 期 · 订单 SO2026120508" },
        { ci: 2, at: "2026-12-08 10:20", source: "课程核销", product: "高EQ智慧父母一阶", ref: "一阶 2026-12 期 · 订单 SO2026120601" },
        { ci: 3, at: "2026-12-11 11:05", source: "课程核销", product: "高EQ智慧父母二阶", ref: "二阶 2026-12 期 · 订单 SO2026121002" },
        { ci: 4, at: "2026-12-12 10:10", source: "课程核销", product: "亲密关系工作坊", ref: "工作坊 2026-12 期 · 订单 SO2026121106" },
        { ci: 5, at: "2026-12-12 15:30", source: "后台手动", product: "亲密关系分享会", ref: "后台人工开通 · 操作人：运营-小周" }
      ],
      doneLoops: ["0-0", "0-1", "0-2", "1-0", "1-1", "2-0", "2-1", "2-2", "3-0", "3-1", "4-0"],
      pingMap: {
        "0-0": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "0-1": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "0-2": { stars: 2, correct: 4, total: 5, attempts: 1, reward: null },
        "1-0": { stars: 3, correct: 4, total: 4, attempts: 1, reward: "claimed" },
        "1-1": { stars: 3, correct: 4, total: 4, attempts: 1, reward: "claimed" },
        "2-0": { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" },
        "2-1": { stars: 3, correct: 5, total: 5, attempts: 2, reward: "claimed" },
        "2-2": { stars: 2, correct: 4, total: 5, attempts: 1, reward: null },
        "3-0": { stars: 3, correct: 4, total: 4, attempts: 1, reward: "claimed" },
        "3-1": { stars: 3, correct: 4, total: 4, attempts: 1, reward: "pending" },
        "4-0": { stars: 3, correct: 3, total: 3, attempts: 1, reward: "claimed" }
      },
      current: { ci: 4, li: 1, doneNodes: 1, startedKi: 1 },
      longNode: { ci: 2, li: 0, ki: 2, minutes: 72 }
    }
  ];

  var LR = buildLrData();

  function buildLrData() {
    var students = [];
    var allRecords = [];
    var unlockRows = [];
    var preRows = [];
    LR_STUDENT_SPECS.forEach(function (spec) {
      var student = {
        id: spec.id, name: spec.name, phone: spec.phone,
        unlockMap: {}, unlocks: [], records: [],
        abcRecords: (LR_ABC_RECORDS[spec.id] || []).slice(),
        pre: spec.pre || { status: "未开始", completedAt: "—", durationSec: null, goal: "", focus: "", invest: "", time: "" },
        summary: {}
      };
      if (student.pre && student.pre.status === "已完成") {
        var preRow = {
          studentId: spec.id, studentName: spec.name, studentPhone: spec.phone,
          status: student.pre.status, completedAt: student.pre.completedAt,
          durationSec: student.pre.durationSec,
          goal: student.pre.goal, focus: student.pre.focus,
          invest: student.pre.invest, time: student.pre.time
        };
        preRows.push(preRow);
      }
      spec.unlocks.slice().sort(function (a, b) { return a.ci - b.ci; }).forEach(function (u) {
        student.unlockMap[u.ci] = { ci: u.ci, at: u.at, source: u.source, product: u.product, ref: u.ref };
        student.unlocks.push(u);
        var row = { studentId: spec.id, studentName: spec.name, studentPhone: spec.phone, ci: u.ci, chapterName: LR_BOOK[u.ci].name, source: u.source, product: u.product, ref: u.ref, at: u.at };
        unlockRows.push(row);
        allRecords.push({ kind: "unlock", row: row });
      });

      var cursor = parseDate(spec.startAt) || new Date(2026, 11, 8, 19, 0);
      var doneMap = {};
      (spec.doneLoops || []).forEach(function (k) { doneMap[k] = true; });

      LR_BOOK.forEach(function (ch, ci) {
        if (!student.unlockMap[ci]) return;
        ch.loops.forEach(function (loop, li) {
          var key = ci + "-" + li;
          var full = !!doneMap[key];
          var currentMatch = spec.current && spec.current.ci === ci && spec.current.li === li;
          if (!full && !currentMatch) return;
          var totalNodes = LR_LOOP_NODES.length;
          var completeCount = full ? totalNodes : (spec.current.doneNodes || 0);
          var startedKi = full ? -1 : spec.current.startedKi;
          LR_LOOP_NODES.forEach(function (nodeDef, ki) {
            if (ki > completeCount) return;
            var done = ki < completeCount;
            if (!done && ki !== startedKi) return;
            var isPing = nodeDef.kind === "ping";
            var nodeName = isPing
              ? loop[0] + " 循环测评"
              : (nodeDef.type === "学" ? nodeDef.label + " · " + loop[1] : nodeDef.label);
            var start = new Date(cursor.getTime());
            var dur = isPing ? (5 + ((ci + li) % 3)) : (12 + ((ki * 7 + li * 5 + ci * 3) % 12));
            if (spec.longNode && spec.longNode.ci === ci && spec.longNode.li === li && spec.longNode.ki === ki) dur = spec.longNode.minutes;
            var end = done ? addMin(start, dur) : null;
            if (done) cursor = addMin(end, 4 + ((ki + li) % 5));
            var rec = {
              studentId: spec.id, studentName: spec.name,
              ci: ci, chapterName: ch.name, li: li, loopCode: loop[0], loopName: loop[1],
              ki: ki, nodeKey: ci + "-" + li + "-" + ki,
              type: nodeDef.type, kind: nodeDef.kind, nodeName: nodeName,
              startedDate: start, completedDate: end,
              startedAt: fmtDate(start), completedAt: done ? fmtDate(end) : "—",
              durationMin: done ? minutesBetween(start, end) : null,
              status: done ? "已完成" : "进行中",
              ping: null
            };
            if (isPing && done) {
              var p = (spec.pingMap && spec.pingMap[key]) || { stars: 3, correct: 5, total: 5, attempts: 1, reward: "claimed" };
              var amount = lrRewardAmount(ci, li);
              var reward = null;
              if (p.stars === 3) {
                reward = {
                  amount: amount, type: "6Q积分", stars: 3,
                  issuedAt: rec.completedAt,
                  claimedAt: p.reward === "claimed" ? fmtDate(addMin(end, 2 + (ki % 3))) : null,
                  status: p.reward === "claimed" ? "已入账" : "待领取"
                };
              }
              rec.ping = {
                bestStars: p.stars, lastCorrect: p.correct, total: p.total,
                accuracy: p.total ? p.correct / p.total : 0,
                attempts: p.attempts || 1, reward: reward
              };
            }
            student.records.push(rec);
          });
        });
      });
      students.push(student);
    });

    /* all records flat */
    var nodeRows = [];
    var rewardRows = [];
    students.forEach(function (stu) {
      stu.records.forEach(function (rec) {
        nodeRows.push(rec);
        if (rec.ping && rec.ping.reward) {
          rewardRows.push({
            studentId: stu.id, studentName: stu.name, studentPhone: stu.phone,
            ci: rec.ci, chapterName: rec.chapterName, li: rec.li,
            loopCode: rec.loopCode, loopName: rec.loopName, nodeKey: rec.nodeKey,
            nodeName: rec.nodeName, type: "6Q积分",
            amount: rec.ping.reward.amount, stars: rec.ping.reward.stars,
            issuedAt: rec.ping.reward.issuedAt, claimedAt: rec.ping.reward.claimedAt,
            status: rec.ping.reward.status
          });
        }
      });
    });

    students.forEach(function (stu) {
      computeStudentSummary(stu);
    });

    return {
      students: students,
      preRows: preRows,
      unlockRows: unlockRows,
      nodeRows: nodeRows,
      rewardRows: rewardRows
    };
  }

  function computeStudentSummary(stu) {
    var unlocked = Object.keys(stu.unlockMap).map(function (k) { return +k; });
    var totalChapters = LR_BOOK.length;
    var totalNodes = 0, doneNodes = 0, totalPing = 0, fullPing = 0;
    var accSum = 0, accCount = 0;
    var claimedPoints = 0, pendingPoints = 0;
    unlocked.forEach(function (ci) {
      totalNodes += LR_BOOK[ci].loops.length * LR_LOOP_NODES.length;
    });
    var lastTime = "";
    stu.records.forEach(function (rec) {
      if (rec.status === "已完成") doneNodes += 1;
      if (rec.type === "评" && rec.ping) {
        totalPing += 1;
        if (rec.ping.bestStars === 3) fullPing += 1;
        if (rec.status === "已完成") {
          accSum += rec.ping.accuracy; accCount += 1;
        }
        if (rec.ping.reward) {
          if (rec.ping.reward.status === "已入账") claimedPoints += rec.ping.reward.amount;
          else pendingPoints += rec.ping.reward.amount;
        }
      }
      var t = rec.completedAt !== "—" ? rec.completedAt : rec.startedAt;
      if (t && t > lastTime) lastTime = t;
    });
    var preDone = !!(stu.pre && stu.pre.status === "已完成");
    stu.summary = {
      preDone: preDone,
      unlockedCount: unlocked.length,
      totalChapters: totalChapters,
      totalNodes: totalNodes,
      doneNodes: doneNodes,
      totalPing: totalPing,
      fullPing: fullPing,
      avgAccuracy: accCount ? accSum / accCount : 0,
      accCount: accCount,
      claimedPoints: claimedPoints,
      pendingPoints: pendingPoints,
      lastTime: lastTime || "—"
    };
  }

  /* ============================================================
     学习记录：页面
     ============================================================ */
  var lrState = {
    tab: "students",
    studentId: null,
    keyword: "",
    chapter: "",
    type: "",
    status: "",
    from: "",
    to: "",
    source: "",
    rewardStatus: "",
    preFocus: "",
    preInvest: "",
    preTime: "",
    expanded: {},
    notice: null
  };

  function lrDurationHtml(rec) {
    if (rec.durationMin == null) return '<span class="hint">—</span>';
    if (rec.durationMin > 59) return '<span title="原始 ' + rec.durationMin + ' 分钟，按规则最高计 59 分钟">59 分钟 <em class="tag tag-off">封顶</em></span>';
    return rec.durationMin + " 分钟";
  }
  function lrStarsHtml(n) {
    var html = '<span class="lr-stars" aria-label="' + n + ' 颗星">';
    for (var i = 0; i < 3; i++) html += '<i class="' + (i < n ? "on" : "") + '">★</i>';
    return html + "</span>";
  }
  function lrChapterTags(cis) {
    if (!cis.length) return '<span class="hint">—</span>';
    return cis.map(function (ci) { return '<span class="tag tag-blue">' + he(LR_BOOK[ci].name) + "</span>"; }).join("");
  }
  function lrStudentById(id) {
    return LR.students.filter(function (s) { return s.id === id; })[0] || null;
  }
  function lrTypeTag(type) {
    if (type === "学") return '<span class="tag tag-blue">学</span>';
    if (type === "练") return '<span class="tag tag-green">练</span>';
    return '<span class="tag tag-orange">评</span>';
  }
  function lrStatusTag(status) {
    if (status === "已完成" || status === "已入账") return '<span class="tag tag-ok">' + status + "</span>";
    if (status === "进行中") return '<span class="tag tag-blue">进行中</span>';
    return '<span class="tag tag-orange">' + status + "</span>";
  }

  /* ---------- 列表分页 ---------- */
  var LR_PAGE_SIZES = [10, 20, 50];
  var lrPager = { size: {}, page: {} };
  var lrDetailStudent = null;

  function lrPaginate(key, rows) {
    var size = lrPager.size[key] || 10;
    var total = rows.length;
    var pages = Math.max(1, Math.ceil(total / size));
    var page = lrPager.page[key] || 1;
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    lrPager.page[key] = page;
    var start = (page - 1) * size;
    return {
      key: key, total: total, page: page, pages: pages, size: size,
      start: start, rows: rows.slice(start, start + size)
    };
  }
  function lrPageNums(page, pages) {
    var nums = [];
    if (pages <= 7) {
      for (var i = 1; i <= pages; i++) nums.push(i);
      return nums;
    }
    nums.push(1);
    var left = Math.max(2, page - 1), right = Math.min(pages - 1, page + 1);
    if (left > 2) nums.push("...");
    for (var j = left; j <= right; j++) nums.push(j);
    if (right < pages - 1) nums.push("...");
    nums.push(pages);
    return nums;
  }
  function lrPagerHtml(info) {
    var html = '<div class="lr-pager" data-pager="' + info.key + '">';
    html += '<span class="lr-pager-total">共 ' + info.total + ' 条</span>';
    html += '<label class="lr-pager-size">每页 <select data-lr-psize="' + info.key + '" aria-label="每页条数">'
      + LR_PAGE_SIZES.map(function (n) {
        return '<option value="' + n + '"' + (n === info.size ? " selected" : "") + ">" + n + "</option>";
      }).join("") + "</select> 条</label>";
    html += '<div class="lr-pager-nav">';
    html += '<button type="button" class="lr-pg-btn lr-pg-prev" data-lr-page="' + info.key + '" data-page="' + (info.page - 1) + '"'
      + (info.page <= 1 ? " disabled" : "") + ' aria-label="上一页">‹</button>';
    lrPageNums(info.page, info.pages).forEach(function (n) {
      if (n === "...") html += '<span class="lr-pg-ellipsis">…</span>';
      else html += '<button type="button" class="lr-pg-btn' + (n === info.page ? " on" : "") + '" data-lr-page="' + info.key + '" data-page="' + n + '">' + n + "</button>";
    });
    html += '<button type="button" class="lr-pg-btn lr-pg-next" data-lr-page="' + info.key + '" data-page="' + (info.page + 1) + '"'
      + (info.page >= info.pages ? " disabled" : "") + ' aria-label="下一页">›</button>';
    html += "</div></div>";
    return html;
  }
  function lrRerender() {
    if (lrState.studentId) renderStudentDetail();
    else renderLearningRecordPage();
  }
  function bindLrPager(rerender) {
    function run() {
      if (typeof rerender === "function") rerender();
      else lrRerender();
    }
    document.querySelectorAll("[data-lr-page]").forEach(function (btn) {
      btn.onclick = function () {
        if (btn.disabled) return;
        var key = btn.dataset.lrPage;
        var page = parseInt(btn.dataset.page, 10);
        if (!page || page < 1) return;
        lrPager.page[key] = page;
        run();
      };
    });
    document.querySelectorAll("[data-lr-psize]").forEach(function (sel) {
      sel.onchange = function () {
        var key = sel.dataset.lrPsize;
        lrPager.size[key] = parseInt(sel.value, 10) || 10;
        lrPager.page[key] = 1;
        run();
      };
    });
  }

  function renderLearningRecordPage() {
    if (lrState.studentId) {
      renderStudentDetail();
      return;
    }
    LR = buildLrData();
    var tabs = [
      ["students", "学员档案"],
      ["pre", "前置测评记录"],
      ["unlock", "章节解锁流水"],
      ["nodes", "节点流水"],
      ["rewards", "奖励发放记录"]
    ];
    var html = '<div class="pad"><div class="card">';
    html += '<div class="tabs2">' + tabs.map(function (t) {
      return '<button type="button" class="tab2' + (lrState.tab === t[0] ? " on" : "") + '" data-lr-tab="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + "</div>";
    if (lrState.tab === "students") html += lrStudentsTabHtml();
    else if (lrState.tab === "pre") html += lrPreTabHtml();
    else if (lrState.tab === "unlock") html += lrUnlockTabHtml();
    else if (lrState.tab === "nodes") html += lrNodesTabHtml();
    else html += lrRewardsTabHtml();
    html += "</div></div>";
    document.getElementById("content").innerHTML = html;

    document.querySelectorAll("[data-lr-tab]").forEach(function (btn) {
      btn.onclick = function () {
        lrState.tab = btn.dataset.lrTab;
        lrState.studentId = null;
        lrState.notice = null;
        lrPager.page[lrState.tab] = 1;
        renderLearningRecordPage();
      };
    });
    if (lrState.tab === "students") bindLrStudents();
    else if (lrState.tab === "pre") bindLrPre();
    else if (lrState.tab === "unlock") bindLrUnlock();
    else if (lrState.tab === "nodes") bindLrNodes();
    else bindLrRewards();
    bindLrPager();
  }

  /* ---------- 学员档案列表 ---------- */
  function lrStudentsTabHtml() {
    var kw = lrState.keyword;
    var rows = LR.students.filter(function (s) {
      return !kw || (s.name + " " + s.id + " " + s.phone).indexOf(kw) >= 0;
    });
    var pg = lrPaginate("students", rows);
    var html = '<div class="filters" style="margin-top:16px">'
      + '<div class="filter"><span>学员姓名 / 手机 / 编号</span><input id="lr-key" value="' + he(kw) + '" placeholder="输入关键词"></div>'
      + '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="lr-search" type="button">查询</button><button class="btn" id="lr-reset" type="button">重置</button></div></div>'
      + '</div><p class="hint" style="margin-top:12px">点「查看导学档案」进入学员档案：前置测评、学习总览、章节进度、节点明细、奖励明细集中在一页。</p>';
    html += '<div class="table-wrap" style="margin-top:8px"><table class="grid"><thead><tr>'
      + '<th style="text-align:left">学员</th><th style="text-align:left">前置测评</th><th style="text-align:left">已解锁章节</th><th>节点进度</th><th>评节点平均正确率</th><th>累计奖励积分</th><th>最近学习</th><th>操作</th>'
      + "</tr></thead><tbody>";
    if (!pg.rows.length) html += '<tr><td colspan="8" class="hint" style="padding:32px 0">没有匹配的学员</td></tr>';
    pg.rows.forEach(function (stu) {
      var s = stu.summary;
      var cis = Object.keys(stu.unlockMap).map(function (k) { return +k; }).sort(function (a, b) { return a - b; });
      var pct = s.totalNodes ? Math.round(s.doneNodes / s.totalNodes * 100) : 0;
      var preCell = s.preDone
        ? '<span class="tag tag-ok">已完成</span><br><span class="hint">' + he(stu.pre.completedAt) + "</span>"
        : '<span class="tag tag-orange">未完成</span>';
      html += "<tr>"
        + '<td style="text-align:left"><b>' + he(stu.name) + '</b><br><span class="hint">' + he(stu.id) + " · " + he(stu.phone) + "</span></td>"
        + '<td style="text-align:left;white-space:nowrap">' + preCell + "</td>"
        + '<td style="text-align:left;white-space:normal">' + lrChapterTags(cis) + "</td>"
        + '<td><div class="lr-progress"><div class="lr-bar"><i style="width:' + pct + '%"></i></div><span>' + s.doneNodes + " / " + s.totalNodes + "</span></div></td>"
        + "<td>" + (s.accCount ? Math.round(s.avgAccuracy * 100) + "%" : "—") + "<br><span class=\"hint\">已完成评 " + s.accCount + " 个</span></td>"
        + "<td><b>" + s.claimedPoints + "</b> 已入账" + (s.pendingPoints ? '<br><span class="tag tag-orange">待领取 ' + s.pendingPoints + "</span>" : "") + "</td>"
        + "<td>" + he(s.lastTime) + "</td>"
        + '<td><div class="ops"><button class="link" data-lr-student="' + he(stu.id) + '" type="button">查看导学档案</button></div></td>'
        + "</tr>";
    });
    html += "</tbody></table></div>";
    html += lrPagerHtml(pg);
    return html;
  }
  function bindLrStudents() {
    var s = document.getElementById("lr-search"), r = document.getElementById("lr-reset");
    if (s) s.onclick = function () {
      lrState.keyword = (document.getElementById("lr-key").value || "").trim();
      lrPager.page.students = 1;
      renderLearningRecordPage();
    };
    if (r) r.onclick = function () { lrState.keyword = ""; lrPager.page.students = 1; renderLearningRecordPage(); };
    document.querySelectorAll("[data-lr-student]").forEach(function (btn) {
      btn.onclick = function () {
        lrState.studentId = btn.dataset.lrStudent;
        lrState.expanded = {};
        renderLearningRecordPage();
      };
    });
  }

  /* ---------- 前置测评记录（全局） ---------- */
  var PRE_FOCUS_OPTIONS = ["和孩子的沟通", "自己的情绪管理", "家庭规则与约定", "孩子的学习参与", "夫妻在教育上的一致", "和长辈 / 多位照顾者的配合", "多孩之间的公平与冲突", "单亲 / 重组家庭的沟通协作", "把学过的真正用起来", "自己的行动力与表达分享", "夫妻关系本身", "说不上来"];
  var PRE_INVEST_OPTIONS = ["1千以内", "1–3千", "3–6千", "6千以上", "暂时只想先了解"];
  var PRE_TIME_OPTIONS = ["<8 周", "8–12 周", ">12 周"];
  function lrPreTabHtml() {
    var rows = (LR.preRows || []).slice().filter(function (r) {
      if (lrState.keyword && (r.studentName + " " + r.studentId + " " + r.studentPhone).indexOf(lrState.keyword) < 0) return false;
      if (lrState.preFocus && r.focus !== lrState.preFocus) return false;
      if (lrState.preInvest && r.invest !== lrState.preInvest) return false;
      if (lrState.preTime && r.time !== lrState.preTime) return false;
      return true;
    }).sort(function (a, b) { return a.completedAt < b.completedAt ? 1 : -1; });
    var pg = lrPaginate("pre", rows);
    var html = '<p class="hint" style="margin:12px 0 0">学员进入导学师前必须完成前置测评（共 4 题）；做完即记一次，之后不再重做。测评只用于目标与方向参考，不按分数分章。</p>';
    html += '<div class="filters" style="margin-top:12px">'
      + '<div class="filter"><span>学员</span><input id="lr-key" value="' + he(lrState.keyword) + '" placeholder="姓名 / 手机 / 编号"></div>'
      + '<div class="filter"><span>最想提升的方面</span><select id="lr-pre-focus"><option value="">全部</option>' + PRE_FOCUS_OPTIONS.map(function (x) { return '<option' + (lrState.preFocus === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>"
      + '<div class="filter"><span>投资意愿</span><select id="lr-pre-invest"><option value="">全部</option>' + PRE_INVEST_OPTIONS.map(function (x) { return '<option' + (lrState.preInvest === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>"
      + '<div class="filter"><span>投入时长</span><select id="lr-pre-time"><option value="">全部</option>' + PRE_TIME_OPTIONS.map(function (x) { return '<option' + (lrState.preTime === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>"
      + '<div class="filter" style="width:auto"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="lr-search" type="button">查询</button><button class="btn" id="lr-reset" type="button">重置</button></div></div>'
      + "</div>";
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr>'
      + '<th>学员</th><th>完成时间</th><th>用时</th><th style="text-align:left">这次想定下来的目标</th><th>最想提升的方面</th><th>投资意愿</th><th>投入时长</th><th>操作</th>'
      + "</tr></thead><tbody>";
    if (!pg.rows.length) html += '<tr><td colspan="8" class="hint" style="padding:32px 0">没有符合条件的前置测评记录</td></tr>';
    pg.rows.forEach(function (r) {
      html += "<tr>"
        + "<td>" + he(r.studentName) + '<br><span class="hint">' + he(r.studentId) + " · " + he(r.studentPhone) + "</span></td>"
        + "<td>" + he(r.completedAt) + "</td>"
        + "<td>" + lrPreDuration(r.durationSec) + "</td>"
        + '<td style="text-align:left;white-space:normal;max-width:300px">' + (r.goal ? he(r.goal) : '<span class="hint">说不上来，先跳过</span>') + "</td>"
        + "<td>" + he(r.focus || "—") + "</td>"
        + "<td>" + he(r.invest || "—") + "</td>"
        + "<td>" + he(r.time || "—") + "</td>"
        + '<td><div class="ops"><button class="link" data-lr-student="' + he(r.studentId) + '" type="button">查看导学档案</button></div></td></tr>';
    });
    html += "</tbody></table></div>";
    html += lrPagerHtml(pg);
    return html;
  }
  function lrPreDuration(sec) {
    if (sec == null) return "—";
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + " 分 " + pad2(s) + " 秒";
  }
  function bindLrPre() {
    var s = document.getElementById("lr-search"), r = document.getElementById("lr-reset");
    if (s) s.onclick = function () {
      lrState.keyword = (document.getElementById("lr-key").value || "").trim();
      lrState.preFocus = document.getElementById("lr-pre-focus").value;
      lrState.preInvest = document.getElementById("lr-pre-invest").value;
      lrState.preTime = document.getElementById("lr-pre-time").value;
      lrPager.page.pre = 1;
      renderLearningRecordPage();
    };
    if (r) r.onclick = function () {
      lrState.keyword = ""; lrState.preFocus = ""; lrState.preInvest = ""; lrState.preTime = "";
      lrPager.page.pre = 1;
      renderLearningRecordPage();
    };
    document.querySelectorAll("[data-lr-student]").forEach(function (btn) {
      btn.onclick = function () {
        lrState.studentId = btn.dataset.lrStudent;
        lrState.expanded = {};
        renderLearningRecordPage();
      };
    });
  }

  /* ---------- 章节解锁流水 ---------- */
  function lrFilterChapterOptions(selected) {
    return '<option value="">全部章节</option>' + LR_BOOK.map(function (c, i) {
      return '<option value="' + i + '"' + (String(selected) === String(i) ? " selected" : "") + ">" + he(c.name) + "</option>";
    }).join("");
  }
  function lrSourceOptions(selected) {
    return ["课程核销", "初始资格", "后台手动"].map(function (x) {
      return '<option' + (selected === x ? " selected" : "") + ">" + x + "</option>";
    }).join("");
  }
  function lrUnlockTabHtml() {
    var rows = LR.unlockRows.slice().filter(function (r) {
      if (lrState.keyword && (r.studentName + " " + r.studentPhone + " " + r.studentId).indexOf(lrState.keyword) < 0) return false;
      if (lrState.chapter !== "" && String(r.ci) !== String(lrState.chapter)) return false;
      if (lrState.source && r.source !== lrState.source) return false;
      return true;
    }).sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var pg = lrPaginate("unlock", rows);
    var html = '<p class="hint" style="margin:12px 0 0">学员报读并核销课程后，进入导学师触发解锁；每次解锁写入一行流水。同一章已解锁后重复进入不再新增。</p>';
    html += '<div class="filters" style="margin-top:12px">'
      + '<div class="filter"><span>学员</span><input id="lr-key" value="' + he(lrState.keyword) + '" placeholder="姓名 / 手机 / 编号"></div>'
      + '<div class="filter"><span>章节</span><select id="lr-chapter">' + lrFilterChapterOptions(lrState.chapter) + "</select></div>"
      + '<div class="filter"><span>触发方式</span><select id="lr-source"><option value="">全部方式</option>' + lrSourceOptions(lrState.source) + "</select></div>"
      + '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="lr-search" type="button">查询</button><button class="btn" id="lr-reset" type="button">重置</button></div></div>'
      + "</div>";
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr>'
      + '<th>学员</th><th>章节</th><th>触发方式</th><th>关联课程产品</th><th style="text-align:left">核销期次 / 订单号</th><th>解锁时间</th>'
      + "</tr></thead><tbody>";
    if (!pg.rows.length) html += '<tr><td colspan="6" class="hint" style="padding:32px 0">没有符合条件的解锁流水</td></tr>';
    pg.rows.forEach(function (r) {
      html += "<tr><td>" + he(r.studentName) + '<br><span class="hint">' + he(r.studentId) + " · " + he(r.studentPhone) + "</span></td>"
        + "<td>" + he(r.chapterName) + "</td>"
        + '<td><span class="tag ' + (r.source === "课程核销" ? "tag-green" : r.source === "初始资格" ? "tag-blue" : "tag-orange") + '">' + he(r.source) + "</span></td>"
        + "<td>" + he(r.product) + "</td>"
        + '<td style="text-align:left;white-space:normal">' + he(r.ref) + "</td>"
        + "<td>" + he(r.at) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += lrPagerHtml(pg);
    return html;
  }
  function bindLrUnlock() {
    var s = document.getElementById("lr-search"), r = document.getElementById("lr-reset");
    if (s) s.onclick = function () {
      lrState.keyword = (document.getElementById("lr-key").value || "").trim();
      lrState.chapter = document.getElementById("lr-chapter").value;
      lrState.source = document.getElementById("lr-source").value;
      lrPager.page.unlock = 1;
      renderLearningRecordPage();
    };
    if (r) r.onclick = function () {
      lrState.keyword = ""; lrState.chapter = ""; lrState.source = "";
      lrPager.page.unlock = 1;
      renderLearningRecordPage();
    };
  }

  /* ---------- 节点流水 ---------- */
  function lrNodesTabHtml() {
    var rows = LR.nodeRows.slice().filter(function (r) {
      if (lrState.keyword && (r.studentName + " " + r.studentId).indexOf(lrState.keyword) < 0) return false;
      if (lrState.chapter !== "" && String(r.ci) !== String(lrState.chapter)) return false;
      if (lrState.type && r.type !== lrState.type) return false;
      if (lrState.status && r.status !== lrState.status) return false;
      var day = (r.startedAt || "").slice(0, 10);
      if (lrState.from && day < lrState.from) return false;
      if (lrState.to && day > lrState.to) return false;
      return true;
    }).sort(function (a, b) { return a.startedAt < b.startedAt ? 1 : -1; });
    var pg = lrPaginate("nodes", rows);
    var html = '<p class="hint" style="margin:12px 0 0">开始时间 = 点击节点的时间；完成时间 = 从节点回到导学师首页的时间；直接关闭 APP 按时长最高 59 分钟封顶。中途离开本期不单独管理。</p>';
    html += '<div class="filters" style="margin-top:12px">'
      + '<div class="filter"><span>学员</span><input id="lr-key" value="' + he(lrState.keyword) + '" placeholder="姓名 / 编号"></div>'
      + '<div class="filter"><span>章节</span><select id="lr-chapter">' + lrFilterChapterOptions(lrState.chapter) + "</select></div>"
      + '<div class="filter"><span>节点类型</span><select id="lr-type"><option value="">全部</option><option' + (lrState.type === "学" ? " selected" : "") + '>学</option><option' + (lrState.type === "练" ? " selected" : "") + '>练</option><option' + (lrState.type === "评" ? " selected" : "") + '>评</option></select></div>'
      + '<div class="filter"><span>完成状态</span><select id="lr-status"><option value="">全部</option><option' + (lrState.status === "已完成" ? " selected" : "") + '>已完成</option><option' + (lrState.status === "进行中" ? " selected" : "") + '>进行中</option></select></div>'
      + '<div class="filter" style="width:auto"><span>开始时间</span><div style="display:flex;gap:8px;align-items:center"><input id="lr-from" type="date" style="width:150px" value="' + he(lrState.from) + '"><span class="hint">至</span><input id="lr-to" type="date" style="width:150px" value="' + he(lrState.to) + '"></div></div>'
      + '<div class="filter" style="width:auto"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="lr-search" type="button">查询</button><button class="btn" id="lr-reset" type="button">重置</button></div></div>'
      + "</div>";
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr>'
      + "<th>学员</th><th>章节</th><th>循环</th><th>类型</th><th>节点名称</th><th>开始时间</th><th>完成时间</th><th>耗时</th><th>状态</th><th>评节点成绩</th>"
      + "</tr></thead><tbody>";
    if (!pg.rows.length) html += '<tr><td colspan="10" class="hint" style="padding:32px 0">没有符合条件的节点流水</td></tr>';
    pg.rows.forEach(function (r) {
      var pingCell = "—";
      if (r.type === "评" && r.ping) {
        pingCell = "正确率 " + Math.round(r.ping.accuracy * 100) + "%（" + r.ping.lastCorrect + "/" + r.ping.total + "）"
          + "<br>" + lrStarsHtml(r.ping.bestStars) + " 最佳 · 作答 " + r.ping.attempts + " 次"
          + (r.ping.reward ? '<br><span class="tag ' + (r.ping.reward.status === "已入账" ? "tag-ok" : "tag-orange") + '">奖励 +' + r.ping.reward.amount + " · " + r.ping.reward.status + "</span>" : "");
      } else if (r.type === "评") {
        pingCell = '<span class="hint">作答中</span>';
      }
      html += "<tr><td>" + he(r.studentName) + '<br><span class="hint">' + he(r.studentId) + "</span></td>"
        + "<td>" + he(r.chapterName) + "</td>"
        + "<td>" + he(r.loopCode) + '<br><span class="hint">' + he(r.loopName) + "</span></td>"
        + "<td>" + lrTypeTag(r.type) + "</td>"
        + "<td>" + he(r.nodeName) + "</td>"
        + "<td>" + he(r.startedAt) + "</td>"
        + "<td>" + he(r.completedAt) + "</td>"
        + "<td>" + lrDurationHtml(r) + "</td>"
        + "<td>" + lrStatusTag(r.status) + "</td>"
        + '<td style="white-space:normal;min-width:170px">' + pingCell + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += lrPagerHtml(pg);
    return html;
  }
  function bindLrNodes() {
    var s = document.getElementById("lr-search"), r = document.getElementById("lr-reset");
    if (s) s.onclick = function () {
      lrState.keyword = (document.getElementById("lr-key").value || "").trim();
      lrState.chapter = document.getElementById("lr-chapter").value;
      lrState.type = document.getElementById("lr-type").value;
      lrState.status = document.getElementById("lr-status").value;
      lrState.from = document.getElementById("lr-from").value;
      lrState.to = document.getElementById("lr-to").value;
      lrPager.page.nodes = 1;
      renderLearningRecordPage();
    };
    if (r) r.onclick = function () {
      lrState.keyword = ""; lrState.chapter = ""; lrState.type = ""; lrState.status = ""; lrState.from = ""; lrState.to = "";
      lrPager.page.nodes = 1;
      renderLearningRecordPage();
    };
  }

  /* ---------- 奖励发放记录 ---------- */
  function lrRewardsTabHtml() {
    var rows = LR.rewardRows.slice().filter(function (r) {
      if (lrState.keyword && (r.studentName + " " + r.studentId + " " + r.nodeName).indexOf(lrState.keyword) < 0) return false;
      if (lrState.rewardStatus && r.status !== lrState.rewardStatus) return false;
      return true;
    }).sort(function (a, b) { return a.issuedAt < b.issuedAt ? 1 : -1; });
    var pg = lrPaginate("rewards", rows);
    var html = '<p class="hint" style="margin:12px 0 0">只有 3 颗星满血通关才发放奖励；每个学员每个评节点只发一次，重做、反复满血通关都不会重复发放。发放时间 = 宝箱可打开时；入账时间 = 用户再点宝箱、积分流入账户时。</p>';
    html += '<div class="filters" style="margin-top:12px">'
      + '<div class="filter"><span>学员 / 评节点</span><input id="lr-key" value="' + he(lrState.keyword) + '" placeholder="姓名 / 编号 / 节点"></div>'
      + '<div class="filter"><span>状态</span><select id="lr-reward-status"><option value="">全部</option><option' + (lrState.rewardStatus === "待领取" ? " selected" : "") + '>待领取</option><option' + (lrState.rewardStatus === "已入账" ? " selected" : "") + '>已入账</option></select></div>'
      + '<div class="filter" style="width:auto"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="lr-search" type="button">查询</button><button class="btn" id="lr-reset" type="button">重置</button></div></div>'
      + "</div>";
    html += '<div class="table-wrap" style="margin-top:16px"><table class="grid"><thead><tr>'
      + "<th>学员</th><th>章节 · 循环</th><th>评节点</th><th>奖励类型</th><th>积分数量</th><th>获得星数</th><th>发放时间</th><th>状态</th><th>入账时间</th>"
      + "</tr></thead><tbody>";
    if (!pg.rows.length) html += '<tr><td colspan="9" class="hint" style="padding:32px 0">没有符合条件的奖励记录</td></tr>';
    pg.rows.forEach(function (r) {
      html += "<tr><td>" + he(r.studentName) + '<br><span class="hint">' + he(r.studentId) + " · " + he(r.studentPhone) + "</span></td>"
        + "<td>" + he(r.chapterName) + " · " + he(r.loopCode) + '<br><span class="hint">' + he(r.loopName) + "</span></td>"
        + "<td>" + he(r.nodeName) + "</td>"
        + "<td>" + he(r.type) + "</td>"
        + "<td><b>+" + r.amount + "</b></td>"
        + "<td>" + lrStarsHtml(r.stars) + "</td>"
        + "<td>" + he(r.issuedAt) + "</td>"
        + "<td>" + lrStatusTag(r.status) + "</td>"
        + "<td>" + (r.claimedAt ? he(r.claimedAt) : '<span class="hint">—</span>') + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += lrPagerHtml(pg);
    return html;
  }
  function bindLrRewards() {
    var s = document.getElementById("lr-search"), r = document.getElementById("lr-reset");
    if (s) s.onclick = function () {
      lrState.keyword = (document.getElementById("lr-key").value || "").trim();
      lrState.rewardStatus = document.getElementById("lr-reward-status").value;
      lrPager.page.rewards = 1;
      renderLearningRecordPage();
    };
    if (r) r.onclick = function () {
      lrState.keyword = ""; lrState.rewardStatus = "";
      lrPager.page.rewards = 1;
      renderLearningRecordPage();
    };
  }

  /* ---------- 学员导学档案 ---------- */
  function preAnswerRow(label, use, value, emptyText) {
    return '<div class="pre-qa"><div class="pre-qa-label"><b>' + he(label) + '</b><small>' + he(use) + '</small></div>'
      + '<div class="pre-qa-value' + (value ? "" : " is-empty") + '">' + (value ? he(value) : he(emptyText)) + "</div></div>";
  }
  function renderStudentDetail() {
    LR = buildLrData();
    var stu = lrStudentById(lrState.studentId);
    if (!stu) { lrState.studentId = null; renderLearningRecordPage(); return; }
    if (lrDetailStudent !== lrState.studentId) {
      lrDetailStudent = lrState.studentId;
      lrPager.page.dossierNodes = 1;
    }
    var s = stu.summary;
    var records = stu.records;
    var pre = stu.pre || { status: "未开始", completedAt: "—", durationSec: null, goal: "", focus: "", invest: "", time: "" };
    var preDone = pre.status === "已完成";
    var unlockedCis = Object.keys(stu.unlockMap).map(function (k) { return +k; }).sort(function (a, b) { return a - b; });
    var highestCi = unlockedCis.length ? unlockedCis[unlockedCis.length - 1] : -1;
    var cur = stu.current || { ci: highestCi, li: 0 };
    var totalLoopsAll = LR_BOOK.reduce(function (n, c) { return n + c.loops.length; }, 0);
    var totalLoopsUnlocked = unlockedCis.reduce(function (n, ci) { return n + LR_BOOK[ci].loops.length; }, 0);
    var doneLoopsCount = 0;
    LR_BOOK.forEach(function (ch, ci) {
      if (!stu.unlockMap[ci]) return;
      var loopDone = {};
      records.forEach(function (r) { if (r.ci === ci && r.status === "已完成") loopDone[r.loopCode] = (loopDone[r.loopCode] || 0) + 1; });
      ch.loops.forEach(function (l) { if ((loopDone[l[0]] || 0) >= LR_LOOP_NODES.length) doneLoopsCount += 1; });
    });
    var nodePct = s.totalNodes ? Math.round(s.doneNodes / s.totalNodes * 100) : 0;
    var rewards = LR.rewardRows.filter(function (r) { return r.studentId === stu.id; });
    var typeTotals = { "学": 0, "练": 0, "评": 0 };
    var typeDone = { "学": 0, "练": 0, "评": 0 };
    LR_LOOP_NODES.forEach(function (def) { typeTotals[def.type] += 1; });
    var unlockedNodeTotals = { "学": 0, "练": 0, "评": 0 };
    unlockedCis.forEach(function (ci) {
      var loops = LR_BOOK[ci].loops.length;
      LR_LOOP_NODES.forEach(function (def) { unlockedNodeTotals[def.type] += loops; });
    });
    records.forEach(function (r) { if (r.status === "已完成") typeDone[r.type] += 1; });

    var html = '<div class="pad"><div class="dossier">';

    /* ===== 左栏：档案身份卡 ===== */
    html += '<aside class="dossier-side"><div class="dossier-id">'
      + '<button class="btn" id="lr-back" type="button">‹ 返回学员档案</button>'
      + '<div class="id-avatar" aria-hidden="true">' + he(stu.name.slice(0, 1)) + "</div>"
      + '<h1>' + he(stu.name) + "</h1>"
      + '<p class="id-sub">' + he(stu.id) + " · " + he(stu.phone) + "</p>"
      + '<div class="id-chips"><span class="tag tag-ok">' + (preDone ? "前置测评已完成" : "前置测评未完成") + '</span><span class="tag tag-blue">已解锁 ' + s.unlockedCount + " / " + s.totalChapters + ' 章</span></div>'
      + '<dl class="id-list">'
      + "<div><dt>当前章节</dt><dd>" + (highestCi >= 0 ? he(LR_BOOK[highestCi].name) : "—") + "</dd></div>"
      + "<div><dt>当前循环</dt><dd>" + (highestCi >= 0 && LR_BOOK[highestCi].loops[cur.li] ? he(LR_BOOK[highestCi].loops[cur.li][0]) + " " + he(LR_BOOK[highestCi].loops[cur.li][1]) : "—") + "</dd></div>"
      + "<div><dt>循环进度</dt><dd>" + doneLoopsCount + " / " + totalLoopsUnlocked + "（已解锁）</dd></div>"
      + "<div><dt>最近学习</dt><dd>" + he(s.lastTime) + "</dd></div>"
      + "</dl>"
      + '<nav class="dossier-nav" aria-label="档案目录">'
      + '<button type="button" data-jump="sec-pre">01 前置测评</button>'
      + '<button type="button" data-jump="sec-overview">02 学习总览</button>'
      + '<button type="button" data-jump="sec-chapters">03 章节与循环</button>'
      + '<button type="button" data-jump="sec-nodes">04 学练评明细</button>'
      + '<button type="button" data-jump="sec-rewards">05 奖励明细</button>'
      + '<button type="button" data-jump="sec-abc">06 ABC 对练记录</button>'
      + "</nav>"
      + "</div></aside>";

    /* ===== 右栏：各模块 ===== */
    html += '<main class="dossier-main">';

    /* 01 前置测评 */
    html += '<section class="ds-sec" id="sec-pre">'
      + '<div class="ds-head"><div class="ds-title"><i class="ds-no">01</i><h2>前置测评</h2></div>'
      + (preDone ? '<span class="tag tag-ok">已完成 · ' + he(pre.completedAt) + "</span>" : '<span class="tag tag-orange">未完成</span>') + "</div>"
      + '<p class="ds-desc">进入导学师前必须做完的 4 道题，只做一次。只用于了解学员的目标与方向，不按分数分班；学习章节仍按已核销课程打开。</p>';
    if (preDone) {
      html += '<div class="pre-meta">'
        + '<span>完成时间：<b>' + he(pre.completedAt) + "</b></span>"
        + '<span>用时：<b>' + lrPreDuration(pre.durationSec) + "</b></span>"
        + '<span>作答：<b>4 / 4 题</b></span>'
        + "</div>";
      html += '<div class="pre-grid">'
        + preAnswerRow("这次想定下来的目标", "定目标 · 交给导学师后续跟进", pre.goal, "说不上来，先跳过")
        + preAnswerRow("最想提升的方面", "定方向", pre.focus, "未选择")
        + preAnswerRow("愿意投资多少", "定档位 · 方便后续对接导师 / 天使", pre.invest, "未选择")
        + preAnswerRow("接下来能投入多长时间", "定节奏", pre.time, "未选择")
        + "</div>";
    } else {
      html += '<div class="ds-empty">还没有完成前置测评，完成前不能进入学习地图。</div>';
    }
    html += "</section>";

    /* 02 学习总览 */
    html += '<section class="ds-sec" id="sec-overview">'
      + '<div class="ds-head"><div class="ds-title"><i class="ds-no">02</i><h2>学习总览</h2></div><span class="hint">仅统计已解锁章节</span></div>'
      + '<div class="stat-grid ds-stats">'
      + statCard("已解锁章节", s.unlockedCount + " / " + s.totalChapters, "当前最高：" + (highestCi >= 0 ? LR_BOOK[highestCi].name : "—"))
      + statCard("节点完成进度", s.doneNodes + " / " + s.totalNodes, "完成率 " + nodePct + "%（循环 " + doneLoopsCount + "/" + totalLoopsUnlocked + "）")
      + statCard("评节点表现", (s.accCount ? "正确率 " + Math.round(s.avgAccuracy * 100) + "%" : "—"), "已完成 " + s.accCount + " 个 · 满血 " + s.fullPing + " 个")
      + statCard("奖励积分", s.claimedPoints + " 分已入账", s.pendingPoints ? "待领取 " + s.pendingPoints + " 分" : "无待领取奖励")
      + "</div>"
      + '<div class="ov-bars">'
      + '<div class="ov-row"><span>节点完成</span><div class="lr-bar"><i style="width:' + nodePct + '%"></i></div><b>' + nodePct + "%</b></div>"
      + '<div class="ov-row"><span>章节解锁</span><div class="lr-bar"><i style="width:' + Math.round(s.unlockedCount / s.totalChapters * 100) + '%"></i></div><b>' + Math.round(s.unlockedCount / s.totalChapters * 100) + "%</b></div>"
      + '<div class="ov-row"><span>循环完成</span><div class="lr-bar"><i style="width:' + (totalLoopsUnlocked ? Math.round(doneLoopsCount / totalLoopsUnlocked * 100) : 0) + '%"></i></div><b>' + (totalLoopsUnlocked ? Math.round(doneLoopsCount / totalLoopsUnlocked * 100) : 0) + "%</b></div>"
      + "</div></section>";

    /* 03 章节与循环 */
    html += '<section class="ds-sec" id="sec-chapters">'
      + '<div class="ds-head"><div class="ds-title"><i class="ds-no">03</i><h2>章节与循环</h2></div><span class="hint">全部 ' + LR_BOOK.length + ' 章 · 点「展开循环」看每个节点完成情况</span></div>'
      + '<div class="ch-list">';
    LR_BOOK.forEach(function (ch, ci) {
      var unlock = stu.unlockMap[ci];
      if (!unlock) {
        html += '<div class="ch-card locked"><div class="ch-head"><div><b>' + he(ch.name) + '</b> <span class="tag tag-off">未解锁</span></div>'
          + '<span class="hint">尚未核销对应课程，或未满足解锁条件</span></div></div>';
        return;
      }
      var chRecords = records.filter(function (r) { return r.ci === ci; });
      var chTotalNodes = ch.loops.length * LR_LOOP_NODES.length;
      var chDoneNodes = chRecords.filter(function (r) { return r.status === "已完成"; }).length;
      var loopDone = {};
      chRecords.forEach(function (r) { if (r.status === "已完成") loopDone[r.loopCode] = (loopDone[r.loopCode] || 0) + 1; });
      var doneLoops = ch.loops.filter(function (l) { return loopDone[l[0]] >= LR_LOOP_NODES.length; }).length;
      var pingRecs = chRecords.filter(function (r) { return r.type === "评" && r.status === "已完成"; });
      var fullPing = pingRecs.filter(function (r) { return r.ping.bestStars === 3; }).length;
      var pct = chTotalNodes ? Math.round(chDoneNodes / chTotalNodes * 100) : 0;
      var open = !!lrState.expanded[ci];
      var isCurrent = ci === highestCi;
      html += '<div class="ch-card' + (isCurrent ? " is-current" : "") + '"><div class="ch-head">'
        + '<div><b>' + he(ch.name) + "</b> "
        + (doneLoops === ch.loops.length ? '<span class="tag tag-ok">已完成</span>' : chDoneNodes > 0 || chRecords.length ? '<span class="tag tag-blue">学习中</span>' : '<span class="tag tag-blue">已解锁</span>')
        + (isCurrent ? ' <span class="tag tag-orange">当前章节</span>' : "")
        + '<div class="ch-meta">解锁时间：' + he(unlock.at) + " · 解锁来源：" + he(unlock.source) + (unlock.product && unlock.product !== "—" ? "（" + he(unlock.product) + "）" : "") + " · " + he(unlock.ref) + "</div></div>"
        + '<div class="ch-stats"><span>循环 <b>' + doneLoops + "/" + ch.loops.length + "</b></span><span>节点 <b>" + chDoneNodes + "/" + chTotalNodes + "</b></span><span>满血评 <b>" + fullPing + "</b></span>"
        + '<button class="btn" type="button" data-lr-toggle="' + ci + '">' + (open ? "收起循环" : "展开循环") + "</button></div>"
        + '</div><div class="lr-progress" style="margin-top:8px"><div class="lr-bar"><i style="width:' + pct + '%"></i></div><span>' + pct + "%</span></div>";
      if (open) {
        html += '<div class="loop-list">';
        ch.loops.forEach(function (loop, li) {
          var loopRecs = records.filter(function (r) { return r.ci === ci && r.li === li; });
          var loopComplete = loopRecs.length === LR_LOOP_NODES.length && loopRecs.every(function (r) { return r.status === "已完成"; });
          var loopStarted = loopRecs.length > 0;
          var loopState = loopComplete ? "已完成" : loopStarted ? "进行中" : "未开始";
          html += '<div class="loop-row"><div class="loop-row-head"><b>' + he(loop[0]) + " " + he(loop[1]) + "</b>" + lrStatusTag(loopState) + "</div>";
          html += '<div class="loop-nodes">';
          LR_LOOP_NODES.forEach(function (def, ki) {
            var rec = loopRecs.filter(function (r) { return r.ki === ki; })[0];
            var nodeName = def.kind === "ping" ? "循环测评" : def.label;
            html += '<div class="loop-node ' + (rec ? (rec.status === "已完成" ? "done" : "doing") : "todo") + '">'
              + lrTypeTag(def.type) + " " + he(nodeName)
              + (rec ? (rec.status === "已完成" ? (def.kind === "ping" && rec.ping ? " " + lrStarsHtml(rec.ping.bestStars) : " ✓") : " · 进行中") : "")
              + "</div>";
          });
          html += "</div></div>";
        });
        html += "</div>";
      }
      html += "</div>";
    });
    html += "</div></section>";

    /* 04 学练评明细 */
    html += '<section class="ds-sec" id="sec-nodes">'
      + '<div class="ds-head"><div class="ds-title"><i class="ds-no">04</i><h2>学练评明细</h2></div>'
      + '<div class="type-chips">'
      + ["学", "练", "评"].map(function (tp) {
        return '<span class="type-chip">' + lrTypeTag(tp) + " " + typeDone[tp] + " / " + unlockedNodeTotals[tp] + "</span>";
      }).join("")
      + "</div></div>"
      + '<p class="ds-desc">开始时间 = 点击节点；完成时间 = 回到导学师首页；直接关闭 APP 的节点耗时最高按 59 分钟封顶。</p>'
      + '<div class="table-wrap"><table class="grid"><thead><tr>'
      + '<th style="text-align:left">节点</th><th>类型</th><th>开始时间</th><th>完成时间</th><th>耗时</th><th>状态</th><th style="text-align:left">评节点成绩与奖励</th>'
      + "</tr></thead><tbody>";
    var sorted = records.slice().sort(function (a, b) { return a.startedAt < b.startedAt ? 1 : -1; });
    var pgNodes = lrPaginate("dossierNodes", sorted);
    if (!pgNodes.rows.length) html += '<tr><td colspan="7" class="hint" style="padding:24px 0">还没有学习记录</td></tr>';
    pgNodes.rows.forEach(function (r) {
      var pingInfo = "—";
      if (r.type === "评" && r.ping) {
        pingInfo = "正确率 <b>" + Math.round(r.ping.accuracy * 100) + "%</b>（" + r.ping.lastCorrect + "/" + r.ping.total + "） · 最佳 " + lrStarsHtml(r.ping.bestStars) + " · 作答 " + r.ping.attempts + " 次";
        if (r.ping.reward) {
          pingInfo += '<br><span class="tag ' + (r.ping.reward.status === "已入账" ? "tag-ok" : "tag-orange") + '">奖励 ' + r.ping.reward.amount + " 积分 · " + r.ping.reward.status + "</span>"
            + '<span class="hint"> 发放 ' + he(r.ping.reward.issuedAt) + (r.ping.reward.claimedAt ? " · 入账 " + he(r.ping.reward.claimedAt) : "") + "</span>";
        } else if (r.ping.bestStars < 3) {
          pingInfo += '<br><span class="hint">未满血，无宝箱奖励</span>';
        }
      } else if (r.type === "评") {
        pingInfo = '<span class="hint">作答中</span>';
      }
      html += '<tr><td style="text-align:left"><b>' + he(r.nodeName) + '</b><br><span class="hint">' + he(r.chapterName) + " · " + he(r.loopCode) + " " + he(r.loopName) + "</span></td>"
        + "<td>" + lrTypeTag(r.type) + "</td>"
        + "<td>" + he(r.startedAt) + "</td>"
        + "<td>" + he(r.completedAt) + "</td>"
        + "<td>" + lrDurationHtml(r) + "</td>"
        + "<td>" + lrStatusTag(r.status) + "</td>"
        + '<td style="text-align:left;white-space:normal;min-width:220px">' + pingInfo + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += lrPagerHtml(pgNodes);
    html += "</section>";

    /* 05 奖励明细 */
    html += '<section class="ds-sec" id="sec-rewards">'
      + '<div class="ds-head"><div class="ds-title"><i class="ds-no">05</i><h2>奖励明细</h2></div>'
      + '<div class="type-chips"><span class="type-chip">已入账 <b>' + s.claimedPoints + "</b> 分</span>" + (s.pendingPoints ? '<span class="type-chip">待领取 <b>' + s.pendingPoints + "</b> 分</span>" : "") + "</div></div>"
      + '<p class="ds-desc">每个评节点只有首次 3 颗星满血通关才发一次 6Q 积分；宝箱可开后 2 分钟内点开领取，重复通关不再发放。</p>'
      + '<div class="table-wrap"><table class="grid"><thead><tr>'
      + "<th>章节 · 循环</th><th>评节点</th><th>奖励类型</th><th>积分数量</th><th>获得星数</th><th>发放时间</th><th>状态</th><th>入账时间</th>"
      + "</tr></thead><tbody>";
    if (!rewards.length) html += '<tr><td colspan="8" class="hint" style="padding:24px 0">暂时没有奖励记录（需要满血通关评节点）</td></tr>';
    rewards.forEach(function (r) {
      html += "<tr><td>" + he(r.chapterName) + " · " + he(r.loopCode) + '<br><span class="hint">' + he(r.loopName) + "</span></td>"
        + "<td>" + he(r.nodeName) + "</td><td>" + he(r.type) + "</td><td><b>+" + r.amount + "</b></td><td>" + lrStarsHtml(r.stars) + "</td>"
        + "<td>" + he(r.issuedAt) + "</td><td>" + lrStatusTag(r.status) + "</td>"
        + "<td>" + (r.claimedAt ? he(r.claimedAt) : '<span class="hint">—</span>') + "</td></tr>";
    });
    html += "</tbody></table></div></section>";

    /* 06 ABC 对练记录 */
    var abcRows = stu.abcRecords || [];
    var abcPass = abcRows.filter(function (r) { return r.passed; }).length;
    html += '<section class="ds-sec" id="sec-abc">'
      + '<div class="ds-head"><div class="ds-title"><i class="ds-no">06</i><h2>ABC 对练记录</h2></div>'
      + '<div class="type-chips"><span class="type-chip">通过 <b>' + abcPass + "</b> 次</span>" + (abcRows.length - abcPass ? '<span class="type-chip">未通过 <b>' + (abcRows.length - abcPass) + "</b> 次</span>" : "") + "</div></div>"
      + '<p class="ds-desc">每个「练 · ABC 对练」节点：1 组练习技术 + 1 道案例，A 表达方 → B 聆听方 → C 观察评判方各发言 1 次；满血 3 颗心，判不准确扣 1 心，扣光不通过；剩 1–3 心完成三幕即通过。不发宝箱 / 积分，只记入导学档案。</p>'
      + '<div class="table-wrap"><table class="grid"><thead><tr>'
      + "<th>完成时间</th><th>所属循环</th><th>练习组</th><th style=\"text-align:left\">案例</th><th>A 表达方</th><th>B 聆听方</th><th>C 观察评判方</th><th>剩余心数</th><th>结果</th>"
      + "</tr></thead><tbody>";
    if (!abcRows.length) html += '<tr><td colspan="9" class="hint" style="padding:24px 0">还没有 ABC 对练记录</td></tr>';
    abcRows.forEach(function (r) {
      function mark(role) {
        var hit = (r.rounds || []).filter(function (x) { return x.role === role; })[0];
        if (!hit) return '<span class="hint">未进行</span>';
        return hit.ok ? '<span class="tag tag-ok">准确</span>' : '<span class="tag tag-orange">不准确</span>';
      }
      html += "<tr><td>" + he(r.at) + "</td><td>" + he(r.loopCode) + "</td><td>" + he(r.groupName) + "</td>"
        + '<td style="text-align:left;white-space:normal;max-width:280px"><b>' + he(r.caseCode) + "</b> " + he(r.caseLine) + "</td>"
        + "<td>" + mark("A") + "</td><td>" + mark("B") + "</td><td>" + mark("C") + "</td>"
        + "<td>" + (r.passed ? '<span class="lr-stars" aria-label="剩余 ' + r.hearts + ' 颗心">' + Array(r.hearts + 1).join("♥") : '<span class="hint">0 / 3</span>') + "</span></td>"
        + '<td><span class="' + (r.passed ? "tag tag-ok" : "tag tag-orange") + '">' + (r.passed ? "通过" : "未通过") + "</span><br><span class=\"hint\">第 " + r.attempt + " 次</span></td></tr>";
    });
    html += "</tbody></table></div></section>";

    html += "</main></div></div>";
    document.getElementById("content").innerHTML = html;

    document.getElementById("lr-back").onclick = function () { lrState.studentId = null; renderLearningRecordPage(); };
    document.querySelectorAll("[data-lr-toggle]").forEach(function (btn) {
      btn.onclick = function () {
        var ci = btn.dataset.lrToggle;
        lrState.expanded[ci] = !lrState.expanded[ci];
        renderStudentDetail();
      };
    });
    document.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.onclick = function () {
        var target = document.getElementById(btn.dataset.jump);
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
    bindLrPager();
  }
  function statCard(label, value, sub) {
    return '<div class="stat-card"><span>' + he(label) + '</span><b>' + he(value) + "</b><small>" + he(sub) + "</small></div>";
  }

  global.AdminPager = {
    paginate: lrPaginate,
    html: lrPagerHtml,
    bind: bindLrPager,
    state: lrPager,
    sizes: LR_PAGE_SIZES
  };
  global.PING_BANK = PING_BANK;
  global.pingPickerHtml = pingPickerHtml;
  global.renderPingBankPage = renderPingBankPage;
  global.renderLearningRecordPage = renderLearningRecordPage;
  global._tutorAdminTest = function () { return { bank: PING_BANK, lr: LR }; };
})(window);
