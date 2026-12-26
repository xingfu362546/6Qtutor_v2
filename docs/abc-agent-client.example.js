/**
 * ABC 对练智能体前端取数示例（2026-12-27）
 * 对应平台：6Q 元枢本体系统；智能体：ABC 对练教练 Q仔
 *
 * 约定：
 *  - 判定结果只从 response.tool_runs[].result.output 的 columns/data 取，不解析 answer 文本；
 *  - 心数/幕次/结算由前端本地维护（初始 3 颗心，ok=false 扣 1，0 心立即不通过，三幕完成且心>0 通过）；
 *  - 开放接口（/api/v1/open/agents/{id}/chat）不保存会话，前端需维护完整 messages 历史；
 *    使用认证接口（/api/v1/agents/{id}/chat）时改用 conversation_id 维持多轮。
 */

const ABC_AGENT_ID = "11ab9b96-a91b-4c40-a399-7d95ba284487";

/** 从智能体 chat 返回的 JSON 中取出结构化判定；没有判定动作返回 null */
export function extractVerdict(payload) {
  if (!payload || payload.status !== "completed") return null;
  const runs = Array.isArray(payload.tool_runs) ? payload.tool_runs : [];
  let found = null;
  for (const run of runs) {
    const summary = String((run && run.summary) || "");
    let role = "";
    if (summary.includes("判定A表达方")) role = "A";
    else if (summary.includes("判定B聆听方")) role = "B";
    else if (summary.includes("判定C观察评判方")) role = "C";
    if (!role) continue;
    const out = run.result && run.result.output;
    if (!run.success || !out || !Array.isArray(out.columns) || !Array.isArray(out.data) || !out.data.length) continue;
    const row = {};
    out.columns.forEach((col, i) => {
      row[col] = out.data[0][i];
    });
    const hits = String(row.hits || "")
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean);
    found = {
      role,
      ok: Number(row.ok) === 1,
      verdict: row.verdict || (Number(row.ok) === 1 ? "准确" : "不准确"),
      reason: row.reason || "",
      hits,
      raw: row,
    };
  }
  return found;
}

/** TTS / 字幕前的轻量清洗（去掉常见 Markdown 修饰符） */
export function plainTextForTts(text) {
  return String(text || "")
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/`/g, "")
    .trim();
}

/** 调开放接口（X-Agent-Key 建议放在业务后端代理，不要直接暴露在前端仓库） */
export async function askAbcAgent({ baseUrl, agentKey, messages, agentId = ABC_AGENT_ID }) {
  const resp = await fetch(`${baseUrl}/api/v1/open/agents/${agentId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Agent-Key": agentKey },
    body: JSON.stringify({ stream: false, messages }),
  });
  if (!resp.ok) throw new Error("ABC 对练服务异常: HTTP " + resp.status);
  return resp.json();
}

/** 一轮对话：追加用户输入 → 拿返回 → 追加 assistant 文本 → 解析判定 */
export async function abcTurn({ baseUrl, agentKey, messages, userText, agentId = ABC_AGENT_ID }) {
  messages.push({ role: "user", content: userText });
  const data = await askAbcAgent({ baseUrl, agentKey, messages, agentId });
  const answer = data.answer || data.content || "";
  messages.push({ role: "assistant", content: answer });
  return {
    answer,
    ttsText: plainTextForTts(answer),
    verdict: extractVerdict(data),
    raw: data,
  };
}

/**
 * 前端状态机示例：
 *   state = { cur: "A", hearts: 3, bText: "", bVerdict: "", rounds: [] }
 *   const res = await abcTurn({ baseUrl, agentKey, messages, userText });
 *   if (res.verdict) {
 *     const v = res.verdict; // { role, ok, verdict, reason, hits, raw }
 *     // 打开判定弹窗：#vm-card 显示 v.verdict / v.reason / v.hits
 *     if (!v.ok) { state.hearts -= 1; } // 更新心胶囊与脚注
 *     if (v.role === "B") { state.bText = userText; state.bVerdict = v.verdict; }
 *     state.rounds.push({ role: v.role, text: userText, ok: v.ok, reason: v.reason, hits: v.hits });
 *     // 点弹窗按钮后再推进 cur / 或 finish()
 *   } else {
 *     // 本轮没有判定动作：只把 answer 做字幕 / TTS，不扣心不推进
 *   }
 */
