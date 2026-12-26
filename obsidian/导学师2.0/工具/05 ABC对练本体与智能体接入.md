---
tags:
  - 6Q/导学师2.0
  - 类型/工具
status: 已确认
updated: 2026-12-27
---

# ABC 对练本体与智能体接入

> 2026-12-27 搭建并发布。对应 [[工具/04 ABC对练]] 的实战化：把 A/B/C 三幕判定从原型本地规则迁到「元枢本体平台」的只读本体 + 智能体，前端用文字输入、按 JSON 取结构化判定结果展示。
> 本体平台：`D:\Cursor\ontology`（后端 `http://127.0.0.1:8001`，前端 `http://127.0.0.1:5177`；账号 `admin`）。
> 原型页面：`6q-tutor-app/abc.html`（`#/tutor/abc`）。

## 一、本次搭建概览

| 项 | 值 |
| --- | --- |
| 本体 code | `abc_practice`（ABC 对练） |
| 本体版本 | `v1`（已发布 / active） |
| 智能体名称 | **ABC 对练教练 Q仔** |
| 智能体 ID | `11ab9b96-a91b-4c40-a399-7d95ba284487`（以平台 `/api/v1/agents` 查询为准） |
| 智能体状态 | `published`（在线 v1） |
| 结构化库 | `D:\Cursor\ontology\local-data\abc_practice.db`（本地 SQLite，只读） |
| 种子 JSON | `D:\Cursor\ontology\local-data\abc_practice_seed.json` |
| 数据源脚本 | `scripts/export_abc_practice_seed.mjs`（从 `6q-tutor-app/abc-data.js` 导出） |
| 动作模式 | `auto`（只读 SQL 自动执行；8 个动作全部只读） |
| 平台文档 | `D:\Cursor\ontology\docs\abc-practice-ontology.md` |

## 二、搭建脚本（`D:\Cursor\ontology\scripts\`）

按顺序执行（均幂等，可重复跑）：

| 顺序 | 脚本 | 作用 |
| --- | --- | --- |
| 1 | `export_abc_practice_seed.mjs` | `node export_abc_practice_seed.mjs`：读取 `6q-tutor-app/abc-data.js`（4 组 / 12 案例 / 108 情绪词）导出 `local-data/abc_practice_seed.json` |
| 2 | `abc_practice_seed.py` | 重建 `local-data/abc_practice.db` 7 张表（练习组 4 / 判定维度 21 / 案例 12 / 案例情绪词 76 / 案例事实词 60 / 组关键词 404 / 情绪词 108） |
| 3 | `abc_practice_sql.py` | 8 个只读动作 SQL 与列标签（查询 + A/B/C 判定） |
| 4 | `register_abc_practice_ontology.py` | 建只读 SQLite 连接 `abc_practice` → 7 个表资产 → 本体 `abc_practice` → 7 对象 / 5 关系 / 8 动作 → 内容变化才发布新版本 |
| 5 | `register_abc_practice_agent.py` | 建/更新智能体「ABC 对练教练 Q仔」（绑定本体发布版本、7 对象、动作模式 auto、提示词含三幕流程与扣心规则） |
| 6 | `verify_abc_practice.py` | 真实对话验收：`python verify_abc_practice.py`；通过后 `--publish` 发布智能体版本（平台要求先通过真实对话测试才能发布） |

## 三、本体数据模型

对象（7）：`PracticeGroup` 练习组、`PracticeDimension` 判定维度、`PracticeCase` ABC 案例、`CaseEmotionKeyword` 案例情绪词、`CaseFactKeyword` 案例事实关键词、`GroupKeyword` 组关键词、`EmotionWord` 情绪词库。

关系（5）：判定维度→练习组、案例→默认练习组、案例情绪词→案例、案例事实词→案例、组关键词→练习组。

### 只读动作（8）

| 动作名 | 入参 | 关键返回列（`tool_runs[].result.output.columns`） |
| --- | --- | --- |
| 查询练习组 | `group`（可选，代码或中文名） | `group_code, group_name, tagline, dimensions, source` |
| 查询案例库 | `group_code, scene, grid, keyword, limit`（均可选） | `case_code, speaker, line, scene, grid, tech, group_code, group_name, topic, core_emotion` |
| 查看案例详情 | `case_code`（必填） | `case_code, speaker, line, detail, scene, grid, tech, group_code, group_name, tagline, topic, core_emotion, dimension_names, dimensions, emotions, facts` |
| 随机抽案例 | `group_code, scene`（可选） | 同案例字段（随机 1 条） |
| 查询示范答法 | `case_code`（必填） | `case_code, topic, core_emotion, a_demo, a_bad, b_good_tpl, b_bad_tpl, c_good_tpl_ok, c_good_tpl_bad` |
| **判定A表达方** | `case_code, text` | `case_code, speaker, topic, core_emotion, has_emotion, has_fact, ok, verdict, emotion_hit, fact_hit, reason, hits` |
| **判定B聆听方** | `group_code, case_code, text` | `group_code, group_name, case_code, ok, verdict, bad_hit, good_hit, reason, hits` |
| **判定C观察评判方** | `group_code, b_text, b_verdict, text` | `group_name, mentions_b, key_hit, ok, verdict, reason, hits` |

判定口径（2026-12-23 调整后）：
- A 表达方：说出事实 + 至少一个情绪词 → `ok=1`。
- B 聆听方：按本组合格/不合格关键词与判定条件（一致性表达另校「我+感受」及行为/影响线索）。
- C 观察评判方：**不再点选句子**，`mentionsB` 校验发言提及第二幕说过的内容（原句片段或二元组重合）+ 维度关键词命中 + 结论与 B 一致；`b_verdict` 由前端传第二幕判定（准确 / 不准确）。

## 四、智能体调用方式

### 1. 认证调试接口（JWT，可持久化多轮会话）

`POST http://127.0.0.1:8001/api/v1/agents/{agent_id}/chat`

- 请求头：`Authorization: Bearer {token}`（`POST /api/v1/auth/login` 换取）
- 请求体 JSON：

```json
{
  "question": "用户输入的文字",
  "stream": false,
  "conversation_id": "可选；第一次不传，返回里带 conversation_id，后续同一会话传入"
}
```

- 另外 `POST /api/v1/agents/{agent_id}/conversations` 可先建会话拿到 `id`；`GET /api/v1/agents/{agent_id}/api-info` 可取 `endpoint / api_key / curl`（需要管理员/编辑权限，api_key 勿写入前端仓库）。

### 2. 开放接口（X-Agent-Key，前端/生产推荐）

`POST http://127.0.0.1:8001/api/v1/open/agents/{agent_id}/chat`

- 请求头：`Content-Type: application/json`、`X-Agent-Key: {api_key}`
- 请求体：

```json
{
  "stream": false,
  "messages": [
    { "role": "user", "content": "我想练习聆听四步的 ABC-02 案例" },
    { "role": "assistant", "content": "……上一轮回答……" },
    { "role": "user", "content": "姐姐刚刚把我的玩具抢走了，我特别委屈，也很难过。" }
  ]
}
```

- 开放接口不存会话，**前端要自己维护 messages 历史数组**（含 assistant 回答），每轮把完整历史 + 新用户输入发上来；否则第 2、3 幕智能体拿不到第二幕原话。

### 3. 生产建议

- 前端 → 业务后端 → 元枢开放接口，`X-Agent-Key` 留在后端，不下发浏览器。
- 文字输入阶段前端直接把用户输入作为 `question` / 最后一条 user message 发送；TTS 生产环境部署后，读返回的 `answer` 文本转语音（前端做 markdown 轻清洗）。

## 五、返回 JSON 结构与前端取数（重点）

### 1. 顶层结构

```json
{
  "id": "run-id",
  "agent_id": "…",
  "version": 1,
  "status": "completed",
  "question": "用户输入",
  "answer": "给用户看的自然语言回答（纯文本/Markdown，可直接展示或转 TTS）",
  "steps": [{ "category": "action", "tool": "run_action", "label": "提出业务行动", "arguments": {}, "summary": "…" }],
  "tool_runs": [
    {
      "tool": "run_action",
      "arguments": { "action_id": "…", "params": { "case_code": "ABC-02", "text": "用户原话" } },
      "success": true,
      "summary": "已执行「判定A表达方」：查询完成，共 1 条，本次返回 1 条",
      "result": {
        "success": true,
        "simulated": false,
        "message": "…",
        "output": {
          "rows_returned": 1,
          "columns": ["case_code", "…", "ok", "verdict", "reason", "hits"],
          "data": [["ABC-02", "…", 1, "准确", "…", "事实,情绪词「委屈」"]],
          "markdown": ""
        }
      },
      "resultCount": 1
    }
  ],
  "pending_actions": [],
  "error": null,
  "content": "同 answer",
  "suggestions": [],
  "actions": []
}
```

### 2. 取数原则（给前端）

1. **判定结果不要从 `answer` 文本里抠**（自然语言不稳定、易多字少字）。结构化判定统一从 `tool_runs` 取。
2. 遍历 `tool_runs`，用 `summary` 或 `arguments.action_id` 匹配动作名：
   - 包含 `判定A表达方` → A 幕判定
   - 包含 `判定B聆听方` → B 幕判定
   - 包含 `判定C观察评判方` → C 幕判定
3. 每条 `run.result.output` 中：`columns` 是列名数组，`data[0]` 是同一行值数组；把二者 `zip` 成对象后，前端用字段：
   - `ok`：`1` 准确 / `0` 不准确
   - `verdict`：`准确` / `不准确`
   - `reason`：判定原因（弹窗正文）
   - `hits`：命中维度，逗号为分隔的字符串（如 `"事实,情绪词「委屈」"`），前端 `split(",")` 渲染 chips；空串表示无
   - 其余：A 幕 `emotion_hit/fact_hit/core_emotion`；B 幕 `bad_hit/good_hit/group_name`；C 幕 `mentions_b/key_hit`
4. **若本轮 `tool_runs` 没有判定动作**（开场抽题、讲解规则、兜底回复等）：只展示 `answer`，不弹判定弹窗、不扣心、不推进幕。
5. `status !== "completed"` 或 `success=false`：展示"网络/服务异常，请重试"，本轮不扣心。
6. 心数、幕次、结算由**前端本地状态维护**（智能体提示词也要求它报心数，但业务状态以前端为准）：
   - 初始 3 颗心；某幕判定 `ok=0` → 扣 1 心；心到 0 立即结束（不通过）；三幕完成且心 > 0 → 通过。
   - 每幕只采信本轮对应角色的那一条判定；同一轮出现多条取最后一条判定动作。

### 3. JS 提取示例（可直接放到 `abc.html` / 业务封装层）

```js
/** 从智能体 chat 返回的 JSON 中取出结构化判定；没有判定动作返回 null */
function extractVerdict(payload) {
  if (!payload || payload.status !== "completed") return null;
  const runs = Array.isArray(payload.tool_runs) ? payload.tool_runs : [];
  let found = null;
  for (const run of runs) {
    const summary = String(run && run.summary || "");
    let role = "";
    if (summary.includes("判定A表达方")) role = "A";
    else if (summary.includes("判定B聆听方")) role = "B";
    else if (summary.includes("判定C观察评判方")) role = "C";
    if (!role) continue;
    const out = run.result && run.result.output;
    if (!run.success || !out || !Array.isArray(out.columns) || !Array.isArray(out.data) || !out.data.length) continue;
    const row = {};
    out.columns.forEach((col, i) => { row[col] = out.data[0][i]; });
    const hits = String(row.hits || "").split(/[,，]/).map(s => s.trim()).filter(Boolean);
    found = {
      role,
      ok: Number(row.ok) === 1,
      verdict: row.verdict || (Number(row.ok) === 1 ? "准确" : "不准确"),
      reason: row.reason || "",
      hits,
      raw: row
    };
  }
  return found;
}

/** 调开放接口示例：前端维护 messages 历史；agentKey 建议留在业务后端代理 */
async function askAbcAgent({ baseUrl, agentKey, messages }) {
  const resp = await fetch(`${baseUrl}/api/v1/open/agents/11ab9b96-a91b-4c40-a399-7d95ba284487/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Agent-Key": agentKey },
    body: JSON.stringify({ stream: false, messages })
  });
  if (!resp.ok) throw new Error("ABC 对练服务异常: " + resp.status);
  return resp.json();
}

/** 一轮对话：追加用户输入 → 拿返回 → 追加 assistant 文本 → 解析判定 */
async function abcTurn({ baseUrl, agentKey, messages, userText }) {
  messages.push({ role: "user", content: userText });
  const data = await askAbcAgent({ baseUrl, agentKey, messages });
  const answer = data.answer || data.content || "";
  messages.push({ role: "assistant", content: answer });
  return { answer, verdict: extractVerdict(data), conversationId: data.conversation_id || null, raw: data };
}
```

> 认证接口（`/agents/{id}/chat`）同理，用 `conversation_id` 替代 messages 历史：第一轮不带，之后带返回的 `conversation_id`。

## 六、结合原型页面的展示逻辑（`abc.html`）

| 原型页面/环节 | 现有功能 | 接入本体智能体后的做法 |
| --- | --- | --- |
| 开场 case 展示 | 案例原话 + 说话人 + 组名 + 判定维度 | 前端发开场消息：固定案例发「我想练习{组名}的 {案例编号} 案例」，随机案例发「随机来一道」；展示区域可继续用 `AbcData.configFor` 的本地案例卡（或从 `查看案例详情` 的 `tool_runs` 行取 `speaker/line/scene/grid/group_name/dimension_names` 渲染） |
| 幕次与角色提示 `#role-tip` | 每幕只展示当幕任务 | 由前端状态 `cur`（A/B/C）驱动，不依赖智能体返回；文案沿用原型（A 用说话人身份说事实+感受；B 用本组技术回应；C 回顾第二幕说过的话直接语音/文字点评） |
| 用户输入（键盘/文本） | 文字框输入 → 逐字流式上屏 | 用户输入（或键盘提交）→ `abcTurn()` 发智能体 → 把返回的 `answer` 做前端打字机效果/字幕展示（TTS 生产环境对 `answer` 播报） |
| 独立判定弹窗 `#vm-card` | 思考中 → ✓/✕、原因、命中维度、扣心说明、继续按钮 | 思考态由前端在请求期间显示 spinner；收到 `verdict` 后：`vm-card` class `ok/bad`、图标 `✓/✕`、标题用 `verdict`（准确/不准确）、正文用 `reason`、chips 用 `hits[]`；脚注按当前心数显示；不准确先展示原因再扣心（扣心用前端本地 `hearts`），扣完心更新心胶囊与脚注；点「继续下一幕 / 知道了，继续 / 查看结果」才进下一幕 |
| C 幕规则（2026-12-23 起） | 不再点选句子，直接说话；校验是否提及第二幕内容 | 前端不再渲染 `#obs`/`pickedIndex`；第二幕判定后前端保存 `bText`（用户第二幕原话）与 `bVerdict`；历史 messages 里必须带第二幕用户原话与 assistant 回复（智能体需要上下文才能校验 C 是否提及第二幕）；也可把 `b_text/b_verdict` 明确写进历史或消息里 |
| 心数胶囊 `#hearts` | 3 颗心 | 前端维护 `hearts`（初值 3）；`verdict.ok === false` 时减 1 并按原型播放心碎动画；心数变化不依赖智能体 |
| 结算页 `#result-view` | 剩余心数 + 三幕评语 + 继续学习/再测一次 | 前端 `rounds[]` 记录每幕 `{role, ok, reason, hits, text}`；三幕完成或心 0 进结算；「继续学习」回地图，「再测一次」恢复 3 心从 A 重演 |
| 踩雷/演示按钮 | 前端内置 demo 回答 | 可继续保留：把 demo 文本当用户输入发给智能体（文本内容仍走同样的判定链路），或仅本地演示时保留本地规则 |
| 兜底 | — | 请求超时/异常、`tool_runs` 无判定时只展示 `answer` 或报错提示，不扣心不推进 |

### 与本地规则的关系

- 原型 `abc-data.js` 的 `judgeA/judgeB/judgeC` 仍是**本地演示兜底**（离线/智能体不可用时）；正式环境以本体智能体的 `tool_runs` 判定为准，两者判定口径保持一致（同一套关键词/维度数据）。
- 前端建议封装一层 `abcJudge(role, payload)`：优先取 `extractVerdict(payload)`；为空则回退本地规则或提示重试。

## 七、验证记录（2026-12-27）

- 搭建脚本执行成功：连接 `abc_practice`（只读 SQLite）、7 资产、7 对象、5 关系、8 动作；本体发布 `v1`；智能体「ABC 对练教练 Q仔」校验 `valid=true`。
- `verify_abc_practice.py` 真实对话验收（ABC-02 · 聆听四步）：
  1. 开场「我想练习聆听四步的 ABC-02 案例」→ 调 `查看案例详情`/`查询练习组`，返回案例信息并进入 A 幕；
  2. A 表达「姐姐刚刚把我的玩具抢走了，我特别委屈，也很难过。」→ `判定A表达方` 返回 `ok=1 / 准确 / 命中 事实、情绪词「委屈」`；
  3. B 聆听「听起来，姐姐抢走了我的玩具，让你现在真的很委屈，是这样吗？我愿意听你慢慢说，你先讲，我在听。」→ `判定B聆听方` 返回 `ok=1 / 准确 / ①先处理心情，②事实与情绪分开，⑤不越界`；
  4. C 点评「你刚才说姐姐抢走了我的玩具，很委屈，先处理了心情，也守住了聆听的边界。」→ `判定C观察评判方` 返回 `ok=1 / 准确 / 提及第二幕内容,观察维度：先处理心情`；
  5. 智能体总结三幕通过、剩余 3 颗心，提示「再测一次 / 换一道案例」；`--publish` 发布成功（status=published）。
- 已验证 `POST /api/v1/open/agents/{id}/chat`（`X-Agent-Key`）返回同样 JSON 结构（含 `tool_runs`）。

## 八、环境与排错

- 本体后端未启动时前端会显示连接失败：在 `D:\Cursor\ontology\backend` 用 venv 启动 `python -m uvicorn app.main:app --host 127.0.0.1 --port 8001`；前端 `http://127.0.0.1:5177`（vite 代理 `/api` → 8001）。
- 系统设置里的「默认 AI 连通性」读根目录 `.env` 的 `LLM_API_KEY`（当前为空），会报连接失败；**模型列表里已保存的 DeepSeek-V4.1-Flash 才是智能体实际使用的模型**，测试该模型连接为「连接成功，模型 deepseek-flash 可用」。
- 平台要求：智能体修改提示词/动作后，需重跑 `register_abc_practice_agent.py` → `verify_abc_practice.py --publish`（平台会校验「当前草稿已通过真实对话测试」才能发布新版本）。

## 九、变更记录

- 2026-12-27：首次搭建 ABC 对练本体 `abc_practice` v1 与智能体「ABC 对练教练 Q仔」并发布；补充脚本、接口 JSON 结构、前端取数提取函数与 `abc.html` 页面映射文档。
