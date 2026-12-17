# 6Q 导学师 2.0（v2.0.0）

导学师 2.0 前端原型与后台管理配置端原型，包含超级爸妈 APP 固定壳、导学师全流程（前置测评 / 定级 / 学习地图 / 学练评节点 / 复习本与积分）、后台内容配置画布与题库/学习记录，以及对应的 Obsidian 需求文档。

> 当前版本：**v2.0.0**（2026-12-17）
>
> **版本迭代规则**：后续需求迭代默认在第三个小数点位置递增（例如 `2.0.0 → 2.0.1`）；仅当明确要求升次版本时（例如 `2.0.0 → 2.1.0`）才调整中间位。

## 目录结构

| 目录 | 说明 | 入口 |
| --- | --- | --- |
| `6q-tutor-app/` | 学员端 APP 原型（固定 iPhone 壳 + hash 路由）、工具页、评测评/ABC 对练、功能清单 `features.html`、独立 UI 设计总览 `ui-design.html` | `6q-tutor-app/home-app.html` |
| `sixQEducation-admin-replica/` | 6Q AI 管理端后台原型（内容配置画布、练题库、评题库、学习记录/导学档案等） | `sixQEducation-admin-replica/index.html?leaf=content` |
| `obsidian/导学师2.0/` | Obsidian 需求文档（框架、工具、动画、后台结构、功能清单与路由标准等） | 用 Obsidian 打开该目录 |

## 本地预览

建议使用静态服务器（避免 file:// 跨域）：

```bash
# 学员端 APP 原型（默认 8877）
cd 6q-tutor-app
python -m http.server 8877 --bind 127.0.0.1

# 后台原型（默认 8878）
cd sixQEducation-admin-replica
python -m http.server 8878 --bind 127.0.0.1
```

- APP 原型：<http://127.0.0.1:8877/home-app.html>
- 功能清单（v2.0.0）：<http://127.0.0.1:8877/features.html>
- UI 设计总览（独立页面，不挂在功能清单中）：<http://127.0.0.1:8877/ui-design.html>
- 后台管理端：<http://127.0.0.1:8878/index.html?leaf=content>

## Cloudflare Pages 部署

- 构建输出目录使用仓库根目录 `/`（无需构建命令）。
- 根路径 `/` 自动跳转到 `6q-tutor-app/features.html`（功能清单主页）。
- 根 `_redirects` 提供 `/features.html`、`/ui-design.html`、`/home-app.html` 别名；若将输出目录设为 `6q-tutor-app`，`/` 同样会跳转到 `features.html`。
- 线上环境（非 localhost）功能清单的「打开后台」与后台条目自动指向 `../sixQEducation-admin-replica/index.html?...`，后台「← 回到功能清单」自动指向 `../6q-tutor-app/features.html`。

## 本次更新（2026-12-17）

- 功能清单版本标注为 **v2.0.0**，写入版本迭代规则（默认第三位递增）。
- UI 设计清单（`ui-design.html`）保留在功能清单顶部入口按钮，不作为功能点条目列入功能列表。
- 后台内容画布：
  - 支持画布平移（空白处拖动 / 空格拖动 / 鼠标中键 / 滚轮），画布世界尺寸为可视区域的 2 倍，右上角「复位视图」。
  - 配置抽屉宽度收窄为 440px（最大 40vw），支持「收起配置 / 展开配置」。
  - 章节 / 循环 / 节点点击选中后可按 `Enter` / `Delete` / `Backspace` 删除，或点选中容器右上角红色 `×` 删除；首个章节在有其他章节时可删除并由下一章接替为第一章。
- 复习本知识星图：章节主星 + 循环星 + 环上节点小星完整展开；右下角工具入口整合为右上角「学习工具复习」。
- 首次进入 / 资格升高的章节解锁动画放慢：逐章先滚动定位到章节并停留，再缓慢散雾，单章播完后再进入下一章。
- 同步更新 `obsidian/导学师2.0/` 文档。
