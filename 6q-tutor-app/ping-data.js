/* 评节点演示数据：评题库 + 节点配置（与后台「评题库」演示数据字段一致）。
   正式环境由后台内容配置里选中的题目与「满血奖励积分」下发。 */
(function (global) {
  "use strict";

  var BANK = [
    {
      id: "PING-Q001", code: "PING-Q001", status: "启用", sort: 1,
      stem: "情绪来的时候，先做什么更有助于好好沟通？",
      options: ["马上把道理讲明白", "先接住自己的情绪，再表达", "把情绪憋回去不说", "换一个话题绕过去"],
      answer: 1
    },
    {
      id: "PING-Q002", code: "PING-Q002", status: "启用", sort: 2,
      stem: "孩子说「同学不跟我玩」，很委屈。这时更适合先做什么？",
      options: ["马上教他怎么去解决", "说这没什么大不了", "积极聆听，先同理他的感受", "提醒他别太敏感"],
      answer: 2
    },
    {
      id: "PING-Q003", code: "PING-Q003", status: "启用", sort: 3,
      stem: "表达对孩子的期待时，「我状况」更强调什么？",
      options: ["用「你应该」开头", "描述事实和自己的感受", "把以前的事一起翻出来", "先让孩子认错"],
      answer: 1
    },
    {
      id: "PING-Q004", code: "PING-Q004", status: "启用", sort: 4,
      stem: "夫妻教育方式不一致时，第一步更建议怎么做？",
      options: ["当着孩子面先争出对错", "私下对齐共同的目标", "各管各的互不干涉", "让孩子自己选边站"],
      answer: 1
    },
    {
      id: "PING-Q005", code: "PING-Q005", status: "启用", sort: 5,
      stem: "关于孩子的学习，下面哪一句更贴近本课的方法？",
      options: ["一次学会就永远不会忘", "情绪稳定时更容易学进去", "压力越大效果越好", "孩子应该一直保持专注"],
      answer: 1
    }
  ];

  var NODE_PRESETS = {
    "student:0-0-8": { questionIds: ["PING-Q001", "PING-Q002", "PING-Q003", "PING-Q004", "PING-Q005"], reward: 10 },
    "student:0-1-8": { questionIds: ["PING-Q002", "PING-Q003", "PING-Q004"], reward: 8 },
    "student:0-2-8": { questionIds: ["PING-Q001", "PING-Q005"], reward: 5 }
  };
  var DEFAULT_NODE = { questionIds: ["PING-Q001", "PING-Q002", "PING-Q003", "PING-Q004", "PING-Q005"], reward: 10 };

  function activeQuestions() {
    return BANK.filter(function (q) { return q.status === "启用"; });
  }
  function questionById(id) {
    return BANK.filter(function (q) { return q.id === id; })[0] || null;
  }
  function configFor(role, ci, li, ki) {
    var key = (role || "student") + ":" + (ci || 0) + "-" + (li || 0) + "-" + (ki || 0);
    var preset = NODE_PRESETS[key] || DEFAULT_NODE;
    var ids = (preset.questionIds || []).filter(function (id) {
      var q = questionById(id);
      return q && q.status === "启用";
    });
    if (!ids.length) {
      ids = activeQuestions().map(function (q) { return q.id; });
    }
    var reward = parseInt(preset.reward, 10);
    if (!(reward >= 1 && reward <= 999)) reward = 10;
    return {
      questionIds: ids.slice(),
      reward: reward,
      questions: ids.map(questionById)
    };
  }

  global.PingData = {
    bank: BANK,
    nodePresets: NODE_PRESETS,
    defaultNode: DEFAULT_NODE,
    activeQuestions: activeQuestions,
    questionById: questionById,
    configFor: configFor
  };
})(window);
