/* 智能体工具管理 · 方案模拟（独立脚本 / 独立 localStorage，不影响现有 AI专区 工具管理、导学师内容配置与功能清单）
   菜单：6Q AI → 智能体工具管理
   维护工具本体的两类来源：
   - ontology：本体 + 资产 + 动作 → MCP，维护 MCP 接入信息并查看本体对象 / 动作 / MCP 工具
   - dify：维护 Dify 容器信息，并由后端用权限令牌拉取应用信息（原型内为模拟同步）
   回滚方式：删除本文件；在 index.html 移除本脚本引用；在 canvas.js 移除「智能体工具管理」菜单与 agent-tools 路由映射即可。 */
(function (global) {
  "use strict";

  var STORE_KEY = "tutor-admin-agent-tools-sim-v1";

  function nowText() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function he(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  var DEFAULTS = {
    version: "sim-0.1",
    tools: [
      {
        id: "at-xinhua",
        sort: 1,
        key: "xinhua",
        name: "心画测评",
        desc: "AI 专区 · 生成心画测评",
        type: "dify",
        status: "enabled",
        dify: {
          baseUrl: "https://dify.6q.local/v1",
          container: "6Q-AI / 心画测评容器",
          appId: "app-xinhua-001",
          apiKey: "app-xxxxxxxxxxxxxxxxxxxx-masked",
          appType: "workflow",
          version: "0.4.2"
        },
        info: { mode: "workflow", nodes: 12, model: "qwen-max", visibility: "仅授权应用" },
        lastSyncAt: "2026-12-17 10:20",
        syncStatus: "ok",
        lastSyncText: "拉取成功：workflow · 12 个节点",
        refs: [
          { module: "AI专区", text: "上架 · 2 积分/次 · 每次生成心画" },
          { module: "导学师", text: "未引用" }
        ]
      },
      {
        id: "at-think",
        sort: 2,
        key: "think",
        name: "6Q思维法",
        desc: "AI 专区 · 对话类智能体",
        type: "dify",
        status: "enabled",
        dify: {
          baseUrl: "https://dify.6q.local/v1",
          container: "6Q-AI / 对话容器",
          appId: "app-think-002",
          apiKey: "app-yyyyyyyyyyyyyyyyyyyy-masked",
          appType: "chatflow",
          version: "1.0.0"
        },
        info: { mode: "advanced-chat", nodes: 8, model: "deepseek-chat", visibility: "仅授权应用" },
        lastSyncAt: "2026-12-17 09:55",
        syncStatus: "ok",
        lastSyncText: "拉取成功：advanced-chat · 8 个节点",
        refs: [
          { module: "AI专区", text: "上架 · 2 积分/次 · 每次提问" },
          { module: "导学师", text: "未引用" }
        ]
      },
      {
        id: "at-emotion-onto",
        sort: 3,
        key: "emotion_ontology",
        name: "情绪与情境本体",
        desc: "本体 + 资产 + 动作 → MCP 工具",
        type: "ontology",
        status: "enabled",
        ontology: {
          ontologyId: "onto-emotion-v2",
          ontologyName: "6Q 情绪与情境本体",
          mcpEndpoint: "https://mcp.6q.local/ontology/emotion",
          transport: "streamable-http",
          authType: "bearer",
          token: "mcp_xxxxxxxxxxxxxxxx-masked",
          namespace: "emotion",
          version: "2.3.1"
        },
        objects: [
          { name: "情绪词", desc: "情绪词汇本体对象", props: 6 },
          { name: "情绪场景", desc: "亲子 / 夫妻等真实场景", props: 8 },
          { name: "情绪强度", desc: "强度分级与温度线", props: 4 }
        ],
        actions: [
          { name: "draw_emotion_card", desc: "按模式抽取情绪词 / 场景卡", input: "mode, count" },
          { name: "match_scene", desc: "按情绪词匹配练习场景", input: "wordId" },
          { name: "judge_emotion", desc: "判断回答是否命中情绪词", input: "text, wordId" }
        ],
        mcpTools: ["emotion.draw_card", "emotion.match_scene", "emotion.judge"],
        lastSyncAt: "2026-12-17 11:02",
        syncStatus: "ok",
        lastSyncText: "MCP 同步成功：3 个对象 · 3 个动作 · 3 个 MCP 工具",
        refs: [
          { module: "AI专区", text: "已调用（情绪词练习）" },
          { module: "导学师", text: "练节点已引用：情绪词 / 情绪场景" }
        ]
      },
      {
        id: "at-q26",
        sort: 4,
        key: "q26",
        name: "亲子互动26问",
        desc: "AI 专区 · 待解锁对话工具",
        type: "dify",
        status: "enabled",
        dify: {
          baseUrl: "https://dify.6q.local/v1",
          container: "6Q-AI / 对话容器",
          appId: "app-q26-004",
          apiKey: "app-zzzzzzzzzzzzzzzzzzzz-masked",
          appType: "chatflow",
          version: "0.1.0"
        },
        info: { mode: "advanced-chat", nodes: 10, model: "qwen-plus", visibility: "仅授权应用" },
        lastSyncAt: "2026-12-16 18:40",
        syncStatus: "warn",
        lastSyncText: "拉取失败：Dify 权限令牌已过期（模拟）",
        refs: [
          { module: "AI专区", text: "上架 · 未解锁 · 每次提问 2 积分" },
          { module: "导学师", text: "未引用" }
        ]
      },
      {
        id: "at-family-onto",
        sort: 5,
        key: "family_ontology",
        name: "家庭关系本体",
        desc: "本体 + 资产 + 动作 → MCP 工具（待接入）",
        type: "ontology",
        status: "disabled",
        ontology: {
          ontologyId: "onto-family-v1",
          ontologyName: "6Q 家庭关系本体",
          mcpEndpoint: "https://mcp.6q.local/ontology/family",
          transport: "sse",
          authType: "bearer",
          token: "mcp_yyyyyyyyyyyyyyyy-masked",
          namespace: "family",
          version: "1.0.0"
        },
        objects: [
          { name: "家庭成员", desc: "家庭关系角色与结构", props: 5 },
          { name: "关系事件", desc: "冲突 / 协作等家庭事件", props: 7 }
        ],
        actions: [
          { name: "query_relation", desc: "查询人物关系与互动模式", input: "memberId" }
        ],
        mcpTools: ["family.query_relation"],
        lastSyncAt: "—",
        syncStatus: "idle",
        lastSyncText: "尚未同步",
        refs: [
          { module: "AI专区", text: "未上架" },
          { module: "导学师", text: "未引用" }
        ]
      }
    ]
  };

  function readStore() {
    try {
      var raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || "null");
      if (raw && Array.isArray(raw.tools)) return raw;
    } catch (e) { /* ignore */ }
    return clone(DEFAULTS);
  }
  function writeStore(data) {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }
  var D = readStore();

  var state = { q: "", type: "", status: "", page: 1, pageSize: 10 };
  var toastEl = null;
  var toastTimer = null;

  function toast(msg, ok) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "ats-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.className = "ats-toast show" + (ok === false ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.className = "ats-toast"; }, 2200);
  }

  function ensureStyle() {
    if (document.getElementById("ats-style")) return;
    var style = document.createElement("style");
    style.id = "ats-style";
    style.textContent = [
      ".ats-page{display:grid;gap:16px;min-width:0}",
      ".ats-page .card{min-width:0}",
      ".ats-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}",
      ".ats-head h1{margin:0;font-size:16px;font-weight:600;color:rgba(0,0,0,.85)}",
      ".ats-sub{margin:4px 0 0;color:rgba(0,0,0,.45);font-size:13px;line-height:1.6}",
      ".ats-banner{margin-top:12px;padding:8px 12px;border-radius:2px;border:1px solid #ffe58f;background:#fffbe6;color:rgba(0,0,0,.65);font-size:13px;line-height:1.6}",
      ".ats-banner b{color:#ad6800}",
      ".ats-banner code{padding:0 4px;border-radius:2px;background:#fff;border:1px solid #d9d9d9;font-size:12px;color:#c41d7f}",
      ".ats-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:12px}",
      ".ats-stat{border:1px solid #f0f0f0;border-radius:2px;background:#fafafa;padding:12px 14px}",
      ".ats-stat small{display:block;color:rgba(0,0,0,.45);font-size:12px}",
      ".ats-stat b{display:block;margin-top:4px;font-size:22px;font-weight:600;color:rgba(0,0,0,.85)}",
      ".ats-stat em{display:block;margin-top:2px;font-style:normal;font-size:12px;color:rgba(0,0,0,.45)}",
      ".ats-filters{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:flex-end;margin-top:14px}",
      ".ats-filter{width:200px}",
      ".ats-filter>span{display:block;margin-bottom:6px;color:rgba(0,0,0,.85);font-size:13px}",
      ".ats-filter input,.ats-filter select{width:100%;height:32px;border:1px solid #d9d9d9;border-radius:2px;padding:4px 11px;font:inherit;font-size:14px;color:rgba(0,0,0,.65);background:#fff}",
      ".ats-actions{display:flex;gap:8px;flex-wrap:wrap}",
      ".ats-btn{height:32px;border:1px solid #d9d9d9;background:#fff;border-radius:2px;padding:0 15px;color:rgba(0,0,0,.65);cursor:pointer;font:inherit;font-size:14px}",
      ".ats-btn:hover{color:#1890ff;border-color:#1890ff}",
      ".ats-btn.primary{background:#1890ff;color:#fff;border-color:#1890ff}",
      ".ats-btn.primary:hover{background:#40a9ff;border-color:#40a9ff;color:#fff}",
      ".ats-btn.danger{color:#f5222d;border-color:#ffa39e}",
      ".ats-btn.sm{height:26px;padding:0 10px;font-size:12px}",
      ".ats-table-wrap{margin-top:16px;overflow:auto}",
      ".ats-table{width:100%;border-collapse:collapse;font-size:13px}",
      ".ats-table th{background:#fafafa;color:rgba(0,0,0,.85);font-weight:500;text-align:left;padding:10px 8px;border-bottom:1px solid #f0f0f0;white-space:nowrap}",
      ".ats-table td{padding:10px 8px;border-bottom:1px solid #f0f0f0;color:rgba(0,0,0,.65);vertical-align:top}",
      ".ats-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px}",
      ".ats-type{display:inline-block;padding:1px 7px;border-radius:2px;font-size:12px;font-weight:600;white-space:nowrap}",
      ".ats-type.ontology{background:#f9f0ff;border:1px solid #d3adf7;color:#531dab}",
      ".ats-type.dify{background:#e6f7ff;border:1px solid #91d5ff;color:#0958d9}",
      ".ats-tag{display:inline-block;margin:0 4px 4px 0;padding:0 6px;border-radius:2px;border:1px solid #d9d9d9;background:#fafafa;font-size:12px;white-space:nowrap}",
      ".ats-tag.ok{background:#f6ffed;border-color:#b7eb8f;color:#389e0d}",
      ".ats-tag.warn{background:#fffbe6;border-color:#ffe58f;color:#d48806}",
      ".ats-tag.err{background:#fff1f0;border-color:#ffa39e;color:#cf1322}",
      ".ats-tag.off{background:#f5f5f5;border-color:#d9d9d9;color:#8c8c8c}",
      ".ats-tag.ai{background:#e6f7ff;border-color:#91d5ff;color:#0958d9}",
      ".ats-tag.tutor{background:#f6ffed;border-color:#b7eb8f;color:#389e0d}",
      ".ats-subtext{display:block;margin-top:3px;color:rgba(0,0,0,.45);font-size:12px;line-height:1.5}",
      ".ats-ops{display:flex;gap:10px;flex-wrap:wrap}",
      ".ats-link{border:0;background:transparent;color:#1890ff;cursor:pointer;padding:0;font:inherit;font-size:12px}",
      ".ats-link:hover{color:#40a9ff}",
      ".ats-link.danger{color:#f5222d}",
      ".ats-link:disabled{color:#bfbfbf;cursor:not-allowed}",
      ".ats-pager{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:12px;font-size:12px;color:rgba(0,0,0,.45)}",
      ".ats-confirm-mask{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}",
      ".ats-confirm{width:360px;max-width:calc(100vw - 32px);background:#fff;border-radius:2px;padding:18px 20px;box-shadow:0 6px 16px rgba(0,0,0,.12)}",
      ".ats-confirm h3{margin:0 0 8px;font-size:15px;font-weight:600;color:rgba(0,0,0,.85)}",
      ".ats-confirm p{margin:0;color:rgba(0,0,0,.65);font-size:13px;line-height:1.6}",
      ".ats-confirm .foot{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}",
      ".ats-modal{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:51;width:620px;max-width:calc(100vw - 32px);max-height:calc(100vh - 64px);display:flex;flex-direction:column;background:#fff;border-radius:2px;box-shadow:0 6px 16px rgba(0,0,0,.12),0 3px 6px -4px rgba(0,0,0,.12)}",
      ".ats-modal.wide{width:820px}",
      ".ats-modal-mask{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.45)}",
      ".ats-modal-head{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #f0f0f0}",
      ".ats-modal-head h3{margin:0;font-size:15px;font-weight:500;color:rgba(0,0,0,.85)}",
      ".ats-modal-x{border:0;background:transparent;font-size:18px;cursor:pointer;color:rgba(0,0,0,.45)}",
      ".ats-modal-body{padding:16px 20px;overflow:auto}",
      ".ats-modal-foot{display:flex;justify-content:flex-end;gap:8px;padding:10px 16px;border-top:1px solid #f0f0f0}",
      ".ats-form-row{display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #f5f5f5}",
      ".ats-form-row:last-child{border-bottom:0}",
      ".ats-form-row label{flex:none;width:128px;margin:0;font-size:13px;color:rgba(0,0,0,.85);padding-top:6px}",
      ".ats-form-row label em{font-style:normal;color:#f5222d;margin-right:2px}",
      ".ats-form-control{flex:1;min-width:0}",
      ".ats-form-control input,.ats-form-control select,.ats-form-control textarea{width:100%;border:1px solid #d9d9d9;border-radius:2px;padding:5px 10px;font:inherit;font-size:13px;color:rgba(0,0,0,.65)}",
      ".ats-form-control input,.ats-form-control select{height:32px}",
      ".ats-form-control textarea{min-height:62px}",
      ".ats-hint{margin:4px 0 0;color:rgba(0,0,0,.45);font-size:12px;line-height:1.5}",
      ".ats-sec-title{margin:16px 0 8px;font-size:13px;font-weight:600;color:rgba(0,0,0,.85)}",
      ".ats-kv{width:100%;border-collapse:collapse;font-size:13px}",
      ".ats-kv th{width:130px;text-align:left;font-weight:400;color:rgba(0,0,0,.45);padding:6px 8px;border-bottom:1px solid #f5f5f5;vertical-align:top}",
      ".ats-kv td{padding:6px 8px;border-bottom:1px solid #f5f5f5;color:rgba(0,0,0,.65)}",
      ".ats-mini-table{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}",
      ".ats-mini-table th{background:#fafafa;color:rgba(0,0,0,.85);font-weight:500;text-align:left;padding:7px 8px;border-bottom:1px solid #f0f0f0}",
      ".ats-mini-table td{padding:7px 8px;border-bottom:1px solid #f0f0f0;color:rgba(0,0,0,.65);vertical-align:top}",
      ".ats-empty{text-align:center!important;color:rgba(0,0,0,.45)!important;padding:28px 0!important}",
      ".ats-toast{position:fixed;left:50%;top:24px;z-index:70;transform:translate(-50%,-8px);padding:8px 16px;border-radius:4px;background:#fff;border:1px solid #b7eb8f;box-shadow:0 6px 16px rgba(0,0,0,.12);color:rgba(0,0,0,.85);font-size:13px;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease}",
      ".ats-toast.show{opacity:1;transform:translate(-50%,0)}",
      ".ats-toast.err{border-color:#ffa39e}",
      "@media(max-width:1180px){.ats-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function typeLabel(t) { return t === "ontology" ? "Ontology" : "Dify"; }
  function sourceSummary(t) {
    if (t.type === "ontology") {
      var o = t.ontology || {};
      return '<span class="ats-mono">' + he(o.ontologyId || "—") + '</span><span class="ats-subtext">MCP：' + he(o.mcpEndpoint || "未配置") + " · " + he(o.transport || "") + "</span>"
        + '<span class="ats-subtext">对象 ' + (t.objects || []).length + " 个 · 动作 " + (t.actions || []).length + " 个 · MCP 工具 " + (t.mcpTools || []).length + " 个</span>";
    }
    var d = t.dify || {};
    return '<span class="ats-mono">' + he(d.appId || "—") + '</span><span class="ats-subtext">' + he(d.container || "—") + " · " + he(d.appType || "—") + " " + he(d.version || "") + "</span>"
      + '<span class="ats-subtext">Dify 地址：' + he(d.baseUrl || "—") + "</span>";
  }
  function syncBadge(t) {
    if (t.syncStatus === "warn") return '<span class="ats-tag warn">同步异常</span>';
    if (t.syncStatus === "idle") return '<span class="ats-tag off">未同步</span>';
    return '<span class="ats-tag ok">已同步</span>';
  }
  function refsHtml(t) {
    var refs = t.refs || [];
    if (!refs.length) return '<span class="ats-tag off">未引用</span>';
    return refs.map(function (r) {
      var cls = r.module === "导学师" ? "tutor" : "ai";
      return '<span class="ats-tag ' + cls + '">' + he(r.module) + "：" + he(r.text) + "</span>";
    }).join("");
  }

  function filtered() {
    return D.tools.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }).filter(function (t) {
      if (state.type && t.type !== state.type) return false;
      if (state.status && t.status !== state.status) return false;
      if (state.q) {
        var k = (t.name + " " + t.key + " " + (t.desc || "") + " " + (t.ontology ? t.ontology.ontologyId : "") + " " + (t.dify ? t.dify.appId : "")).toLowerCase();
        if (k.indexOf(state.q.toLowerCase()) < 0) return false;
      }
      return true;
    });
  }

  function renderPage() {
    ensureStyle();
    var rowsAll = D.tools || [];
    var onto = rowsAll.filter(function (t) { return t.type === "ontology"; }).length;
    var dify = rowsAll.filter(function (t) { return t.type === "dify"; }).length;
    var enabled = rowsAll.filter(function (t) { return t.status === "enabled"; }).length;
    var bad = rowsAll.filter(function (t) { return t.syncStatus === "warn" || t.syncStatus === "idle"; }).length;

    var rows = filtered();
    var totalPages = Math.max(1, Math.ceil(rows.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * state.pageSize;
    var pageRows = rows.slice(start, start + state.pageSize);

    var body = pageRows.map(function (t) {
      var enabledOn = t.status !== "disabled";
      return "<tr>"
        + "<td>" + (t.sort || "") + "</td>"
        + '<td><b>' + he(t.name) + '</b><span class="ats-subtext">' + he(t.desc || "") + '</span><span class="ats-subtext">标识 <span class="ats-mono">' + he(t.key) + "</span></span></td>"
        + '<td><span class="ats-type ' + t.type + '">' + typeLabel(t.type) + "</span></td>"
        + "<td>" + sourceSummary(t) + "</td>"
        + '<td>' + (enabledOn ? '<span class="ats-tag ok">启用</span>' : '<span class="ats-tag off">停用</span>') + "</td>"
        + "<td>" + syncBadge(t) + '<span class="ats-subtext">最近同步：' + he(t.lastSyncAt || "—") + "</span><span class=\"ats-subtext\">" + he(t.lastSyncText || "") + "</span></td>"
        + "<td>" + refsHtml(t) + "</td>"
        + '<td><div class="ats-ops">'
          + '<button type="button" class="ats-link" data-ats-act="detail" data-id="' + he(t.id) + '">查看详情</button>'
          + '<button type="button" class="ats-link" data-ats-act="sync" data-id="' + he(t.id) + '">同步信息</button>'
          + '<button type="button" class="ats-link" data-ats-act="edit" data-id="' + he(t.id) + '">编辑</button>'
          + '<button type="button" class="ats-link" data-ats-act="toggle" data-id="' + he(t.id) + '">' + (enabledOn ? "停用" : "启用") + "</button>"
          + '<button type="button" class="ats-link danger" data-ats-act="del" data-id="' + he(t.id) + '">删除</button>'
        + "</div></td>"
        + "</tr>";
    }).join("");

    var html = '<div class="pad"><div class="ats-page">'
      + '<div class="card">'
        + '<div class="ats-head"><div><h1>智能体工具管理</h1>'
        + '<p class="ats-sub">统一维护工具本身（来源类型、本体 / MCP 信息、Dify 容器与应用信息）。<b>工具本身的定价、上下架、解锁、扣费时机等模块特性不在这里维护</b>：AI专区 与 导学师 各自维护本模块内的配置并引用这里的工具。</p></div>'
        + '<div class="ats-actions">'
          + '<button type="button" class="ats-btn" data-ats-act="reset">恢复演示数据</button>'
          + '<button type="button" class="ats-btn" data-ats-act="sync-all">同步全部</button>'
          + '<button type="button" class="ats-btn primary" data-ats-act="add">+ 新增工具</button>'
        + "</div></div>"
        + '<div class="ats-banner"><b>方案模拟（随时可回滚）</b>：入口模拟放在 6Q AI 左侧菜单「智能体工具管理」；数据独立存于 <code>localStorage["' + STORE_KEY + '"]</code>，不改现有 AI专区工具管理、导学师内容配置与功能清单。回滚：删除 <code>agent-tool-admin.js</code> 并移除菜单 / 脚本引用即可。</div>'
        + '<div class="ats-stats">'
          + '<div class="ats-stat"><small>工具总数</small><b>' + rowsAll.length + "</b><em>已启用 " + enabled + " 个</em></div>"
          + '<div class="ats-stat"><small>Ontology（本体 + MCP）</small><b>' + onto + "</b><em>维护本体、对象、动作与 MCP</em></div>"
          + '<div class="ats-stat"><small>Dify（容器 + 应用）</small><b>' + dify + "</b><em>后端令牌拉取应用信息</em></div>"
          + '<div class="ats-stat"><small>同步异常 / 未同步</small><b>' + bad + "</b><em>需关注令牌或接入配置</em></div>"
          + '<div class="ats-stat"><small>本页展示</small><b>' + rows.length + "</b><em>筛选后的工具数</em></div>"
        + "</div>"
        + '<div class="ats-filters">'
          + '<div class="ats-filter"><span>工具名称 / 标识</span><input id="ats-q" placeholder="搜索名称 / 标识 / 本体ID / AppID" value="' + he(state.q) + '"></div>'
          + '<div class="ats-filter" style="width:160px"><span>来源类型</span><select id="ats-type"><option value="">全部</option><option value="ontology"' + (state.type === "ontology" ? " selected" : "") + '>Ontology</option><option value="dify"' + (state.type === "dify" ? " selected" : "") + '>Dify</option></select></div>'
          + '<div class="ats-filter" style="width:140px"><span>状态</span><select id="ats-status"><option value="">全部</option><option value="enabled"' + (state.status === "enabled" ? " selected" : "") + '>启用</option><option value="disabled"' + (state.status === "disabled" ? " selected" : "") + '>停用</option></select></div>'
          + '<div class="ats-actions"><button type="button" class="ats-btn primary" data-ats-act="search">查询</button><button type="button" class="ats-btn" data-ats-act="clear">重置</button></div>'
        + "</div>"
        + '<div class="ats-table-wrap"><table class="ats-table"><thead><tr>'
          + "<th>排序</th><th>工具（本体）</th><th>来源类型</th><th>接入信息</th><th>状态</th><th>同步信息</th><th>模块引用（只读示意）</th><th>操作</th>"
        + "</tr></thead><tbody>" + (body || '<tr><td colspan="8" class="ats-empty">没有符合条件的工具</td></tr>') + "</tbody></table></div>"
        + '<div class="ats-pager"><span>共 ' + rows.length + " 条 · 第 " + state.page + " / " + totalPages + ' 页</span>'
          + '<button type="button" class="ats-btn sm" data-ats-act="prev"' + (state.page <= 1 ? " disabled" : "") + '>上一页</button>'
          + '<button type="button" class="ats-btn sm" data-ats-act="next"' + (state.page >= totalPages ? " disabled" : "") + '>下一页</button></div>'
      + "</div>"
    + "</div></div>";
    global.document.getElementById("content").innerHTML = html;

    var content = global.document.getElementById("content");
    content.querySelectorAll("[data-ats-act]").forEach(function (btn) {
      btn.onclick = function () { onAction(btn.getAttribute("data-ats-act"), btn.getAttribute("data-id")); };
    });
    var qEl = global.document.getElementById("ats-q");
    if (qEl) qEl.onkeydown = function (e) { if (e.key === "Enter") { state.q = qEl.value.trim(); state.page = 1; renderPage(); } };
  }

  function findTool(id) { return (D.tools || []).filter(function (t) { return t.id === id; })[0] || null; }
  function persist() { writeStore(D); }

  function onAction(act, id) {
    if (act === "search") {
      state.q = (document.getElementById("ats-q").value || "").trim();
      state.type = document.getElementById("ats-type").value;
      state.status = document.getElementById("ats-status").value;
      state.page = 1;
      renderPage();
      return;
    }
    if (act === "clear") {
      state.q = ""; state.type = ""; state.status = ""; state.page = 1;
      renderPage();
      return;
    }
    if (act === "prev") { if (state.page > 1) { state.page -= 1; renderPage(); } return; }
    if (act === "next") { state.page += 1; renderPage(); return; }
    if (act === "add") { openEditor(null); return; }
    if (act === "reset") {
      confirmBox("恢复演示数据", "将清空本模拟页的本地修改并恢复默认 5 个演示工具？不影响现有业务数据。", "恢复", function () {
        D = clone(DEFAULTS); persist(); toast("已恢复演示数据"); renderPage();
      });
      return;
    }
    if (act === "sync-all") {
      var changed = 0;
      (D.tools || []).forEach(function (t) { if (t.status !== "disabled") { doSync(t, true); changed += 1; } });
      persist(); toast("已模拟同步 " + changed + " 个工具信息"); renderPage();
      return;
    }
    var t = findTool(id);
    if (!t) return;
    if (act === "detail") { openDetail(t); return; }
    if (act === "sync") { doSync(t, false); persist(); toast("已同步：" + t.name); renderPage(); return; }
    if (act === "edit") { openEditor(t); return; }
    if (act === "toggle") {
      t.status = t.status === "disabled" ? "enabled" : "disabled";
      persist(); toast((t.status === "enabled" ? "已启用：" : "已停用：") + t.name); renderPage();
      return;
    }
    if (act === "del") {
      confirmBox("删除工具", "确认删除「" + t.name + "」？删除后 AI专区 / 导学师 的模块引用需要重新绑定（模拟数据可随时恢复）。", "删除", function () {
        D.tools = D.tools.filter(function (x) { return x.id !== t.id; });
        persist(); toast("已删除：" + t.name); renderPage();
      });
      return;
    }
  }

  function doSync(t, silent) {
    t.lastSyncAt = nowText();
    if (t.type === "ontology") {
      t.syncStatus = "ok";
      t.lastSyncText = "MCP 同步成功：" + (t.objects || []).length + " 个对象 · " + (t.actions || []).length + " 个动作 · " + (t.mcpTools || []).length + " 个 MCP 工具";
    } else {
      t.syncStatus = "ok";
      var info = t.info || {};
      t.lastSyncText = "拉取成功：" + (info.mode || (t.dify && t.dify.appType) || "应用") + " · " + (info.nodes || 0) + " 个节点";
    }
    if (!silent) { /* caller handles toast */ }
  }

  function closeModal() {
    var m = document.getElementById("ats-modal-root");
    if (m) m.remove();
  }
  function modalShell(title, body, wide) {
    var root = document.getElementById("ats-modal-root");
    if (root) root.remove();
    root = document.createElement("div");
    root.id = "ats-modal-root";
    root.innerHTML = '<div class="ats-modal-mask" data-ats-close="1"></div>'
      + '<div class="ats-modal' + (wide ? " wide" : "") + '">'
      + '<div class="ats-modal-head"><h3>' + he(title) + '</h3><button type="button" class="ats-modal-x" data-ats-close="1">×</button></div>'
      + '<div class="ats-modal-body">' + body + "</div></div>";
    document.body.appendChild(root);
    root.querySelectorAll("[data-ats-close]").forEach(function (x) { x.onclick = closeModal; });
    return root;
  }
  function confirmBox(title, text, okText, onOk) {
    var root = document.createElement("div");
    root.innerHTML = '<div class="ats-confirm-mask"><div class="ats-confirm"><h3>' + he(title) + "</h3><p>" + he(text) + '</p><div class="foot"><button type="button" class="ats-btn" data-c="no">取消</button><button type="button" class="ats-btn danger" data-c="yes">' + he(okText) + "</button></div></div></div>";
    document.body.appendChild(root);
    root.querySelector('[data-c="no"]').onclick = function () { root.remove(); };
    root.querySelector('[data-c="yes"]').onclick = function () { root.remove(); onOk(); };
    root.querySelector(".ats-confirm-mask").onclick = function (e) { if (e.target === this) root.remove(); };
  }

  function detailHtml(t) {
    var src = t.type === "ontology" ? (t.ontology || {}) : (t.dify || {});
    var html = "";
    html += '<table class="ats-kv">';
    html += '<tr><th>工具名称</th><td><b>' + he(t.name) + "</b> " + (t.status === "disabled" ? '<span class="ats-tag off">停用</span>' : '<span class="ats-tag ok">启用</span>') + "</td></tr>";
    html += '<tr><th>工具标识</th><td><span class="ats-mono">' + he(t.key) + "</span></td></tr>";
    html += '<tr><th>来源类型</th><td><span class="ats-type ' + t.type + '">' + typeLabel(t.type) + "</span></td></tr>";
    html += "<tr><th>说明</th><td>" + he(t.desc || "—") + "</td></tr>";
    if (t.type === "ontology") {
      html += '<tr><th>本体 ID / 名称</th><td><span class="ats-mono">' + he(src.ontologyId || "—") + "</span> · " + he(src.ontologyName || "—") + "</td></tr>";
      html += "<tr><th>版本</th><td>" + he(src.version || "—") + "</td></tr>";
      html += '<tr><th>MCP 地址</th><td><span class="ats-mono">' + he(src.mcpEndpoint || "—") + "</span></td></tr>";
      html += "<tr><th>传输方式</th><td>" + he(src.transport || "—") + " · 命名空间 " + he(src.namespace || "—") + "</td></tr>";
      html += "<tr><th>鉴权方式</th><td>" + he(src.authType || "—") + " · 令牌 " + he(src.token || "—") + "（已脱敏）</td></tr>";
    } else {
      html += '<tr><th>Dify 地址</th><td><span class="ats-mono">' + he(src.baseUrl || "—") + "</span></td></tr>";
      html += "<tr><th>容器 / 工作空间</th><td>" + he(src.container || "—") + "</td></tr>";
      html += '<tr><th>App ID</th><td><span class="ats-mono">' + he(src.appId || "—") + "</span></td></tr>";
      html += "<tr><th>权限令牌</th><td>" + he(src.apiKey || "—") + "（已脱敏；正式版由后端保存并代理拉取）</td></tr>";
      html += "<tr><th>应用类型 / 版本</th><td>" + he(src.appType || "—") + " · " + he(src.version || "—") + "</td></tr>";
    }
    html += "<tr><th>最近同步</th><td>" + syncBadge(t) + " " + he(t.lastSyncAt || "—") + " · " + he(t.lastSyncText || "") + "</td></tr>";
    html += '<tr><th>对应入口（只读）</th><td>' + refsHtml(t) + ' <span class="ats-subtext">模块内定价、上架、解锁、扣费时机由 AI专区 / 导学师 各自维护，不在工具本体里。</span></td></tr>';
    html += "</table>";

    if (t.type === "ontology") {
      html += '<div class="ats-sec-title">本体基础信息 · 对接 MCP 后可读取的对象（' + (t.objects || []).length + "）</div>";
      html += '<table class="ats-mini-table"><thead><tr><th>对象</th><th>说明</th><th>属性数</th></tr></thead><tbody>'
        + (t.objects || []).map(function (o) { return '<tr><td class="ats-mono">' + he(o.name) + "</td><td>" + he(o.desc) + "</td><td>" + o.props + "</td></tr>"; }).join("")
        + "</tbody></table>";
      html += '<div class="ats-sec-title">本体动作（' + (t.actions || []).length + "）</div>";
      html += '<table class="ats-mini-table"><thead><tr><th>动作</th><th>说明</th><th>入参</th></tr></thead><tbody>'
        + (t.actions || []).map(function (a) { return '<tr><td class="ats-mono">' + he(a.name) + "</td><td>" + he(a.desc) + '</td><td class="ats-mono">' + he(a.input) + "</td></tr>"; }).join("")
        + "</tbody></table>";
      html += '<div class="ats-sec-title">MCP 工具映射（' + (t.mcpTools || []).length + "）</div>";
      html += "<div>" + (t.mcpTools || []).map(function (m) { return '<span class="ats-tag">' + he(m) + "</span>"; }).join("") + "</div>";
      html += '<p class="ats-hint">实现说明：正式版由后端通过 MCP（Streamable HTTP / SSE）按命名空间与令牌读取 tools/list、resources/list，缓存对象与动作快照；本体版本变化时重新同步并保留快照。浏览器直连 MCP 会有 CORS / 令牌泄露风险，建议后端代理。</p>';
    } else {
      var info = t.info || {};
      html += '<div class="ats-sec-title">Dify 容器 / 应用信息（由后端令牌拉取）</div>';
      html += '<table class="ats-mini-table"><thead><tr><th>字段</th><th>值</th></tr></thead><tbody>'
        + "<tr><td>应用模式</td><td>" + he(info.mode || (t.dify && t.dify.appType) || "—") + "</td></tr>"
        + "<tr><td>工作流节点数</td><td>" + he(info.nodes || "—") + "</td></tr>"
        + "<tr><td>使用的模型</td><td>" + he(info.model || "—") + "</td></tr>"
        + "<tr><td>可见范围</td><td>" + he(info.visibility || "—") + "</td></tr>"
        + "</tbody></table>";
      html += '<p class="ats-hint">实现说明：正式版由后端保存 Dify 地址、App ID 与 API Key（加密），通过后端代理调用 Dify 接口（如 /info、/parameters）拉取容器与应用信息，前端只展示脱敏后的摘要；不要在浏览器端直接携带令牌请求 Dify。</p>';
    }
    return html;
  }

  function openDetail(t) {
    var root = modalShell("工具详情 · " + t.name, detailHtml(t), true);
    var foot = document.createElement("div");
    foot.className = "ats-modal-foot";
    foot.innerHTML = '<button type="button" class="ats-btn" id="ats-detail-sync">同步信息</button><button type="button" class="ats-btn primary" id="ats-detail-ok">关闭</button>';
    root.querySelector(".ats-modal").appendChild(foot);
    foot.querySelector("#ats-detail-ok").onclick = closeModal;
    foot.querySelector("#ats-detail-sync").onclick = function () {
      doSync(t, false); persist(); toast("已同步：" + t.name);
      closeModal(); renderPage();
    };
  }

  function fieldRow(label, control, hint, required) {
    return '<div class="ats-form-row"><label>' + (required ? "<em>*</em>" : "") + he(label) + '</label><div class="ats-form-control">' + control + (hint ? '<p class="ats-hint">' + he(hint) + "</p>" : "") + "</div></div>";
  }

  function openEditor(tool) {
    var t = tool ? clone(tool) : {
      id: "", sort: (D.tools || []).length + 1, key: "", name: "", desc: "", type: "ontology", status: "enabled",
      ontology: { ontologyId: "", ontologyName: "", mcpEndpoint: "", transport: "streamable-http", authType: "bearer", token: "", namespace: "", version: "" },
      objects: [], actions: [], mcpTools: [], dify: { baseUrl: "", container: "", appId: "", apiKey: "", appType: "chatflow", version: "" },
      info: {}, lastSyncAt: "—", syncStatus: "idle", lastSyncText: "尚未同步",
      refs: [{ module: "AI专区", text: "未上架" }, { module: "导学师", text: "未引用" }]
    };
    if (!t.ontology) t.ontology = { ontologyId: "", ontologyName: "", mcpEndpoint: "", transport: "streamable-http", authType: "bearer", token: "", namespace: "", version: "" };
    if (!t.dify) t.dify = { baseUrl: "", container: "", appId: "", apiKey: "", appType: "chatflow", version: "" };
    var isEdit = !!tool;

    var base = ""
      + fieldRow("工具名称", '<input id="ats-f-name" maxlength="20" value="' + he(t.name) + '">', "", true)
      + fieldRow("工具标识", '<input id="ats-f-key" value="' + he(t.key) + '"' + (isEdit ? " disabled" : "") + ' placeholder="例如 emotion_ontology">', "稳定标识，供 AI专区 / 导学师 引用；创建后不可修改。", true)
      + fieldRow("来源类型", '<select id="ats-f-type"><option value="ontology"' + (t.type === "ontology" ? " selected" : "") + '>ontology（本体 + 资产 + 动作 → MCP）</option><option value="dify"' + (t.type === "dify" ? " selected" : "") + '>dify（Dify 容器 / 应用）</option></select>', "类型决定下方需要维护的接入字段。", true)
      + fieldRow("说明", '<textarea id="ats-f-desc" rows="2">' + he(t.desc || "") + "</textarea>")
      + fieldRow("排序", '<input id="ats-f-sort" type="number" min="1" step="1" value="' + (t.sort || 1) + '">')
      + fieldRow("状态", '<select id="ats-f-status"><option value="enabled"' + (t.status !== "disabled" ? " selected" : "") + '>启用</option><option value="disabled"' + (t.status === "disabled" ? " selected" : "") + ">停用</option></select>");

    var onto = '<div id="ats-sec-ontology" style="display:' + (t.type === "ontology" ? "block" : "none") + '">'
      + '<div class="ats-sec-title">Ontology · 本体与 MCP 维护</div>'
      + fieldRow("本体 ID", '<input id="ats-o-id" value="' + he(t.ontology.ontologyId || "") + '" placeholder="例如 onto-emotion-v2">')
      + fieldRow("本体名称", '<input id="ats-o-name" value="' + he(t.ontology.ontologyName || "") + '">')
      + fieldRow("MCP 地址", '<input id="ats-o-endpoint" value="' + he(t.ontology.mcpEndpoint || "") + '" placeholder="https://mcp.6q.local/ontology/xxx">', "正式版由后端代理访问，前端只保存配置与展示同步结果。")
      + fieldRow("传输方式", '<select id="ats-o-transport"><option value="streamable-http"' + (t.ontology.transport === "streamable-http" ? " selected" : "") + '>streamable-http</option><option value="sse"' + (t.ontology.transport === "sse" ? " selected" : "") + ">sse</option></select>")
      + fieldRow("鉴权方式", '<select id="ats-o-auth"><option value="bearer"' + (t.ontology.authType === "bearer" ? " selected" : "") + '>Bearer Token</option><option value="none"' + (t.ontology.authType === "none" ? " selected" : "") + ">无鉴权</option></select>")
      + fieldRow("访问令牌", '<input id="ats-o-token" value="' + he(t.ontology.token || "") + '" placeholder="脱敏展示，正式版加密存后端">')
      + fieldRow("命名空间 / 版本", '<div style="display:flex;gap:8px"><input id="ats-o-ns" placeholder="命名空间" style="flex:1" value="' + he(t.ontology.namespace || "") + '"><input id="ats-o-ver" placeholder="版本" style="width:120px" value="' + he(t.ontology.version || "") + '"></div>')
      + "</div>";

    var dify = '<div id="ats-sec-dify" style="display:' + (t.type === "dify" ? "block" : "none") + '">'
      + '<div class="ats-sec-title">Dify · 容器与应用维护</div>'
      + fieldRow("Dify 地址", '<input id="ats-d-url" value="' + he(t.dify.baseUrl || "") + '" placeholder="https://dify.6q.local/v1">')
      + fieldRow("容器 / 工作空间", '<input id="ats-d-container" value="' + he(t.dify.container || "") + '" placeholder="例如 6Q-AI / 对话容器">')
      + fieldRow("App ID", '<input id="ats-d-appid" value="' + he(t.dify.appId || "") + '">')
      + fieldRow("API Key（权限令牌）", '<input id="ats-d-key" value="' + he(t.dify.apiKey || "") + '" placeholder="脱敏展示，正式版加密存后端">', "由后端保存并通过后端代理调用 Dify 拉取容器 / 应用信息。")
      + fieldRow("应用类型", '<select id="ats-d-apptype"><option value="chatflow"' + (t.dify.appType === "chatflow" ? " selected" : "") + '>chatflow</option><option value="workflow"' + (t.dify.appType === "workflow" ? " selected" : "") + '>workflow</option><option value="agent-chat"' + (t.dify.appType === "agent-chat" ? " selected" : "") + '>agent-chat</option><option value="completion"' + (t.dify.appType === "completion" ? " selected" : "") + ">completion</option></select>")
      + fieldRow("版本", '<input id="ats-d-ver" value="' + he(t.dify.version || "") + '">')
      + "</div>";

    var html = base + onto + dify + '<p class="ats-hint">范围约束：这里只维护工具本体与接入。AI专区 的工具上架 / 解锁 / 积分单价 / 每日上限 / 未解锁文案，以及 导学师 的练节点引用 / 题库绑定等，在各自模块里维护，不写进工具本体。</p>';

    var root = modalShell((isEdit ? "编辑工具 · " : "新增工具 · ") + (t.name || "未命名"), html, true);
    var foot = document.createElement("div");
    foot.className = "ats-modal-foot";
    foot.innerHTML = '<button type="button" class="ats-btn" data-ats-close="1">取消</button><button type="button" class="ats-btn primary" id="ats-save">保存</button>';
    root.querySelector(".ats-modal").appendChild(foot);
    foot.querySelector("[data-ats-close]").onclick = closeModal;

    var typeSel = root.querySelector("#ats-f-type");
    typeSel.onchange = function () {
      var v = typeSel.value;
      root.querySelector("#ats-sec-ontology").style.display = v === "ontology" ? "block" : "none";
      root.querySelector("#ats-sec-dify").style.display = v === "dify" ? "block" : "none";
    };

    root.querySelector("#ats-save").onclick = function () {
      var name = root.querySelector("#ats-f-name").value.trim();
      var key = root.querySelector("#ats-f-key").value.trim();
      var type = typeSel.value;
      var sort = Number(root.querySelector("#ats-f-sort").value);
      if (!name) { toast("请填写工具名称", false); return; }
      if (!key) { toast("请填写工具标识", false); return; }
      if (!(sort >= 1) || Math.floor(sort) !== sort) { toast("排序需为从 1 开始的正整数", false); return; }
      if (!isEdit && (D.tools || []).some(function (x) { return x.key === key; })) { toast("工具标识已存在", false); return; }

      var out = t;
      out.name = name;
      out.key = isEdit ? t.key : key;
      out.type = type;
      out.desc = root.querySelector("#ats-f-desc").value.trim();
      out.sort = sort;
      out.status = root.querySelector("#ats-f-status").value;
      if (type === "ontology") {
        out.ontology = {
          ontologyId: root.querySelector("#ats-o-id").value.trim(),
          ontologyName: root.querySelector("#ats-o-name").value.trim(),
          mcpEndpoint: root.querySelector("#ats-o-endpoint").value.trim(),
          transport: root.querySelector("#ats-o-transport").value,
          authType: root.querySelector("#ats-o-auth").value,
          token: root.querySelector("#ats-o-token").value.trim(),
          namespace: root.querySelector("#ats-o-ns").value.trim(),
          version: root.querySelector("#ats-o-ver").value.trim()
        };
        if (!out.ontology.ontologyId) { toast("请填写本体 ID", false); return; }
        if (!out.ontology.mcpEndpoint) { toast("请填写 MCP 地址", false); return; }
        if (!out.objects) out.objects = [];
        if (!out.actions) out.actions = [];
        if (!out.mcpTools) out.mcpTools = [];
      } else {
        out.dify = {
          baseUrl: root.querySelector("#ats-d-url").value.trim(),
          container: root.querySelector("#ats-d-container").value.trim(),
          appId: root.querySelector("#ats-d-appid").value.trim(),
          apiKey: root.querySelector("#ats-d-key").value.trim(),
          appType: root.querySelector("#ats-d-apptype").value,
          version: root.querySelector("#ats-d-ver").value.trim()
        };
        if (!out.dify.baseUrl) { toast("请填写 Dify 地址", false); return; }
        if (!out.dify.appId) { toast("请填写 App ID", false); return; }
        if (!out.info) out.info = { mode: out.dify.appType, nodes: 0, model: "—", visibility: "仅授权应用" };
      }
      if (!isEdit) {
        out.id = "at-" + Date.now();
        out.lastSyncAt = "—";
        out.syncStatus = "idle";
        out.lastSyncText = "尚未同步";
        out.refs = [{ module: "AI专区", text: "未上架" }, { module: "导学师", text: "未引用" }];
        D.tools.push(out);
      } else {
        var idx = (D.tools || []).findIndex(function (x) { return x.id === out.id; });
        if (idx >= 0) D.tools[idx] = out;
      }
      persist();
      closeModal();
      toast((isEdit ? "已保存：" : "已新增：") + out.name);
      renderPage();
    };
  }

  global.AGENT_TOOL_PAGES = {
    "agent-tools": {
      title: "智能体工具管理",
      render: function () { return renderPage(); },
      bind: function () { /* delegated in renderPage */ }
    }
  };
  global.AGENT_TOOL_SIM = {
    storeKey: STORE_KEY,
    pages: global.AGENT_TOOL_PAGES,
    reset: function () { D = clone(DEFAULTS); persist(); }
  };
})(window);
