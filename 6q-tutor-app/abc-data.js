/* ABC 对练演示数据 + 判定规则（原型本地规则模拟，正式版由大模型按同一套维度判定）。
   来源：秋香需要资料.docx「五、ABC 对练」：
   - 5.1 四组练习标准（合格标准 / 不合格表现）
   - 5.2 案例 12 道（情境、场景、所属格、练习技术）
   - 5.3 改写规范、5.4 自评清单 6 条
   已确认规则（2026-12-16）：
   - 3 颗心；每次发言判「不准确」扣 1 心；扣到 0 立即结束不通过；剩 1–3 心完成三幕即通过。
   - 每个练节点绑定 1 组练习技术 + 1 道案例；A 表达方 → B 聆听方 → C 观察评判方各发言 1 次。
   - 判定依据本组判定维度（合格标准 / 不合格表现）判二值。
   - 原型语音为模拟流式；正式版接 ASR。 */
(function (global) {
  "use strict";

  var HEARTS = 3;

  var ROLES = {
    A: {
      key: "A", name: "表达方", en: "Speaker",
      task: "对 Q仔 说：以案例当事人的身份，说出发生了什么 + 此刻的感受（至少说出一个情绪词）。",
      rule: "A 表达方：说出案例当事人的事实 + 情绪，至少准确说出情绪词"
    },
    B: {
      key: "B", name: "聆听方", en: "Listener",
      task: "对 Q仔 说：用本组练习技术回应 Q仔，先接住，再说别的。",
      rule: "B 聆听方：按本组练习技术回应，命中合格标准且不出现不合格表现"
    },
    C: {
      key: "C", name: "观察评判方", en: "Observer",
      task: "回顾你在第二幕说过的话，用语音对 Q仔 说出点评：提到第二幕说过的内容，并说明它符合或违反了本组的哪一条判定维度。",
      rule: "C 观察评判方：提及第二幕说过的内容 + 理由命中本组维度要点"
    }
  };

  var SELF_CHECK = [
    "我先处理了心情，再处理事情（对方说「是」、温度线下降）。",
    "我一次只听一个事实＋一个情绪，没有一堆情绪连问。",
    "我不舒服时用了「你行为—我影响—我感受」，没有「你你你」。",
    "我没有站队、没有暗示「正确答案」、没有替对方做决定。",
    "我欣赏了对方并说出归因，双方机会均等。",
    "我欣赏自己做到的 60 分，也接纳没做到的 40 分，愿意继续练习。"
  ];

  /* ---------------- 四组练习技术与判定维度（5.1 原文） ---------------- */
  var GROUPS = [
    {
      id: "listen4", name: "聆听四步", tagline: "先处理心情，再处理事情",
      source: "依据 D2 P59、D3 P15；聆听六层 D3 P4-6；5 适合 8 不适合 D3 P16",
      dims: [
        { no: "①", name: "先处理心情", ok: "对方情绪词被说出且对方答「是」，温度线下降", bad: "先讲道理、先处理事情" },
        { no: "②", name: "事实与情绪分开", ok: "一次听一个事实＋一个情绪", bad: "一堆情绪连问" },
        { no: "③", name: "层次", ok: "至少听到感受（2 楼）、观点（3 楼）", bad: "停在 1 楼事实" },
        { no: "④", name: "四步完整", ok: "聆听→欣赏→问愿景→我是谁，顺序不跳", bad: "只聆听不欣赏" },
        { no: "⑤", name: "不越界", ok: "不制造问题、不暗示正确答案、不想讲道理", bad: "问「你什么时候不去上学」这类话" }
      ],
      cKeys: ["先处理心情", "情绪", "聆听", "倾听", "事实", "越界", "建议", "讲道理", "守住了", "边界"],
      bBad: ["你应该", "不应该", "别想太多", "想开点", "别难过", "别哭", "没什么大不了", "这有什么", "有什么好", "至于吗", "要坚强", "别矫情", "多大点事", "好好学习", "必须", "我早就说过", "你就应该", "讲道理", "建议你", "听我的", "不能不去", "不准", "不许", "忍一忍", "别在意", "不要难过", "别太敏感", "别理", "这点事", "坚强点", "你听我说", "我告诉你", "把心思放在"],
      bGood: ["看来你", "听起来", "你是不是", "是不是很", "是不是觉得", "是不是有点", "你感到", "你一定", "很难受", "很难过", "很伤心", "很委屈", "很生气", "很害怕", "很焦虑", "很失望", "很痛苦", "觉得委屈", "觉得难受", "觉得伤心", "心里", "我听到", "我感受到", "我在听", "愿意听", "慢慢讲", "慢慢说", "想哭", "心疼你", "不容易", "辛苦你", "情绪", "难受", "痛苦", "委屈", "伤心", "生气", "害怕", "焦虑", "失望", "担心", "孤单", "无助", "失落", "是这样吗"],
      bGoodTpl: function (c) {
        return "听起来，" + c.topic + "，让你现在真的很" + c.emotion + "，是这样吗？我愿意听你慢慢说，你先讲，我在听。";
      },
      bBadTpl: function (c) {
        return "这有什么好" + c.emotion + "的，别想太多。你就应该把心思放在正事上。";
      },
      cGoodTpl: function (c, bOk, snippet) {
        var lead = snippet ? "刚才我在第二幕说的是「" + snippet + "」。 " : "回顾我第二幕说过的话：";
        if (bOk) return lead + "这段回应先处理了心情，把「" + c.emotion + "」的情绪说出来了，也守住了聆听的边界。";
        return lead + "这段回应没有先处理心情，直接讲道理、给建议，踩了不合格表现，本组要求先接住情绪。";
      }
    },
    {
      id: "consistent", name: "一致性表达", tagline: "照顾自己 · 尊重他人 · 顾及情境",
      source: "依据 D3 P6-7（既照顾自己、尊重他人、顾及情境，身心灵和谐）；我状况三步 D3 P20",
      dims: [
        { no: "①", name: "照顾自己", ok: "说出了自己的感受与影响", bad: "一味讨好、压抑自己" },
        { no: "②", name: "尊重他人", ok: "用「你行为—我影响—我感受」，不指责", bad: "「你你你」、贴标签" },
        { no: "③", name: "顾及情境", ok: "选合适时间地点方式，给对方决定权", bad: "当众批评、逼对方表态" },
        { no: "④", name: "内外一致", ok: "语言、情绪、行为一致", bad: "表面客气内心抓狂" },
        { no: "⑤", name: "结果", ok: "关系更好、温度线下降", bad: "对方更生气或沉默" }
      ],
      cKeys: ["照顾自己", "尊重他人", "顾及情境", "内外一致", "我状况", "我感受", "感受", "影响", "你你你", "贴标签", "指责", "我影响"],
      bBad: ["你怎么又", "你怎么这么", "你总是", "你从来", "你根本", "你这个人", "你太", "你真", "你就是一个", "你不懂事", "不懂事", "你懒", "你笨", "你是个", "都怪你", "都是你", "你错了", "你不对", "你必须", "你不应该", "闭嘴", "你烦不烦", "你不长记性", "你每次都", "你永远", "你一点也不", "你真让人", "你脑子", "没出息", "烦死了", "别说了", "少来", "你就应该", "总是这样"],
      bGood: ["当", "的时候", "我听到", "我看到", "我心里", "我觉得", "我感到", "我很", "我真的", "我有点", "我希望", "因为", "影响", "没法", "不能", "睡不着", "一起", "感受", "生气", "难过", "伤心", "失望", "担心", "着急", "焦虑", "烦躁", "难受", "委屈", "害怕", "不舒服", "心寒", "无力", "挫败", "心疼", "痛苦", "紧张", "不安", "郁闷", "不开心"],
      bGoodTpl: function () {
        return "当我听到你这样说的时候，我心里有点着急，也有点难过。我希望我们能坐下来好好说，一起想办法。";
      },
      bBadTpl: function () {
        return "你怎么这么不懂事，总是这样，你就应该听我的。别再说这些没用的。";
      },
      cGoodTpl: function (c, bOk, snippet) {
        var lead = snippet ? "刚才我在第二幕说的是「" + snippet + "」。 " : "回顾我第二幕说过的话：";
        if (bOk) return lead + "这段回应说清了自己的感受和影响，也尊重了对方，做到了照顾自己和尊重他人。";
        return lead + "这段回应用了你你你在指责和贴标签，没有说出自己的感受和影响，不合格。";
      }
    },
    {
      id: "pause", name: "吵架暂停", tagline: "谁先生气谁先输，先停再谈",
      source: "依据 D1 P15（「我说暂停，暂停」）；D2 P69-70（温度线到顶、13 秒关键期）；D3 P19；D3 P38",
      dims: [
        { no: "①", name: "识别升级", ok: "能说出温度线正在上升的信号", bad: "越吵越推进，直到失去理智" },
        { no: "②", name: "及时暂停", ok: "任一方喊停即停，先处理情绪", bad: "「我一定要赢他」" },
        { no: "③", name: "冷静方式", ok: "离开现场/书写/深呼吸，不用冷暴力", bad: "冷战、摔门、拉黑" },
        { no: "④", name: "复盘邀请", ok: "事后约「合适时间地点方式」面对面谈", bad: "不了了之或翻旧账" },
        { no: "⑤", name: "约定回归", ok: "回到「有商有量、彼此包容」的家庭愿景", bad: "反复在同一处爆点吵架" }
      ],
      cKeys: ["识别升级", "识别", "暂停", "冷静", "冷暴力", "复盘", "约定", "温度线", "升级", "深呼吸", "约"],
      bBad: ["必须说清楚", "今天必须", "不说清楚不行", "不吵完", "我一定要赢", "凭什么", "你再说", "你试试", "滚", "闭嘴", "随便你", "爱怎样怎样", "摔门", "冷战", "拉黑", "谁也别", "你看着办", "有本事", "看谁厉害", "别怪我不客气", "少来", "你等着", "大不了"],
      bGood: ["暂停", "停一下", "先停", "先暂停", "冷静", "深呼吸", "离开", "出去走走", "先缓缓", "等会儿再", "等一下再", "晚点再", "回头再", "约个时间", "约个合适", "改天再", "先出去", "情绪上来了", "有点激动", "情绪有点上来", "需要空间", "缓一缓", "先不吵", "停战", "晚点", "约"],
      bGoodTpl: function () {
        return "我们先暂停一下，我现在情绪有点上来了，需要深呼吸冷静一下。等晚点我们约个合适的时间再好好聊，好吗？";
      },
      bBadTpl: function () {
        return "今天必须说清楚，不说清楚谁也别走。你再说一句试试！";
      },
      cGoodTpl: function (c, bOk, snippet) {
        var lead = snippet ? "刚才我在第二幕说的是「" + snippet + "」。 " : "回顾我第二幕说过的话：";
        if (bOk) return lead + "这段回应及时识别到温度线在上升，先暂停并用深呼吸冷静下来，还约了时间再复盘。";
        return lead + "这段回应没有及时暂停，反而越吵越升级，踩了不合格表现，应该先冷静再复盘。";
      }
    },
    {
      id: "counsel", name: "辅导对练", tagline: "潜能开发 4 步 + 化危为机 12 步",
      source: "依据 D2 P59、D3 P15（4 步）；D3 P39-45（12 步完整流程）",
      dims: [
        { no: "①", name: "蹲下来", ok: "物理高度低于/平视对方，不示强", bad: "高高在上「你有什么话你说呀」" },
        { no: "②", name: "聆听", ok: "负能量导出，对方说「没什么了」恢复理性", bad: "边听边讲道理" },
        { no: "③", name: "欣赏", ok: "带归因、平等（数量相等、先后轮换）", bad: "表扬式空夸、双方不等" },
        { no: "④", name: "愿景", ok: "能引导对方说出想要的状态/家庭画面", bad: "直接给建议" },
        { no: "⑤", name: "角色归位", ok: "我是辅导者不站队，让双方自己讲、自己道歉", bad: "替孩子断案、拉偏架" },
        { no: "⑥", name: "收尾", ok: "学到什么→击掌→感谢→拥抱→回到学习/事情", bad: "情绪处理完就散场" }
      ],
      cKeys: ["蹲下来", "聆听", "欣赏", "归因", "愿景", "角色归位", "站队", "收尾", "不站队", "情绪"],
      bBad: ["你错了", "就是你的错", "你的不对", "应该道歉", "听我的", "我来判", "我来评", "你不该", "你必须", "你应该", "让着他", "别跟他计较", "他是弟弟", "你是姐姐", "给我道歉", "马上道歉", "这都不懂", "别哭了", "有什么好", "我来定", "就按我说", "姐姐不对", "妹妹不对"],
      bGood: ["看来你", "听起来", "你是不是", "是不是觉得", "很委屈", "很难受", "很伤心", "很生气", "我听到了", "我在听", "愿意听", "谢谢你愿意", "欣赏", "因为你", "你希望", "你想要", "你期待", "如果", "愿景", "慢慢说", "慢慢讲", "你觉得呢", "你怎么想", "我们一起", "心疼", "愿意"],
      bGoodTpl: function (c) {
        return "听起来你真的很" + c.emotion + "，谢谢你愿意把心里的话说出来，我听到了。我欣赏你愿意面对这件事，那你希望接下来是什么样子呢？";
      },
      bBadTpl: function () {
        return "这明显就是你的不对，听我的，赶紧去道歉。这事我来判，你别再说了。";
      },
      cGoodTpl: function (c, bOk, snippet) {
        var lead = snippet ? "刚才我在第二幕说的是「" + snippet + "」。 " : "回顾我第二幕说过的话：";
        if (bOk) return lead + "这段回应先蹲下来聆听对方的情绪，又用欣赏接住对方，还引导对方说出想要的愿景，没有站队。";
        return lead + "这段回应没有蹲下来聆听，直接站队断案，没做到角色归位，不合格。";
      }
    }
  ];

  var C_BAD_DEMO = "B 说得挺好的，很准确，没什么问题。";

  /* ---------------- 12 道案例（5.2 原文 + 为原型补充的示范回答） ---------------- */
  var CASES = [
    {
      id: "ABC-01", no: 1, code: "ABC-01", speaker: "女儿（7岁半）",
      line: "我就是不想活在这个世上了，学习太痛苦了。",
      scene: "亲子", grid: "子女困惑区", tech: "聆听＋剥洋葱", group: "listen4",
      topic: "「学习太痛苦了、不想活在这个世上」", emotion: "痛苦",
      emotions: ["痛苦", "难受", "绝望", "伤心", "累", "崩溃", "想哭"],
      facts: ["不想活", "学习", "不想上学", "痛苦", "活着"],
      aDemo: "我就是不想再这样活下去了，每天学习真的太痛苦、太难受了，我都快崩溃了。",
      aBad: "我就是不想去上学了，作业太多了。"
    },
    {
      id: "ABC-02", no: 2, code: "ABC-02", speaker: "儿子（在哭）",
      line: "姐姐抢走了我的玩具。",
      scene: "亲子", grid: "子女困惑区", tech: "事实＋情绪分开听", group: "listen4",
      topic: "「姐姐抢走了我的玩具」", emotion: "委屈",
      emotions: ["委屈", "伤心", "难过", "生气", "害怕", "失落"],
      facts: ["姐姐", "玩具", "抢"],
      aDemo: "姐姐刚刚把我的玩具抢走了，我特别委屈，也很难过。",
      aBad: "姐姐把我的玩具拿走了，那是我的。"
    },
    {
      id: "ABC-03", no: 3, code: "ABC-03", speaker: "孩子",
      line: "我讨厌子俊，我希望他没生出来。",
      scene: "亲子", grid: "子女困惑区", tech: "精准情绪（失落）", group: "listen4",
      topic: "「我讨厌子俊，希望他没生出来」", emotion: "失落",
      emotions: ["失落", "讨厌", "生气", "委屈", "嫉妒", "难过", "伤心"],
      facts: ["子俊", "没生出来", "讨厌", "弟弟", "妈妈"],
      aDemo: "我讨厌子俊，我希望他没生出来，我真的很失落、很委屈。",
      aBad: "我不喜欢子俊，他老是跟着妈妈。"
    },
    {
      id: "ABC-04", no: 4, code: "ABC-04", speaker: "学生",
      line: "我想休学，老师总骂我们班笨。",
      scene: "青春期", grid: "子女困惑区", tech: "聆听不下结论", group: "listen4",
      topic: "「想休学、老师总骂我们班笨」", emotion: "委屈",
      emotions: ["委屈", "生气", "难受", "失望", "害怕", "无助"],
      facts: ["休学", "老师", "骂", "班", "学校"],
      aDemo: "我真的想休学了，老师总是骂我们班笨，我特别委屈、特别难受。",
      aBad: "老师骂我们班笨，我不想读书了。"
    },
    {
      id: "ABC-05", no: 5, code: "ABC-05", speaker: "孩子",
      line: "我的成绩 70 分，我确实尽力了。",
      scene: "学习", grid: "子女困惑区", tech: "挫败感 / 兜底情绪词", group: "listen4",
      topic: "「考了 70 分、我确实尽力了」", emotion: "挫败",
      emotions: ["挫败", "难过", "失望", "无助", "委屈", "沮丧", "担心", "伤心"],
      facts: ["成绩", "70", "尽力", "分数", "考"],
      aDemo: "我这次成绩只有 70 分，我真的已经尽力了，心里挺挫败、挺难过的。",
      aBad: "我这次考了 70 分，我已经很努力了。"
    },
    {
      id: "ABC-06", no: 6, code: "ABC-06", speaker: "学员（姐姐）",
      line: "我儿子一米八了，我怎么爱？",
      scene: "青春期", grid: "子女困惑区", tech: "六层聆听", group: "listen4",
      topic: "「儿子 17 岁一米八了，我不知道怎么爱」", emotion: "无助",
      emotions: ["无助", "困惑", "着急", "伤心", "失落", "无奈", "委屈"],
      facts: ["儿子", "一米八", "怎么爱", "17", "大"],
      aDemo: "我儿子都 17 岁、一米八了，我真的不知道该怎么爱他了，心里特别无助、特别困惑。",
      aBad: "我儿子 17 岁，一米八了，我不知道怎么办。"
    },
    {
      id: "ABC-07", no: 7, code: "ABC-07", speaker: "妈妈",
      line: "一听到你叹气我就难受。",
      scene: "亲子", grid: "和谐区", tech: "一声叹息法 / 我状况拆句", group: "consistent",
      topic: "「一听到你叹气我就难受」", emotion: "难受",
      emotions: ["难受", "心疼", "无奈", "担心", "委屈"],
      facts: ["叹气", "听到", "吸烟", "妈妈"],
      aDemo: "我一听到你叹气，心里就特别难受，也很担心你的身体。",
      aBad: "妈妈一听到你叹气就不说话了。"
    },
    {
      id: "ABC-08", no: 8, code: "ABC-08", speaker: "爸爸",
      line: "电视声音开得这么大，我没法集中精力工作，真的很烦躁。",
      scene: "亲子", grid: "父母困惑区", tech: "我状况三步", group: "consistent",
      topic: "「电视声音开得很大，我没法集中精力工作，真的很烦躁」", emotion: "烦躁",
      emotions: ["烦躁", "生气", "着急", "难受", "焦虑"],
      facts: ["电视", "声音", "集中精力", "工作", "烦躁"],
      aDemo: "电视声音开得这么大，我没法集中精力工作，真的很烦躁。",
      aBad: "电视声音开得很大。"
    },
    {
      id: "ABC-09", no: 9, code: "ABC-09", speaker: "孩子（凌晨 2 点回家）",
      line: "你烦不烦，你可以早点睡嘛？",
      scene: "青春期", grid: "父母困惑区", tech: "聆听＋欣赏＋我状况", group: "pause",
      topic: "「凌晨 2 点回家，被问就回一句你烦不烦」", emotion: "烦躁",
      emotions: ["烦", "烦躁", "生气", "不耐烦", "委屈", "害怕"],
      facts: ["凌晨", "回家", "早点睡", "烦", "管我"],
      aDemo: "我凌晨两点才回家，你一问我我就特别烦、特别生气，你能不能别管我。",
      aBad: "我凌晨两点才回家。"
    },
    {
      id: "ABC-10", no: 10, code: "ABC-10", speaker: "学员（老师）",
      line: "学生说我讲得太难，我说铃响后再讲。",
      scene: "学习", grid: "和谐区", tech: "客观描述＋欣赏", group: "listen4",
      topic: "「学生说讲得太难，铃响后再讲，走出去的孩子又坐回来了」", emotion: "欣慰",
      emotions: ["欣慰", "开心", "感动", "欣赏", "高兴", "温暖"],
      facts: ["学生", "讲得太难", "铃响", "坐回去", "走出去", "老师"],
      aDemo: "有个学生说我讲得太难，我说铃响后再讲；结果走出去的孩子又坐回来了，我真的很欣慰、很感动。",
      aBad: "学生说讲得太难，我让他们铃响后再讲。"
    },
    {
      id: "ABC-11", no: 11, code: "ABC-11", speaker: "妹妹 / 姐姐",
      line: "妈妈，姐姐推我了，我的腿好痛。",
      detail: "姐姐接着说：我今天作业很多，写了两小时才写完一门，她给我画了几朵花，这让我怎么交嘛。",
      scene: "亲子", grid: "冲突区", tech: "12 步化危为机", group: "counsel",
      topic: "「姐姐推了我、妹妹在姐姐本子上画花」", emotion: "委屈",
      emotions: ["委屈", "生气", "难过", "伤心", "痛", "害怕"],
      facts: ["姐姐", "推", "腿", "痛", "妈妈", "画花", "作业"],
      aDemo: "妈妈，姐姐刚刚推我了，我的腿好痛，我特别委屈、特别生气。",
      aBad: "姐姐推了我。"
    },
    {
      id: "ABC-12", no: 12, code: "ABC-12", speaker: "学员",
      line: "我跟老公说学 3900，跟他说成 390。",
      scene: "夫妻", grid: "父母困惑区", tech: "一致性表达 / 写信", group: "consistent",
      topic: "「把学费 3900 跟老公说成了 390」", emotion: "着急",
      emotions: ["着急", "紧张", "担心", "不好意思", "懊恼", "心虚", "焦虑"],
      facts: ["老公", "3900", "390", "说成", "学费"],
      aDemo: "我跟老公说学费 3900，结果说成了 390，我现在又着急又有点不好意思。",
      aBad: "我跟老公把 3900 说成了 390。"
    }
  ];

  /* 全局情绪词库（摘自资料「完整情绪词库」+ 常用词，用于 A 表达方判定情绪词） */
  var EMOTION_WORDS = [
    "喜悦", "高兴", "开心", "快乐", "兴奋", "幸福", "欣慰", "感动", "感激", "自豪", "骄傲", "期待", "满足", "舒坦",
    "甜蜜", "痛快", "舒适", "愉快", "惊喜", "温暖", "安心", "踏实", "放松",
    "痛苦", "难受", "伤心", "难过", "失望", "悲观", "委屈", "悲伤", "心酸", "沮丧", "心寒", "失落", "孤单", "孤独",
    "寂寞", "冷清", "难受",
    "恐惧", "害怕", "担心", "焦虑", "着急", "恐慌", "不安", "惊慌", "后怕", "紧张", "忐忑", "慌张", "心慌",
    "愧疚", "内疚", "自责", "后悔", "懊恼", "羞愧", "惭愧", "尴尬", "丢脸", "丢人",
    "愤怒", "生气", "恼火", "窝火", "气愤", "怨恨", "嫉妒", "妒忌", "反感", "厌恶", "不爽", "讨厌", "不耐烦",
    "烦闷", "烦躁", "心烦", "厌烦", "烦恼", "苦恼", "郁闷", "纠结", "迷茫", "无助", "无奈", "挫败", "崩溃", "心累",
    "累了", "太累", "好累", "想哭", "心痛", "心疼", "绝望", "麻木", "压抑", "憋屈", "羞耻", "苦恼", "困惑", "犹豫",
    "烦", "痛", "不好意思", "心虚"
  ];

  var GROUP_ORDER = ["listen4", "consistent", "pause", "counsel"];
  /* 演示节点默认用题：每组的代表案例（后台可改配任意组 + 案例） */
  var GROUP_DEFAULT_CASE = { listen4: "ABC-01", consistent: "ABC-08", pause: "ABC-09", counsel: "ABC-11" };

  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, ""); }
  function hasAny(text, list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i] && text.indexOf(list[i]) >= 0) return list[i];
    }
    return "";
  }
  function groupById(id) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) return GROUPS[i];
    return GROUPS[0];
  }
  function caseById(id) {
    for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return CASES[i];
    return CASES[0];
  }

  function splitSentences(text) {
    var raw = String(text == null ? "" : text).trim();
    if (!raw) return [];
    var out = [], buf = "";
    raw.split("").forEach(function (ch) {
      buf += ch;
      if ("。！？!?；;\n".indexOf(ch) >= 0) {
        if (buf.trim()) out.push(buf.trim());
        buf = "";
      }
    });
    if (buf.trim()) out.push(buf.trim());
    return out.length ? out : [raw];
  }

  /* ---------------- A 表达方判定：事实 + 情绪 ---------------- */
  function judgeA(caseId, text) {
    var c = caseById(caseId);
    var t = norm(text);
    if (!t) return { ok: false, reason: "没有听到你的发言。A 表达方要说出事实 + 情绪。" };
    var emo = hasAny(t, c.emotions || []) || hasAny(t, EMOTION_WORDS);
    var fact = hasAny(t, c.facts || []) || t.length >= 14;
    if (!emo) {
      return {
        ok: false,
        reason: "没达到 A 表达方的要求：只说了事情，没有说出此刻的情绪词（如「" + c.emotion + "」「难受」「委屈」）。",
        dims: ["事实", "情绪"]
      };
    }
    if (!fact) {
      return {
        ok: false,
        reason: "没达到 A 表达方的要求：只说了情绪，没有交代发生了什么事实（哪一刻、哪件事）。",
        dims: ["事实"]
      };
    }
    return { ok: true, hits: ["事实", "情绪词「" + emo + "」"], reason: "准确：说出了事实，也准确说出了情绪词「" + emo + "」。" };
  }

  /* ---------------- B 聆听方判定：按组判定维度 ---------------- */
  function judgeB(groupId, caseId, text) {
    var g = groupById(groupId);
    var c = caseById(caseId);
    var t = norm(text);
    if (!t) return { ok: false, reason: "没有听到你的发言，请用本组练习技术回应。" };
    var bad = hasAny(t, g.bBad);
    var good = hasAny(t, g.bGood);

    if (g.id === "listen4") {
      if (bad) return { ok: false, badHit: bad, reason: "踩了不合格表现：先讲道理、先处理事情（你说到「" + bad + "」）。本组要求①先处理心情：先把对方情绪词说出来，让对方愿意继续说。" };
      if (!good) return { ok: false, reason: "没达到合格标准①先处理心情：没有说出对方的情绪词，也没让对方感到被听见。先接住情绪，再处理事情。" };
      var hits = ["①先处理心情"];
      if (/看来你|听起来|你是不是|是不是|是这样吗|对吗|是这意思吗/.test(t)) hits.push("②事实与情绪分开");
      hits.push("⑤不越界");
      return { ok: true, goodHit: good, hits: hits, reason: "准确：先接住了对方的情绪，把情绪词说出来了，也没有越界讲道理。" };
    }
    if (g.id === "consistent") {
      if (bad) return { ok: false, badHit: bad, reason: "踩了不合格表现：用「你你你」、贴标签（你说到「" + bad + "」）。一致性表达要用「你行为—我影响—我感受」，不指责。" };
      var selfFeel = /我[^。！？]{0,12}(生气|难过|伤心|失望|担心|着急|焦虑|烦躁|难受|委屈|害怕|不舒服|心寒|无力|挫败|心疼|痛苦|紧张|不安|郁闷|不开心|不好受)/.test(t);
      var impactCue = /当|时候|影响|没法|不能|睡不着|希望|因为|听到|看到|你把|你总是|你一直|刚才|老是|每次/.test(t) || t.length >= 14;
      if (!selfFeel) return { ok: false, reason: "没达到合格标准①照顾自己：没有说出自己的感受与影响（例如「我很着急」「我心里有点难过」）。" };
      if (!impactCue) return { ok: false, reason: "没达到合格标准②尊重他人：还要说清「你行为—我影响—我感受」里的具体行为或影响。" };
      return { ok: true, goodHit: good, hits: ["①照顾自己", "②尊重他人", "④内外一致"], reason: "准确：用「你行为—我影响—我感受」说出了自己的感受和影响，没有指责或贴标签。" };
    }
    if (g.id === "pause") {
      if (bad) return { ok: false, badHit: bad, reason: "踩了不合格表现：越吵越推进、没有暂停（你说到「" + bad + "」）。本组要求②及时暂停：任一方喊停即停，先处理情绪。" };
      if (!good) return { ok: false, reason: "没达到合格标准②及时暂停：没有识别升级并喊停（如「我们先暂停一下」「我需要冷静一下」）。" };
      var ph = ["②及时暂停"];
      if (/深呼吸|冷静|离开|出去走走|缓缓|缓一缓/.test(t)) ph.push("③冷静方式");
      if (/约|晚点|回头|改天|合适的时间|好好聊/.test(t)) ph.push("④复盘邀请");
      return { ok: true, goodHit: good, hits: ph, reason: "准确：识别到温度线在上升，先喊暂停，用深呼吸/冷静处理情绪，并约了时间再谈。" };
    }
    /* counsel */
    if (bad) return { ok: false, badHit: bad, reason: "踩了不合格表现：站队 / 断案 / 直接给建议（你说到「" + bad + "」）。辅导对练要蹲下来聆听，不站队。" };
    if (!good) return { ok: false, reason: "没达到合格标准：没有蹲下来聆听、欣赏或引导愿景。先接住情绪，再欣赏，再问对方想要什么。" };
    var ch = [];
    if (/看来你|听起来|是不是|我在听|愿意听|慢慢|我听到了|心疼/.test(t)) ch.push("①蹲下来·②聆听");
    if (/欣赏|归因|因为你/.test(t)) ch.push("③欣赏");
    if (/希望|想要|期待|愿景|如果|你觉得呢|怎么想/.test(t)) ch.push("④愿景");
    ch.push("⑤角色归位");
    return { ok: true, goodHit: good, hits: ch, reason: "准确：先蹲下来聆听，用带归因的欣赏接住对方，再引导对方说出愿景，没有站队。" };
  }

  /* 给 B 的判定补上「关键句」定位（供 C 点选） */
  function locateKey(bResult, bText) {
    var sents = splitSentences(bText);
    var keyWord = bResult.badHit || bResult.goodHit || "";
    var idx = 0;
    if (keyWord) {
      for (var i = 0; i < sents.length; i++) {
        if (sents[i].indexOf(keyWord) >= 0) { idx = i; break; }
      }
    }
    bResult.sentences = sents;
    bResult.keyIndex = idx;
    return bResult;
  }

  /* ---------------- C 观察评判方判定：选对关键句 + 理由命中维度 ---------------- */
  var C_NEG = ["不合格", "踩雷", "做错了", "没做到", "未达到", "不应该", "说反了", "搞错了"];
  var C_PROBLEM = ["不合格", "踩雷", "没做到", "未达到", "不应该", "讲道理", "给建议", "越界", "指责", "贴标签", "升级", "站队", "断案", "不够", "不对", "错误", "问题", "没有", "没接住", "没先"];
  var C_PRAISE = ["做得很好", "说得很好", "很准确", "符合标准", "没问题", "对了", "很棒", "挺好"];

  /* 判断 C 的发言有没有提到用户在第二幕说过的内容（关键词二元组重合 / 原句片段） */
  function mentionsB(bText, cText) {
    var c = norm(cText);
    if (!c) return false;
    var rawB = String(bText == null ? "" : bText);
    var parts = rawB.split(/[。！？!?；;，,\n]/);
    for (var i = 0; i < parts.length; i++) {
      var p = norm(parts[i]);
      if (p.length >= 4 && c.indexOf(p) >= 0) return true;
    }
    var b = norm(rawB);
    if (!b) return false;
    var set = {};
    for (var bi = 0; bi < b.length - 1; bi++) set[b.slice(bi, bi + 2)] = true;
    var seen = {}, hit = 0;
    for (var ci = 0; ci < c.length - 1; ci++) {
      var g2 = c.slice(ci, ci + 2);
      if (set[g2] && !seen[g2]) { seen[g2] = true; hit += 1; }
    }
    return hit >= 2;
  }

  function judgeC(groupId, bResult, bText, text) {
    var g = groupById(groupId);
    var t = norm(text);
    if (!t) return { ok: false, reason: "没有听到你的发言。回顾你第二幕说过的话，再对照本组判定维度说出你的点评理由。" };
    if (!mentionsB(bText, text)) {
      return { ok: false, reason: "没有提到你在第二幕说过的内容。先提到你第二幕说过的内容，再点评它是否符合本组判定维度。" };
    }
    var key = hasAny(t, g.cKeys);
    if (!key) {
      return { ok: false, reason: "理由没有对应到本组判定维度。要说出第二幕那句话符合/违反了哪一条合格标准或不合格表现（如「" + g.dims[0].name + "」）。" };
    }
    if (bResult && bResult.ok) {
      var neg = hasAny(t, C_NEG);
      if (neg) return { ok: false, reason: "第二幕那句话是符合合格标准的，观察结论说反了（你说到「" + neg + "」）。" };
      return { ok: true, hits: ["提及第二幕内容", "观察维度：" + key], reason: "观察准确：提到了第二幕说过的内容，也对照本组判定维度说明了理由。" };
    }
    var problem = hasAny(t, C_PROBLEM);
    if (!problem) {
      return { ok: false, reason: "第二幕那句话其实踩了不合格表现，要指出具体问题，不能只说好或只说维度名。" };
    }
    return { ok: true, hits: ["提及第二幕内容", "观察维度：" + key], reason: "观察准确：提到了第二幕说过的内容，并指出了问题，对应到本组的判定维度。" };
  }

  /* ---------------- 配置：一个练节点 = 1 组练习技术 + 1 道案例 ---------------- */
  function configFor(role, ci, li, ki, params) {
    params = params || {};
    var groupId = params.group || "";
    var caseId = params.case || "";
    if (groupId && !GROUPS.some(function (g) { return g.id === groupId; })) groupId = "";
    if (caseId && !CASES.some(function (c) { return c.id === caseId; })) caseId = "";
    if (!caseId && !groupId) {
      var idx = (Math.abs(parseInt(ci, 10) || 0) + Math.abs(parseInt(li, 10) || 0)) % GROUP_ORDER.length;
      groupId = GROUP_ORDER[idx];
      caseId = GROUP_DEFAULT_CASE[groupId];
    } else if (!groupId) {
      groupId = caseById(caseId).group;
    } else if (!caseId) {
      caseId = GROUP_DEFAULT_CASE[groupId];
    }
    return {
      role: role || "student",
      groupId: groupId,
      group: groupById(groupId),
      caseId: caseId,
      caseObj: caseById(caseId),
      hearts: HEARTS
    };
  }

  /* 演示语音文本：每个角色有「标准答法」与「踩雷说法」 */
  function demoText(which, groupId, caseId, bResult, bText) {
    var g = groupById(groupId);
    var c = caseById(caseId);
    if (which === "A-good") return c.aDemo;
    if (which === "A-bad") return c.aBad;
    if (which === "B-good") return g.bGoodTpl(c);
    if (which === "B-bad") return g.bBadTpl(c);
    if (which === "C-good") {
      var snippet = "";
      if (bText) {
        var clean = String(bText).replace(/\s+/g, " ").trim();
        snippet = clean.length > 18 ? clean.slice(0, 18) + "…" : clean;
      }
      return g.cGoodTpl(c, !!(bResult && bResult.ok), snippet);
    }
    if (which === "C-bad") return C_BAD_DEMO;
    return "";
  }

  global.AbcData = {
    HEARTS: HEARTS,
    ROLES: ROLES,
    GROUPS: GROUPS,
    CASES: CASES,
    SELF_CHECK: SELF_CHECK,
    EMOTION_WORDS: EMOTION_WORDS,
    groupById: groupById,
    caseById: caseById,
    splitSentences: splitSentences,
    judgeA: judgeA,
    judgeB: judgeB,
    locateKey: locateKey,
    mentionsB: mentionsB,
    judgeC: judgeC,
    configFor: configFor,
    demoText: demoText
  };
})(typeof window !== "undefined" ? window : globalThis);
