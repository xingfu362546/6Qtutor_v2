/* 导学师演示只借用情绪词页面。额度、积分和补给包仍属 AI 专区，这里不扣。 */
(function (global) {
  "use strict";
  global.AIQuota = {
    ready: function () { return Promise.resolve(); },
    onChange: function () {},
    quotaText: function () { return "免费额度剩余 1 次"; }
  };
  global.AIQuotaUI = {
    costHint: function () { return ""; },
    charge: function () { return Promise.resolve(); }
  };
})(window);
