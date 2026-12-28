# ABC 对练本体：搭建文档与前端接入

> 适用平台：6Q 元枢本体系统（`D:\Cursor\ontology`，FastAPI 后端 + SQLite 元数据库）
> 数据源：`D:\Cursor\testProject-portal-v103\6q-tutor-app\abc-data.js`（导学师原型 4 组练习技术 / 12 案例 / 108 情绪词）
> 产出：`local-data/abc_practice.db` + 本体 `abc_practice`（v1）+ 智能体「ABC 对练教练 Q仔」（published）
> 版本：2026-12-27 初版

---

## 1. 整体链路

```
abc-data.js
   │  export_abc_practice_seed.mjs（node，导出 JSON）
   ▼
local-data/abc_practice_seed.json
   │  abc_practice_seed.py（建 7 张 SQLite 表，可重复执行就地重建）
   ▼
local-data/abc_practice.db（只读连接 abc_practice）
   │  register_abc_practice_ontology.py + abc_practice_sql.py
   ▼
本体 abc_practice v1：7 对象 / 5 关系 / 8 只读动作
   │  register_abc_practice_agent.py
   ▼
智能体「ABC 对练教练 Q仔」（draft → verify_abc_practice.py --publish → published）
```

### 脚本清单（都在 `D:\Cursor\ontology\scripts\`）

| 顺序 | 脚本 | 作用 |
| --- | --- | --- |
| 1 | `export_abc_practice_seed.mjs` | `node scripts/export_abc_practice_seed.mjs`：从 `abc-data.js` 导出种子 JSON |
| 2 | `abc_practice_seed.py` | `python scripts/abc_practice_seed.py`：重建 `local-data/abc_practice.db` 7 张表 |
| 3 | `abc_practice_sql.py` | 8 个动作 SQL 与列标签（查询 + A/B/C 判定） |
| 4 | `register_abc_practice_ontology.py` | 连接/资产/对象/关系/动作/发布（幂等） |
| 5 | `register_abc_practice_agent.py` | 注册智能体「ABC 对练教练 Q仔」（幂等） |
| 6 | `verify_abc_practice.py` | 三幕真实对话验收；`--publish` 通过后发布智能体版本 |

> 运行环境：`D:\Cursor\ontology\backend\venv\Scripts\python.exe`；后端先启动：`python -m uvicorn app.main:app --host 127.0.0.1 --port 8001`（工作目录 `D:\Cursor\ontology\backend`）。
> 幂等：所有注册脚本按名称/别名判重；动作 SQL 未变化时跳过发布新本体版本；智能体修改后需重跑注册 + `verify --publish`。

### 结构化库表（`local-data/abc_practice.db`）

| 表 | 行数 | 说明 |
| --- | ---: | --- |
| `practice_group` | 4 | 练习组代码/名称/定位/依据 + B/C 示范答法模板 |
| `practice_dimension` | 21 | 每组的判定维度（编号/维度名/合格标准/不合格表现） |
| `practice_case` | 12 | 案例：说话人、情境原话、场景、所属格、练习技术、默认组、核心情绪词、A 标准/踩雷答法 |
| `case_emotion_keyword` | 76 | 案例情绪词列表（A 判定用） |
| `case_fact_keyword` | 60 | 案例事实关键词（A 判定用） |
| `group_keyword` | 404 | 练习组合格/不合格/观察关键词与判定辅助词（listen_sep、consistent_feel、pause_calm、c_neg、c_problem 等） |
| `emotion_word` | 108 | 通用情绪词库（A 判定兜底） |

### 本体对象与关系

- 对象（7）：PracticeGroup 练习组、PracticeDimension 判定维度、PracticeCase ABC 案例、CaseEmotionKeyword 案例情绪词、CaseFactKeyword 案例事实关键词、GroupKeyword 组关键词、EmotionWord 情绪词库。
- 关系（5）：判定维度→练习组；案例→默认练习组；案例情绪词→案例；案例事实词→案例；组关键词→练习组。
- 动作模式 `auto`：8 个动作全部为 `sql_exec` 只读 SELECT，只读自动执行；无写入动作。

### 只读动作（8）

| 动作 | 入参（`$name`） | 返回关键列 |
| --- | --- | --- |
| 查询练习组 | `group` 可选（代码或中文名） | `group_code, group_name, tagline, dimensions, source` |
| 查询案例库 | `group_code, scene, grid, keyword, limit` 可选 | `case_code, speaker, line, scene, grid, tech, group_code, group_name, topic, core_emotion` |
| 查看案例详情 | `case_code` 必填 | `case_code, speaker, line, detail, scene, grid, tech, group_code, group_name, tagline, topic, core_emotion, dimension_names, dimensions, emotions, facts` |
| 随机抽案例 | `group_code, scene` 可选 | 案例字段（随机 1 条） |
| 查询示范答法 | `case_code` 必填 | `a_demo, a_bad, b_good_tpl, b_bad_tpl, c_good_tpl_ok, c_good_tpl_bad` 等 |
| 判定A表达方 | `case_code, text` | `ok, verdict, reason, hits, emotion_hit, fact_hit, has_emotion, has_fact` |
| 判定B聆听方 | `group_code, case_code, text` | `ok, verdict, reason, hits, bad_hit, good_hit, group_name` |
| 判定C观察评判方 | `group_code, b_text, b_verdict, text` | `ok, verdict, reason, hits, mentions_b, key_hit, group_name` |

判定口径与导学师原型 `abc-data.js` 一致：A=事实+情绪词；B=合格/不合格关键词（一致性表达另判我+感受与行为/影响线索）；C=提及第二幕内容（4 字片段或二元组重合≥2）+ 维度关键词 + 结论与 B 一致；`b_verdict` 传「准确 / 不准确」。

---

## 2. 智能体：ABC 对练教练 Q仔

- id：`11ab9b96-a91b-4c40-a399-7d95ba284487`（以平台 `/api/v1/agents` 查询为准）
- 绑定：本体 `abc_practice` 发布版本 `v1`，7 个对象全部授权；不挂技能
- 提示词约定：开场抽题/指定案例 → A 表达方 → B 聆听方 → C 观察评判方 → 总结；初始 3 颗心、不准确扣 1 心、0 心立即不通过；`再测一次` / `换一道案例` 口令；先调动作再判定；不剧透答案。
- 发布要求：修改草稿后平台要求「当前草稿已通过真实对话测试」才能发布，所以流程固定为 `register_abc_practice_agent.py` → `verify_abc_practice.py --publish`。

### 调用接口

1. 认证接口（JWT，多轮持久化）：
   `POST /api/v1/agents/{id}/chat`，Header `Authorization: Bearer {token}`，Body `{ "question": "...", "stream": false, "conversation_id": "可选" }`。
   首轮不传 `conversation_id`，用返回的 `conversation_id` 维持后续多轮；`POST /api/v1/agents/{id}/conversations` 也可预建会话。
2. 开放接口（`X-Agent-Key`，前端/生产推荐走业务后端代理）：
   `POST /api/v1/open/agents/{id}/chat`，Header `X-Agent-Key: {api_key}`，Body `{ "stream": false, "messages": [ {role, content}, ... ] }`。
   不保存会话，**前端必须回传完整 messages 历史**（含 assistant 文本与第二幕用户原话），否则无法维持三幕与 C 幕校验。
   `GET /api/v1/agents/{id}/api-info`（需管理员/编辑权限）返回 `endpoint / api_key / curl`，api_key 不要提交到前端仓库。
3. TTS：返回 `answer` 为自然语言文本，前端清洗 Markdown 后播报；生产环境 TTS 由前端/客户端部署。

---

## 3. 返回 JSON 与结果提取

顶层字段：`id, agent_id, version, status, question, answer, steps, tool_runs, pending_actions, error, started_at, finished_at, content, suggestions, actions`。

判定动作的结果在 `tool_runs[]` 中：

```json
{
  "tool": "run_action",
  "arguments": { "action_id": "…", "params": { "case_code": "ABC-02", "text": "用户原话" } },
  "success": true,
  "summary": "已执行「判定A表达方」：查询完成，共 1 条，本次返回 1 条",
  "result": {
    "success": true,
    "simulated": false,
    "output": {
      "rows_returned": 1,
      "columns": ["case_code","speaker","topic","core_emotion","has_emotion","has_fact","ok","verdict","emotion_hit","fact_hit","reason","hits"],
      "data": [["ABC-02","儿子（在哭）","「姐姐抢走了我的玩具」","委屈",1,1,1,"准确","委屈","姐姐","准确：说出了事实，也准确说出了情绪词「委屈」。","事实,情绪词「委屈」"]]
    }
  }
}
```

前端取数：
1. 只从 `tool_runs` 取判定，不解析 `answer` 文本；
2. 用 `summary` 匹配「判定A表达方 / 判定B聆听方 / 判定C观察评判方」；
3. 把 `result.output.columns` 与 `result.output.data[0]` 按位置映射为对象；
4. 读取 `ok`（1/0）、`verdict`（准确/不准确）、`reason`、`hits`（逗号分隔字符串→数组）；
5. 本轮无判定动作（开场/引导/兜底）→ 只展示 `answer`，不弹判定、不扣心、不推进；
6. `status != completed` 或 `success=false` → 提示重试，不扣心；
7. 心数、幕次、结算由前端本地状态维护（初始 3 心，`ok=0` 扣 1，0 心结束不通过，三幕完成且心>0 通过）。

可直接复用的 JS 片段见 `docs/abc-agent-client.example.js`：`extractVerdict(payload)` / `askAbcAgent(...)` / `abcTurn(...)`。

---

## 4. 与导学师原型页面对接（`6q-tutor-app/abc.html`）

| 原型环节 | 对接方式 |
| --- | --- |
| 开场 | 发「我想练习{组名}的 {案例编号} 案例」或「随机来一道」；案例信息可用本地 `AbcData.configFor` 或 `查看案例详情` 的返回行 |
| 角色提示 `#role-tip` | 前端按 `cur`（A/B/C）维护，文案沿用原型 |
| 用户文字作答 | 发智能体 → 返回 `answer` 做字幕/打字机展示（TTS 播报）；请求期间显示「思考中」 |
| 独立判定弹窗 `#vm-card` | 用 `extractVerdict` 的 `verdict / reason / hits` 填标题、正文、chips；`ok=false` 先展示原因，扣心由前端本地 `hearts` 执行并同步心胶囊与脚注；点按钮才进下一幕 |
| C 幕 | 不渲染 `#obs`/`pickedIndex`；历史 messages 需包含第二幕用户原话与 assistant 回复，保证 C 幕能判定是否提及第二幕内容 |
| 结算页 `#result-view` | 前端汇总三幕 `rounds[] {role, ok, reason, hits}`；「继续学习」回地图，「再测一次」恢复 3 心从 A 重演 |
| 兜底 | 智能体不可用时回退 `abc-data.js` 本地规则 `judgeA/judgeB/judgeC`（口径一致） |

---

## 5. 实测记录（2026-12-27）

- 注册/发布：本体 `abc_practice` v1 published；智能体「ABC 对练教练 Q仔」valid，发布成功。
- 对话验收（ABC-02 · 聆听四步）：开场抽题 → A「姐姐刚刚把我的玩具抢走了，我特别委屈，也很难过。」判定准确（`ok=1`, hits `事实,情绪词「委屈」`）→ B 回应判定准确（hits `①先处理心情，②事实与情绪分开，⑤不越界`）→ C 点评判定准确（`mentions_b=1`, hits `提及第二幕内容,观察维度：先处理心情`）→ 总结通过、剩余 3 心。
- 开放接口 `POST /api/v1/open/agents/{id}/chat`（`X-Agent-Key`）返回结构与认证接口一致（含 `tool_runs`）。

## 6. 排错

- 前端「连接失败」：确认 `http://127.0.0.1:8001` 后端已启动、`5177` 代理正常；系统配置里「默认 AI 连通性」读 `.env` 的 `LLM_API_KEY`（空），而模型列表里已保存的 DeepSeek-V4.1-Flash 才被智能体使用（测试该模型返回连接成功）。
- 智能体「尚未通过对话测试」：重跑 `verify_abc_practice.py --publish`。
- `local-data/` 与 `*.db` 被 `.gitignore` 忽略：结构化库不入库，重建依赖 `export_abc_practice_seed.mjs` + `abc_practice_seed.py`。
