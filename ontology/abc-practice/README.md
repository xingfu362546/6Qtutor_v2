# ABC 对练本体与智能体（打包交付）

> 来源：元枢本体系统 `D:\Cursor\ontology`（Ontology_sys 仓库）
> 打包日期：2026-12-27 · 版本：导学师 v2.0.1
> 说明文档：`docs/abc-practice-ontology.md`、Obsidian `obsidian/导学师2.0/工具/05 ABC对练本体与智能体接入.md`

## 目录

| 路径 | 内容 |
| --- | --- |
| `local-data/abc_practice.db` | 结构化业务库（SQLite，7 张表，只读连接用） |
| `local-data/abc_practice_seed.json` | 种子数据（4 练习组 / 12 案例 / 108 情绪词） |
| `scripts/export_abc_practice_seed.mjs` | 从 `6q-tutor-app/abc-data.js` 导出种子 JSON |
| `scripts/abc_practice_seed.py` | 用种子 JSON 重建 `abc_practice.db` |
| `scripts/abc_practice_sql.py` | 8 个只读动作 SQL 与列标签（查询 + A/B/C 判定） |
| `scripts/register_abc_practice_ontology.py` | 注册连接、资产、对象、关系、动作并发布本体 v1 |
| `scripts/register_abc_practice_agent.py` | 注册智能体「ABC 对练教练 Q仔」 |
| `scripts/verify_abc_practice.py` | 三幕真实对话验收；加 `--publish` 发布智能体 |
| `docs/abc-practice-ontology.md` | 搭建与前端 JSON 对接说明 |
| `docs/abc-agent-client.example.js` | 前端取数示例（`extractVerdict` / `abcTurn`） |

## 使用方式

把这套文件放回本体平台的对应目录（脚本 → `scripts/`，数据 → `local-data/`，文档 → `docs/`），在 `D:\Cursor\ontology\backend` 启动后端（`python -m uvicorn app.main:app --host 127.0.0.1 --port 8001`）后按顺序执行：

```powershell
# 1) 重建业务库（可直接用本包内的 db 跳过）
& 'D:\Cursor\ontology\backend\venv\Scripts\python.exe' scripts\abc_practice_seed.py
# 2) 注册本体并发布
& 'D:\Cursor\ontology\backend\venv\Scripts\python.exe' scripts\register_abc_practice_ontology.py
# 3) 注册智能体
& 'D:\Cursor\ontology\backend\venv\Scripts\python.exe' scripts\register_abc_practice_agent.py
# 4) 真实对话验收并发布智能体版本
& 'D:\Cursor\ontology\backend\venv\Scripts\python.exe' scripts\verify_abc_practice.py --publish
```

## 关键信息

- 本体 code：`abc_practice`（已发布 v1）
- 智能体：**ABC 对练教练 Q仔**，ID `11ab9b96-a91b-4c40-a399-7d95ba284487`
- 前端取数：从智能体 chat 返回的 `tool_runs[].result.output` 的 `columns` / `data[0]` 取 `ok / verdict / reason / hits`（详见 `docs/abc-practice-ontology.md` 与 `docs/abc-agent-client.example.js`）
- 业务导入模板：`templates/ABC对练案例导入模板.xlsx`、`templates/四方格案例导入模板.xlsx`、`templates/宝山探索案例导入模板.xlsx`（与桌面文件一致）
