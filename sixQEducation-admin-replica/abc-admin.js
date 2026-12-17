/* 6Q AI → 导学师 → 练题库（ABC 对练）
   管理 ABC 对练案例与四组练习技术判定维度（判定维度 / 合格关键词 / 不合格关键词 / 角色提示）。
   演示数据写 localStorage；学员端原型使用 6q-tutor-app/abc-data.js 内置数据（正式版由题库接口下发）。 */
(function (global) {
  "use strict";

  function he(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var CASES_KEY = "tutor-admin-abc-cases-v1";
  var GROUPS_KEY = "tutor-admin-abc-groups-v1";

  var GROUP_SEED = [
    {
      id: "listen4", name: "聆听四步", tagline: "先处理心情，再处理事情", status: "启用", sort: 1,
      source: "依据 D2 P59、D3 P15；聆听六层 D3 P4-6；5 适合 8 不适合 D3 P16",
      dims: [
        { no: "①", name: "先处理心情", ok: "对方情绪词被说出且对方答「是」，温度线下降", bad: "先讲道理、先处理事情" },
        { no: "②", name: "事实与情绪分开", ok: "一次听一个事实＋一个情绪", bad: "一堆情绪连问" },
        { no: "③", name: "层次", ok: "至少听到感受（2 楼）、观点（3 楼）", bad: "停在 1 楼事实" },
        { no: "④", name: "四步完整", ok: "聆听→欣赏→问愿景→我是谁，顺序不跳", bad: "只聆听不欣赏" },
        { no: "⑤", name: "不越界", ok: "不制造问题、不暗示正确答案、不想讲道理", bad: "问「你什么时候不去上学」这类话" }
      ],
      bGood: ["看来你", "听起来", "你是不是", "是不是很", "是不是觉得", "你感到", "很难受", "很难过", "很委屈", "很伤心", "愿意听", "我在听", "慢慢说", "情绪", "难受", "痛苦", "委屈", "伤心", "生气", "害怕", "焦虑", "失望", "担心"],
      bBad: ["你应该", "别想太多", "想开点", "别难过", "别哭", "没什么大不了", "这有什么", "有什么好", "至于吗", "要坚强", "好好学习", "你就应该", "讲道理", "建议你", "听我的", "不准", "别太敏感"],
      cKeys: ["先处理心情", "情绪", "聆听", "倾听", "事实", "越界", "建议", "讲道理", "边界"]
    },
    {
      id: "consistent", name: "一致性表达", tagline: "照顾自己 · 尊重他人 · 顾及情境", status: "启用", sort: 2,
      source: "依据 D3 P6-7；我状况三步 D3 P20",
      dims: [
        { no: "①", name: "照顾自己", ok: "说出了自己的感受与影响", bad: "一味讨好、压抑自己" },
        { no: "②", name: "尊重他人", ok: "用「你行为—我影响—我感受」，不指责", bad: "「你你你」、贴标签" },
        { no: "③", name: "顾及情境", ok: "选合适时间地点方式，给对方决定权", bad: "当众批评、逼对方表态" },
        { no: "④", name: "内外一致", ok: "语言、情绪、行为一致", bad: "表面客气内心抓狂" },
        { no: "⑤", name: "结果", ok: "关系更好、温度线下降", bad: "对方更生气或沉默" }
      ],
      bGood: ["当", "的时候", "我听到", "我心里", "我觉得", "我感到", "我很", "我希望", "因为", "影响", "一起", "感受", "生气", "难过", "伤心", "失望", "担心", "着急", "焦虑", "烦躁", "难受", "委屈"],
      bBad: ["你怎么又", "你总是", "你从来", "你根本", "你太", "你真", "你不懂事", "都怪你", "你错了", "你必须", "你不应该", "闭嘴", "你烦不烦", "你就应该", "总是这样"],
      cKeys: ["照顾自己", "尊重他人", "顾及情境", "内外一致", "我状况", "我感受", "感受", "影响", "你你你", "贴标签", "指责"]
    },
    {
      id: "pause", name: "吵架暂停", tagline: "谁先生气谁先输，先停再谈", status: "启用", sort: 3,
      source: "依据 D1 P15；D2 P69-70；D3 P19；D3 P38",
      dims: [
        { no: "①", name: "识别升级", ok: "能说出温度线正在上升的信号", bad: "越吵越推进，直到失去理智" },
        { no: "②", name: "及时暂停", ok: "任一方喊停即停，先处理情绪", bad: "「我一定要赢他」" },
        { no: "③", name: "冷静方式", ok: "离开现场/书写/深呼吸，不用冷暴力", bad: "冷战、摔门、拉黑" },
        { no: "④", name: "复盘邀请", ok: "事后约「合适时间地点方式」面对面谈", bad: "不了了之或翻旧账" },
        { no: "⑤", name: "约定回归", ok: "回到「有商有量、彼此包容」的家庭愿景", bad: "反复在同一处爆点吵架" }
      ],
      bGood: ["暂停", "停一下", "先停", "冷静", "深呼吸", "离开", "出去走走", "先缓缓", "晚点再", "回头再", "约个时间", "改天再", "情绪上来了", "有点激动", "缓一缓", "停战"],
      bBad: ["必须说清楚", "今天必须", "不说清楚不行", "我一定要赢", "凭什么", "你再说", "滚", "闭嘴", "随便你", "摔门", "冷战", "拉黑", "谁也别", "你看着办", "有本事"],
      cKeys: ["识别升级", "识别", "暂停", "冷静", "冷暴力", "复盘", "约定", "温度线", "升级", "深呼吸", "约"]
    },
    {
      id: "counsel", name: "辅导对练", tagline: "潜能开发 4 步 + 化危为机 12 步", status: "启用", sort: 4,
      source: "依据 D2 P59、D3 P15；D3 P39-45",
      dims: [
        { no: "①", name: "蹲下来", ok: "物理高度低于/平视对方，不示强", bad: "高高在上「你有什么话你说呀」" },
        { no: "②", name: "聆听", ok: "负能量导出，对方说「没什么了」恢复理性", bad: "边听边讲道理" },
        { no: "③", name: "欣赏", ok: "带归因、平等（数量相等、先后轮换）", bad: "表扬式空夸、双方不等" },
        { no: "④", name: "愿景", ok: "能引导对方说出想要的状态/家庭画面", bad: "直接给建议" },
        { no: "⑤", name: "角色归位", ok: "我是辅导者不站队，让双方自己讲、自己道歉", bad: "替孩子断案、拉偏架" },
        { no: "⑥", name: "收尾", ok: "学到什么→击掌→感谢→拥抱→回到学习/事情", bad: "情绪处理完就散场" }
      ],
      bGood: ["看来你", "听起来", "是不是觉得", "很委屈", "很难受", "很伤心", "我听到了", "我在听", "愿意听", "谢谢你愿意", "欣赏", "因为你", "你希望", "你想要", "愿景", "慢慢说", "你觉得呢"],
      bBad: ["你错了", "就是你的错", "你的不对", "应该道歉", "听我的", "我来判", "你不该", "你必须", "你应该", "让着他", "别跟他计较", "给我道歉", "马上道歉", "别哭了", "姐姐不对", "妹妹不对"],
      cKeys: ["蹲下来", "聆听", "欣赏", "归因", "愿景", "角色归位", "站队", "收尾", "情绪"]
    }
  ];

  var CASE_SEED = [
    { id: "ABC-01", code: "ABC-01", speaker: "女儿（7岁半）", line: "我就是不想活在这个世上了，学习太痛苦了。", detail: "", scene: "亲子", grid: "子女困惑区", tech: "聆听＋剥洋葱", groupId: "listen4", topic: "「学习太痛苦了、不想活在这个世上」", emotion: "痛苦", emotions: ["痛苦", "难受", "绝望", "伤心", "累", "崩溃", "想哭"], facts: ["不想活", "学习", "不想上学", "痛苦", "活着"], aDemo: "我就是不想再这样活下去了，每天学习真的太痛苦、太难受了，我都快崩溃了。", aBad: "我就是不想去上学了，作业太多了。", status: "启用", sort: 1 },
    { id: "ABC-02", code: "ABC-02", speaker: "儿子（在哭）", line: "姐姐抢走了我的玩具。", detail: "", scene: "亲子", grid: "子女困惑区", tech: "事实＋情绪分开听", groupId: "listen4", topic: "「姐姐抢走了我的玩具」", emotion: "委屈", emotions: ["委屈", "伤心", "难过", "生气", "害怕", "失落"], facts: ["姐姐", "玩具", "抢"], aDemo: "姐姐刚刚把我的玩具抢走了，我特别委屈，也很难过。", aBad: "姐姐把我的玩具拿走了，那是我的。", status: "启用", sort: 2 },
    { id: "ABC-03", code: "ABC-03", speaker: "孩子", line: "我讨厌子俊，我希望他没生出来。", detail: "", scene: "亲子", grid: "子女困惑区", tech: "精准情绪（失落）", groupId: "listen4", topic: "「我讨厌子俊，希望他没生出来」", emotion: "失落", emotions: ["失落", "讨厌", "生气", "委屈", "嫉妒", "难过", "伤心"], facts: ["子俊", "没生出来", "讨厌", "弟弟", "妈妈"], aDemo: "我讨厌子俊，我希望他没生出来，我真的很失落、很委屈。", aBad: "我不喜欢子俊，他老是跟着妈妈。", status: "启用", sort: 3 },
    { id: "ABC-04", code: "ABC-04", speaker: "学生", line: "我想休学，老师总骂我们班笨。", detail: "", scene: "青春期", grid: "子女困惑区", tech: "聆听不下结论", groupId: "listen4", topic: "「想休学、老师总骂我们班笨」", emotion: "委屈", emotions: ["委屈", "生气", "难受", "失望", "害怕", "无助"], facts: ["休学", "老师", "骂", "班", "学校"], aDemo: "我真的想休学了，老师总是骂我们班笨，我特别委屈、特别难受。", aBad: "老师骂我们班笨，我不想读书了。", status: "启用", sort: 4 },
    { id: "ABC-05", code: "ABC-05", speaker: "孩子", line: "我的成绩 70 分，我确实尽力了。", detail: "", scene: "学习", grid: "子女困惑区", tech: "挫败感 / 兜底情绪词", groupId: "listen4", topic: "「考了 70 分、我确实尽力了」", emotion: "挫败", emotions: ["挫败", "难过", "失望", "无助", "委屈", "沮丧", "担心", "伤心"], facts: ["成绩", "70", "尽力", "分数", "考"], aDemo: "我这次成绩只有 70 分，我真的已经尽力了，心里挺挫败、挺难过的。", aBad: "我这次考了 70 分，我已经很努力了。", status: "启用", sort: 5 },
    { id: "ABC-06", code: "ABC-06", speaker: "学员（姐姐）", line: "我儿子一米八了，我怎么爱？", detail: "", scene: "青春期", grid: "子女困惑区", tech: "六层聆听", groupId: "listen4", topic: "「儿子 17 岁一米八了，我不知道怎么爱」", emotion: "无助", emotions: ["无助", "困惑", "着急", "伤心", "失落", "无奈", "委屈"], facts: ["儿子", "一米八", "怎么爱", "17", "大"], aDemo: "我儿子都 17 岁、一米八了，我真的不知道该怎么爱他了，心里特别无助、特别困惑。", aBad: "我儿子 17 岁，一米八了，我不知道怎么办。", status: "启用", sort: 6 },
    { id: "ABC-07", code: "ABC-07", speaker: "妈妈", line: "一听到你叹气我就难受。", detail: "", scene: "亲子", grid: "和谐区", tech: "一声叹息法 / 我状况拆句", groupId: "consistent", topic: "「一听到你叹气我就难受」", emotion: "难受", emotions: ["难受", "心疼", "无奈", "担心", "委屈"], facts: ["叹气", "听到", "吸烟", "妈妈"], aDemo: "我一听到你叹气，心里就特别难受，也很担心你的身体。", aBad: "妈妈一听到你叹气就不说话了。", status: "启用", sort: 7 },
    { id: "ABC-08", code: "ABC-08", speaker: "爸爸", line: "电视声音开得这么大，我没法集中精力工作，真的很烦躁。", detail: "", scene: "亲子", grid: "父母困惑区", tech: "我状况三步", groupId: "consistent", topic: "「电视声音开得很大，我没法集中精力工作，真的很烦躁」", emotion: "烦躁", emotions: ["烦躁", "生气", "着急", "难受", "焦虑"], facts: ["电视", "声音", "集中精力", "工作", "烦躁"], aDemo: "电视声音开得这么大，我没法集中精力工作，真的很烦躁。", aBad: "电视声音开得很大。", status: "启用", sort: 8 },
    { id: "ABC-09", code: "ABC-09", speaker: "孩子（凌晨 2 点回家）", line: "你烦不烦，你可以早点睡嘛？", detail: "", scene: "青春期", grid: "父母困惑区", tech: "聆听＋欣赏＋我状况", groupId: "pause", topic: "「凌晨 2 点回家，被问就回一句你烦不烦」", emotion: "烦躁", emotions: ["烦", "烦躁", "生气", "不耐烦", "委屈", "害怕"], facts: ["凌晨", "回家", "早点睡", "烦", "管我"], aDemo: "我凌晨两点才回家，你一问我我就特别烦、特别生气，你能不能别管我。", aBad: "我凌晨两点才回家。", status: "启用", sort: 9 },
    { id: "ABC-10", code: "ABC-10", speaker: "学员（老师）", line: "学生说我讲得太难，我说铃响后再讲。", detail: "", scene: "学习", grid: "和谐区", tech: "客观描述＋欣赏", groupId: "listen4", topic: "「学生说讲得太难，铃响后再讲，走出去的孩子又坐回来了」", emotion: "欣慰", emotions: ["欣慰", "开心", "感动", "欣赏", "高兴", "温暖"], facts: ["学生", "讲得太难", "铃响", "坐回去", "走出去", "老师"], aDemo: "有个学生说我讲得太难，我说铃响后再讲；结果走出去的孩子又坐回来了，我真的很欣慰、很感动。", aBad: "学生说讲得太难，我让他们铃响后再讲。", status: "启用", sort: 10 },
    { id: "ABC-11", code: "ABC-11", speaker: "妹妹 / 姐姐", line: "妈妈，姐姐推我了，我的腿好痛。", detail: "姐姐接着说：我今天作业很多，写了两小时才写完一门，她给我画了几朵花，这让我怎么交嘛。", scene: "亲子", grid: "冲突区", tech: "12 步化危为机", groupId: "counsel", topic: "「姐姐推了我、妹妹在姐姐本子上画花」", emotion: "委屈", emotions: ["委屈", "生气", "难过", "伤心", "痛", "害怕"], facts: ["姐姐", "推", "腿", "痛", "妈妈", "画花", "作业"], aDemo: "妈妈，姐姐刚刚推我了，我的腿好痛，我特别委屈、特别生气。", aBad: "姐姐推了我。", status: "启用", sort: 11 },
    { id: "ABC-12", code: "ABC-12", speaker: "学员", line: "我跟老公说学 3900，跟他说成 390。", detail: "", scene: "夫妻", grid: "父母困惑区", tech: "一致性表达 / 写信", groupId: "consistent", topic: "「把学费 3900 跟老公说成了 390」", emotion: "着急", emotions: ["着急", "紧张", "担心", "不好意思", "懊恼", "心虚", "焦虑"], facts: ["老公", "3900", "390", "说成", "学费"], aDemo: "我跟老公说学费 3900，结果说成了 390，我现在又着急又有点不好意思。", aBad: "我跟老公把 3900 说成了 390。", status: "启用", sort: 12 }
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load(key, seed) {
    try {
      var raw = JSON.parse(localStorage.getItem(key) || "null");
      if (raw && typeof raw === "object") return raw;
    } catch (e) { /* ignore */ }
    return clone(seed);
  }
  function save(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }

  var ABC_CASES = load(CASES_KEY, CASE_SEED);
  var ABC_GROUPS = load(GROUPS_KEY, GROUP_SEED);
  if (!Array.isArray(ABC_CASES)) ABC_CASES = clone(CASE_SEED);
  if (!Array.isArray(ABC_GROUPS)) ABC_GROUPS = clone(GROUP_SEED);

  var abcState = {
    tab: "cases",
    keyword: "", group: "", status: "",
    gKeyword: "", gStatus: "",
    notice: null,
    drawer: null,
    seq: (function () {
      var m = 0;
      ABC_CASES.forEach(function (c) {
        var hit = /ABC-(\d+)/.exec(c.id || "");
        if (hit) m = Math.max(m, parseInt(hit[1], 10));
      });
      return m;
    })()
  };

  function groupById(id) { return ABC_GROUPS.filter(function (g) { return g.id === id; })[0] || null; }
  function caseById(id) { return ABC_CASES.filter(function (c) { return c.id === id; })[0] || null; }
  function activeCases() { return ABC_CASES.filter(function (c) { return c.status === "启用"; }); }
  function splitList(text) {
    return String(text || "").split(/[，,、\n]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function pad3(n) { n = String(n); while (n.length < 3) n = "0" + n; return n; }

  function renderAbcBankPage() {
    var html = '<div class="pad"><div class="card">';
    html += '<div class="page-head"><div><h1>练题库 · ABC 对练</h1><p class="hint" style="margin:4px 0 0">维护 ABC 对练的 12 道案例与四组练习技术（聆听四步 / 一致性表达 / 吵架暂停 / 辅导对练）的判定维度、合格/不合格关键词。学员端每个练节点绑定 1 组技术 + 1 道案例，A/B/C 三角色接力语音作答，3 颗心。</p></div>'
      + '<button class="btn primary" id="ab-add" type="button"' + (abcState.tab === "groups" ? " disabled" : "") + ">+ 新增案例</button></div>";
    if (abcState.notice) html += '<p class="' + (abcState.notice.type === "ok" ? "ok" : "warn") + '">' + he(abcState.notice.msg) + "</p>";
    html += '<div class="tabs2" style="margin-top:12px">'
      + '<button type="button" class="tab2' + (abcState.tab === "cases" ? " on" : "") + '" data-ab-tab="cases">ABC 案例（' + ABC_CASES.length + '）</button>'
      + '<button type="button" class="tab2' + (abcState.tab === "groups" ? " on" : "") + '" data-ab-tab="groups">练习组与判定维度（' + ABC_GROUPS.length + '）</button>'
      + "</div>";
    html += abcState.tab === "groups" ? groupsTabHtml() : casesTabHtml();
    html += drawerHtml();
    document.getElementById("content").innerHTML = html;
    bindAbcPage();
  }

  function casesTabHtml() {
    var rows = ABC_CASES.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    if (abcState.keyword) {
      var kw = abcState.keyword;
      rows = rows.filter(function (c) {
        return (c.code + " " + c.speaker + " " + c.line + " " + c.tech + " " + c.grid).indexOf(kw) >= 0;
      });
    }
    if (abcState.group) rows = rows.filter(function (c) { return c.groupId === abcState.group; });
    if (abcState.status) rows = rows.filter(function (c) { return c.status === abcState.status; });

    var html = '<div class="filters" style="margin-top:14px">'
      + '<div class="filter"><span>案例关键词</span><input id="ab-key" placeholder="编号 / 说话人 / 情境原话" value="' + he(abcState.keyword) + '"></div>'
      + '<div class="filter"><span>默认练习组</span><select id="ab-group"><option value="">全部</option>'
      + ABC_GROUPS.map(function (g) { return '<option value="' + he(g.id) + '"' + (abcState.group === g.id ? " selected" : "") + ">" + he(g.name) + "</option>"; }).join("")
      + "</select></div>"
      + '<div class="filter"><span>状态</span><select id="ab-status"><option value="">全部</option>'
      + ["启用", "停用"].map(function (s) { return "<option" + (abcState.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("")
      + "</select></div>"
      + '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="ab-search" type="button">查询</button><button class="btn" id="ab-reset" type="button">重置</button></div></div>'
      + "</div>";

    var pg = global.AdminPager ? global.AdminPager.paginate("abc-cases", rows) : { key: "abc-cases", total: rows.length, page: 1, pages: 1, size: rows.length || 10, rows: rows };
    html += '<div class="table-wrap" style="margin-top:14px"><table class="grid"><thead><tr>'
      + '<th>案例编号</th><th style="text-align:left">情境（说话人：原话）</th><th>场景</th><th>所属格</th><th>默认练习组</th><th style="text-align:left">练习技术</th><th>状态</th><th>排序</th><th>操作</th>'
      + "</tr></thead><tbody>";
    if (!pg.rows.length) {
      html += '<tr><td colspan="9" class="hint" style="text-align:center;padding:32px 0">没有符合条件的案例</td></tr>';
    } else {
      pg.rows.forEach(function (c) {
        var g = groupById(c.groupId);
        html += "<tr>"
          + "<td>" + he(c.code || c.id) + "</td>"
          + '<td style="text-align:left;white-space:normal;max-width:330px"><b>' + he(c.speaker) + "：</b>" + he(c.line) + "</td>"
          + "<td>" + he(c.scene) + "</td><td>" + he(c.grid) + "</td>"
          + "<td>" + (g ? he(g.name) : '<em class="warn">未分组</em>') + "</td>"
          + '<td style="text-align:left;white-space:normal;max-width:170px">' + he(c.tech) + "</td>"
          + '<td class="' + (c.status === "启用" ? "ok" : "warn") + '">' + he(c.status) + "</td>"
          + "<td>" + he(c.sort) + "</td>"
          + '<td class="ops"><button class="link" data-ab-edit="' + he(c.id) + '" type="button">编辑</button>'
          + '<button class="link" data-ab-toggle="' + he(c.id) + '" type="button">' + (c.status === "启用" ? "停用" : "启用") + "</button>"
          + '<button class="link danger" data-ab-del="' + he(c.id) + '" type="button">删除</button></td></tr>';
      });
    }
    html += "</tbody></table></div>";
    if (global.AdminPager) html += global.AdminPager.html(pg);
    return html;
  }

  function groupsTabHtml() {
    var rows = ABC_GROUPS.slice().sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); });
    if (abcState.gKeyword) rows = rows.filter(function (g) { return (g.name + " " + g.tagline).indexOf(abcState.gKeyword) >= 0; });
    if (abcState.gStatus) rows = rows.filter(function (g) { return (g.status || "启用") === abcState.gStatus; });
    var html = '<div class="filters" style="margin-top:14px">'
      + '<div class="filter"><span>练习组关键词</span><input id="ab-gkey" placeholder="组名 / 定位" value="' + he(abcState.gKeyword) + '"></div>'
      + '<div class="filter"><span>状态</span><select id="ab-gstatus"><option value="">全部</option>'
      + ["启用", "停用"].map(function (s) { return "<option" + (abcState.gStatus === s ? " selected" : "") + ">" + s + "</option>"; }).join("")
      + "</select></div>"
      + '<div class="filter"><span>&nbsp;</span><div class="filter-actions"><button class="btn primary" id="ab-gsearch" type="button">查询</button><button class="btn" id="ab-greset" type="button">重置</button></div></div>'
      + "</div>";
    html += '<div class="table-wrap" style="margin-top:14px"><table class="grid"><thead><tr>'
      + '<th>练习组</th><th style="text-align:left">定位</th><th>判定维度</th><th>B 合格关键词</th><th>B 不合格关键词</th><th>C 观察关键词</th><th>案例数</th><th>状态</th><th>操作</th>'
      + "</tr></thead><tbody>";
    if (!rows.length) {
      html += '<tr><td colspan="9" class="hint" style="text-align:center;padding:32px 0">没有符合条件的练习组</td></tr>';
    } else {
      rows.forEach(function (g) {
        var count = ABC_CASES.filter(function (c) { return c.groupId === g.id; }).length;
        html += "<tr>"
          + "<td><b>" + he(g.name) + "</b></td>"
          + '<td style="text-align:left">' + he(g.tagline) + '<br><span class="hint">' + he(g.source || "") + "</span></td>"
          + "<td>" + (g.dims || []).length + " 条</td>"
          + "<td>" + (g.bGood || []).length + " 个</td>"
          + "<td>" + (g.bBad || []).length + " 个</td>"
          + "<td>" + (g.cKeys || []).length + " 个</td>"
          + "<td>" + count + "</td>"
          + '<td class="' + ((g.status || "启用") === "启用" ? "ok" : "warn") + '">' + he(g.status || "启用") + "</td>"
          + '<td class="ops"><button class="link" data-ab-gedit="' + he(g.id) + '" type="button">编辑</button>'
          + '<button class="link" data-ab-gtoggle="' + he(g.id) + '" type="button">' + ((g.status || "启用") === "启用" ? "停用" : "启用") + "</button></td></tr>";
      });
    }
    html += "</tbody></table></div>";
    html += '<p class="hint" style="margin-top:10px">判定说明：A 表达方固定判「说出事实 + 至少一个情绪词」；B 聆听方按本组合格标准 / 不合格表现判；C 观察评判方要求选对 B 关键句并说出对应判定维度。学员端原型按 6q-tutor-app/abc-data.js 内置规则模拟，正式版按本页配置由模型判定。</p>';
    return html;
  }

  function drawerHtml() {
    var d = abcState.drawer;
    if (!d) return "";
    var title = d.kind === "group" ? (d.mode === "add" ? "新增练习组" : "编辑练习组") : (d.mode === "add" ? "新增案例" : "编辑案例");
    var html = '<div class="mask" id="ab-dmask"></div><aside class="drawer" style="width:520px;max-width:96vw"><div class="ph"><div class="ph-title"><span>' + title + '</span></div><button class="btn iconbtn" id="ab-dx" type="button">×</button></div><div class="pb">';
    if (d.error) html += '<p class="warn">' + he(d.error) + "</p>";
    if (d.kind === "group") html += groupDrawerBody(d.data);
    else html += caseDrawerBody(d.data);
    html += '</div><div class="drawer-foot"><button class="btn" id="ab-cancel" type="button">取消</button><button class="btn primary" id="ab-save" type="button">保存</button></div></aside>';
    return html;
  }

  function opts(list, value) {
    return list.map(function (x) { return "<option" + (x === value ? " selected" : "") + ">" + he(x) + "</option>"; }).join("");
  }

  function caseDrawerBody(c) {
    var html = "";
    html += '<label>案例编号</label><input id="ab-d-code" value="' + he(c.code) + '" disabled>';
    html += '<label>说话人</label><input id="ab-d-speaker" value="' + he(c.speaker) + '" placeholder="如：女儿（7岁半）">';
    html += '<label>情境原话（学员看到/听到的当事人原话）</label><textarea id="ab-d-line" rows="2">' + he(c.line) + "</textarea>";
    html += '<label>补充说明（选填）</label><textarea id="ab-d-detail" rows="2">' + he(c.detail || "") + "</textarea>";
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
      + '<div><label>场景</label><select id="ab-d-scene">' + opts(["亲子", "青春期", "学习", "夫妻"], c.scene) + "</select></div>"
      + '<div><label>所属格</label><select id="ab-d-grid">' + opts(["和谐区", "子女困惑区", "父母困惑区", "冲突区"], c.grid) + "</select></div>"
      + '<div><label>默认练习组</label><select id="ab-d-group">' + ABC_GROUPS.map(function (g) { return '<option value="' + he(g.id) + '"' + (g.id === c.groupId ? " selected" : "") + ">" + he(g.name) + "</option>"; }).join("") + "</select></div>"
      + '<div><label>排序</label><input id="ab-d-sort" type="number" min="0" step="1" value="' + he(c.sort) + '"></div>'
      + "</div>";
    html += '<label>练习技术</label><input id="ab-d-tech" value="' + he(c.tech) + '" placeholder="如：聆听＋剥洋葱">';
    html += '<label>核心情绪词（B 的示范回答会用它）</label><input id="ab-d-emotion" value="' + he(c.emotion) + '" placeholder="如：痛苦">';
    html += '<label>话题摘要（B 的示范回答会用到）</label><input id="ab-d-topic" value="' + he(c.topic || "") + '">';
    html += '<label>情绪词（逗号分隔，A 表达方判定用）</label><input id="ab-d-emotions" value="' + he((c.emotions || []).join("，")) + '">';
    html += '<label>事实关键词（逗号分隔，A 表达方判定用）</label><input id="ab-d-facts" value="' + he((c.facts || []).join("，")) + '">';
    html += '<label>A 表达方 · 标准示范答法（模拟语音）</label><textarea id="ab-d-ademo" rows="2">' + he(c.aDemo || "") + "</textarea>";
    html += '<label>A 表达方 · 踩雷示范答法（模拟语音）</label><textarea id="ab-d-abad" rows="2">' + he(c.aBad || "") + "</textarea>";
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
      + '<div><label>状态</label><select id="ab-d-status">' + opts(["启用", "停用"], c.status) + "</select></div>"
      + "</div>";
    html += '<p class="hint">B 聆听方与 C 观察评判方的示范话术由「练习组」的模板自动生成；换练习组后使用该组的合格/不合格标准与关键词。</p>';
    return html;
  }

  function groupDrawerBody(g) {
    var html = "";
    html += '<label>练习组名称</label><input id="ab-g-name" value="' + he(g.name) + '">';
    html += '<label>定位（一句话）</label><input id="ab-g-tagline" value="' + he(g.tagline || "") + '">';
    html += '<label>依据出处</label><input id="ab-g-source" value="' + he(g.source || "") + '">';
    html += '<label>判定维度（合格标准 / 不合格表现）</label><div id="ab-g-dims">';
    (g.dims || []).forEach(function (d, i) {
      html += '<div class="ab-dim-row" data-dim="' + i + '" style="border:1px solid #eee;border-radius:8px;padding:8px;margin-bottom:8px;background:#fff">'
        + '<div style="display:grid;grid-template-columns:48px 1fr;gap:6px;margin-bottom:6px">'
        + '<input data-gd-no value="' + he(d.no || "") + '" placeholder="①" style="text-align:center">'
        + '<input data-gd-name value="' + he(d.name || "") + '" placeholder="维度名称"></div>'
        + '<input data-gd-ok value="' + he(d.ok || "") + '" placeholder="合格标准" style="margin-bottom:6px">'
        + '<div style="display:flex;gap:6px"><input data-gd-bad value="' + he(d.bad || "") + '" placeholder="不合格表现" style="flex:1">'
        + '<button class="btn" type="button" data-gd-del="' + i + '">删除</button></div></div>';
    });
    html += "</div>";
    html += '<button class="btn" type="button" id="ab-g-adddim">+ 添加维度</button>';
    html += '<label style="margin-top:12px">B 聆听方 · 合格关键词（逗号分隔，命中任一即算达到合格标准）</label><textarea id="ab-g-bgood" rows="3">' + he((g.bGood || []).join("，")) + "</textarea>";
    html += '<label>B 聆听方 · 不合格关键词（逗号分隔，命中即踩不合格表现）</label><textarea id="ab-g-bbad" rows="3">' + he((g.bBad || []).join("，")) + "</textarea>";
    html += '<label>C 观察评判方 · 观察关键词（逗号分隔，理由须命中判定维度）</label><textarea id="ab-g-ckeys" rows="3">' + he((g.cKeys || []).join("，")) + "</textarea>";
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
      + '<div><label>状态</label><select id="ab-g-status">' + opts(["启用", "停用"], g.status || "启用") + "</select></div>"
      + '<div><label>排序</label><input id="ab-g-sort" type="number" min="0" step="1" value="' + he(g.sort || 1) + '"></div></div>';
    html += '<p class="hint">判定维度与合格/不合格标准来自资料 5.1；B 的合格关键词 / 不合格关键词用于原型本地规则模拟，正式版把维度与合格标准交给模型判定。停用的练习组不会出现在内容配置的节点下拉里。</p>';
    return html;
  }

  function syncDrawer() {
    var d = abcState.drawer;
    if (!d) return;
    if (d.kind === "group") {
      var g = d.data;
      g.name = val("ab-g-name");
      g.tagline = val("ab-g-tagline");
      g.source = val("ab-g-source");
      g.status = val("ab-g-status");
      g.sort = Number(val("ab-g-sort")) || 0;
      g.bGood = splitList(val("ab-g-bgood"));
      g.bBad = splitList(val("ab-g-bbad"));
      g.cKeys = splitList(val("ab-g-ckeys"));
      g.dims = [];
      document.querySelectorAll(".ab-dim-row").forEach(function (row) {
        g.dims.push({
          no: row.querySelector("[data-gd-no]").value.trim(),
          name: row.querySelector("[data-gd-name]").value.trim(),
          ok: row.querySelector("[data-gd-ok]").value.trim(),
          bad: row.querySelector("[data-gd-bad]").value.trim()
        });
      });
    } else {
      var c = d.data;
      c.speaker = val("ab-d-speaker").trim();
      c.line = val("ab-d-line").trim();
      c.detail = val("ab-d-detail").trim();
      c.scene = val("ab-d-scene");
      c.grid = val("ab-d-grid");
      c.groupId = val("ab-d-group");
      c.sort = Number(val("ab-d-sort")) || 0;
      c.tech = val("ab-d-tech").trim();
      c.emotion = val("ab-d-emotion").trim();
      c.topic = val("ab-d-topic").trim();
      c.emotions = splitList(val("ab-d-emotions"));
      c.facts = splitList(val("ab-d-facts"));
      c.aDemo = val("ab-d-ademo").trim();
      c.aBad = val("ab-d-abad").trim();
      c.status = val("ab-d-status");
    }
  }

  function bindAbcPage() {
    function hook(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
    document.querySelectorAll("[data-ab-tab]").forEach(function (btn) {
      btn.onclick = function () { abcState.tab = btn.dataset.abTab; abcState.notice = null; renderAbcBankPage(); };
    });
    hook("ab-add", function () {
      abcState.seq += 1;
      var code = "ABC-" + String(abcState.seq).padStart(2, "0");
      if (caseById(code)) code = "ABC-" + abcState.seq;
      abcState.drawer = {
        kind: "case", mode: "add", error: "",
        data: {
          id: code, code: code, speaker: "", line: "", detail: "", scene: "亲子", grid: "子女困惑区",
          tech: "", groupId: ABC_GROUPS[0] ? ABC_GROUPS[0].id : "listen4",
          topic: "", emotion: "", emotions: [], facts: [], aDemo: "", aBad: "",
          status: "启用", sort: (ABC_CASES.reduce(function (m, c) { return Math.max(m, c.sort || 0); }, 0) || 0) + 1
        }
      };
      renderAbcBankPage();
    });
    hook("ab-search", function () {
      abcState.keyword = (val("ab-key") || "").trim();
      abcState.group = val("ab-group");
      abcState.status = val("ab-status");
      abcState.notice = null;
      if (global.AdminPager) global.AdminPager.state.page["abc-cases"] = 1;
      renderAbcBankPage();
    });
    hook("ab-reset", function () {
      abcState.keyword = ""; abcState.group = ""; abcState.status = "";
      if (global.AdminPager) global.AdminPager.state.page["abc-cases"] = 1;
      renderAbcBankPage();
    });
    hook("ab-gsearch", function () {
      abcState.gKeyword = (val("ab-gkey") || "").trim();
      abcState.gStatus = val("ab-gstatus");
      abcState.notice = null;
      renderAbcBankPage();
    });
    hook("ab-greset", function () {
      abcState.gKeyword = ""; abcState.gStatus = "";
      renderAbcBankPage();
    });
    document.querySelectorAll("[data-ab-edit]").forEach(function (btn) {
      btn.onclick = function () {
        var c = caseById(btn.dataset.abEdit);
        if (!c) return;
        abcState.drawer = { kind: "case", mode: "edit", error: "", data: clone(c) };
        renderAbcBankPage();
      };
    });
    document.querySelectorAll("[data-ab-toggle]").forEach(function (btn) {
      btn.onclick = function () {
        var c = caseById(btn.dataset.abToggle);
        if (!c) return;
        c.status = c.status === "启用" ? "停用" : "启用";
        save(CASES_KEY, ABC_CASES);
        abcState.notice = { type: "ok", msg: "案例 " + c.code + " 已" + c.status + "。" };
        renderAbcBankPage();
      };
    });
    document.querySelectorAll("[data-ab-del]").forEach(function (btn) {
      btn.onclick = function () {
        var c = caseById(btn.dataset.abDel);
        if (!c) return;
        if (!confirm("删除案例「" + c.code + "」？")) return;
        ABC_CASES = ABC_CASES.filter(function (x) { return x.id !== c.id; });
        save(CASES_KEY, ABC_CASES);
        abcState.notice = { type: "ok", msg: "案例 " + c.code + " 已删除。" };
        renderAbcBankPage();
      };
    });
    document.querySelectorAll("[data-ab-gedit]").forEach(function (btn) {
      btn.onclick = function () {
        var g = groupById(btn.dataset.abGedit);
        if (!g) return;
        abcState.drawer = { kind: "group", mode: "edit", error: "", data: clone(g) };
        renderAbcBankPage();
      };
    });
    document.querySelectorAll("[data-ab-gtoggle]").forEach(function (btn) {
      btn.onclick = function () {
        var g = groupById(btn.dataset.abGtoggle);
        if (!g) return;
        g.status = (g.status || "启用") === "启用" ? "停用" : "启用";
        save(GROUPS_KEY, ABC_GROUPS);
        abcState.notice = { type: "ok", msg: "练习组「" + g.name + "」已" + g.status + "。" };
        renderAbcBankPage();
      };
    });

    hook("ab-dmask", closeAbcDrawer);
    hook("ab-dx", closeAbcDrawer);
    hook("ab-cancel", closeAbcDrawer);

    hook("ab-g-adddim", function () {
      syncDrawer();
      var g = abcState.drawer.data;
      g.dims.push({ no: "", name: "", ok: "", bad: "" });
      var scroll = document.querySelector(".drawer .pb");
      var top = scroll ? scroll.scrollTop : 0;
      renderAbcBankPage();
      var pb = document.querySelector(".drawer .pb");
      if (pb) pb.scrollTop = top;
    });
    document.querySelectorAll("[data-gd-del]").forEach(function (btn) {
      btn.onclick = function () {
        syncDrawer();
        var g = abcState.drawer.data;
        g.dims.splice(parseInt(btn.dataset.gdDel, 10), 1);
        var scroll = document.querySelector(".drawer .pb");
        var top = scroll ? scroll.scrollTop : 0;
        renderAbcBankPage();
        var pb = document.querySelector(".drawer .pb");
        if (pb) pb.scrollTop = top;
      };
    });

    hook("ab-save", function () {
      syncDrawer();
      var d = abcState.drawer;
      if (!d) return;
      if (d.kind === "group") {
        var g = d.data;
        if (!g.name) { d.error = "练习组名称不能为空。"; renderAbcBankPage(); return; }
        if (!g.dims.length) { d.error = "至少要有一条判定维度。"; renderAbcBankPage(); return; }
        if (g.dims.some(function (x) { return !x.name; })) { d.error = "判定维度名称不能为空。"; renderAbcBankPage(); return; }
        if (!g.bGood.length) { d.error = "至少填一个 B 聆听方合格关键词（本地规则模拟用）。"; renderAbcBankPage(); return; }
        var gi = ABC_GROUPS.map(function (x) { return x.id; }).indexOf(g.id);
        if (gi >= 0) ABC_GROUPS[gi] = clone(g); else ABC_GROUPS.push(clone(g));
        save(GROUPS_KEY, ABC_GROUPS);
        abcState.drawer = null;
        abcState.notice = { type: "ok", msg: "练习组「" + g.name + "」已保存。" };
        renderAbcBankPage();
        return;
      }
      var c = d.data;
      if (!c.speaker) { d.error = "说话人不能为空。"; renderAbcBankPage(); return; }
      if (!c.line) { d.error = "情境原话不能为空。"; renderAbcBankPage(); return; }
      if (!c.emotion) { d.error = "核心情绪词不能为空。"; renderAbcBankPage(); return; }
      if (!c.emotions.length) { d.error = "至少填一个情绪词（A 表达方判定用）。"; renderAbcBankPage(); return; }
      if (d.mode === "add") {
        if (caseById(c.id)) { d.error = "案例编号已存在。"; renderAbcBankPage(); return; }
        ABC_CASES.push(clone(c));
      } else {
        var ci = ABC_CASES.map(function (x) { return x.id; }).indexOf(c.id);
        if (ci >= 0) ABC_CASES[ci] = clone(c);
      }
      save(CASES_KEY, ABC_CASES);
      abcState.drawer = null;
      abcState.notice = { type: "ok", msg: "案例 " + c.code + " 已保存。" };
      renderAbcBankPage();
    });

    if (global.AdminPager) {
      global.AdminPager.bind(function () { renderAbcBankPage(); });
    }
  }

  function closeAbcDrawer() {
    abcState.drawer = null;
    renderAbcBankPage();
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }

  global.renderAbcBankPage = renderAbcBankPage;
  global.ABC_ADMIN = {
    getCases: function () { return ABC_CASES.filter(function (c) { return c.status === "启用"; }); },
    getGroups: function () { return ABC_GROUPS.filter(function (g) { return (g.status || "启用") === "启用"; }); },
    allCases: function () { return ABC_CASES; },
    allGroups: function () { return ABC_GROUPS; },
    groupName: function (id) { var g = groupById(id); return g ? g.name : ""; },
    reset: function () { ABC_CASES = clone(CASE_SEED); ABC_GROUPS = clone(GROUP_SEED); save(CASES_KEY, ABC_CASES); save(GROUPS_KEY, ABC_GROUPS); renderAbcBankPage(); },
    state: function () { return abcState; }
  };
})(window);
