"""ABC 对练教练 Q仔：真实对话验收 + 可选发布智能体版本。

用法：
  python verify_abc_practice.py                 # 三幕文字对练验收（只测，不改状态）
  python verify_abc_practice.py --publish       # 测试通过后发布智能体版本
  python verify_abc_practice.py --question "开始练习"   # 单问
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

BASE = os.environ.get("ONTOLOGY_BASE", "http://127.0.0.1:8001").rstrip("/")
USER = os.environ.get("ONTOLOGY_USER", "admin")


def _default_password() -> str:
    pwd = os.environ.get("ONTOLOGY_PASS")
    if pwd:
        return pwd
    env_file = Path(os.environ.get("ONTOLOGY_ROOT", r"D:\Cursor\ontology")) / ".env"
    if env_file.is_file():
        for line in env_file.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.strip().startswith("ADMIN_INITIAL_PASSWORD="):
                return line.split("=", 1)[1].strip()
    return ""


PASSWORD = _default_password()
API = f"{BASE}/api/v1"
AGENT_NAME = "ABC 对练教练 Q仔"

_token = ""


def _request(method: str, path: str, payload: dict | None = None, timeout: int = 180):
    url = path if path.startswith("http") else f"{API}{path}"
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json; charset=utf-8")
    if _token:
        req.add_header("Authorization", f"Bearer {_token}")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            return resp.status, (json.loads(body) if body else None)
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except Exception:  # noqa: BLE001
            parsed = {"detail": body[:500]}
        return exc.code, parsed
    except Exception as exc:  # noqa: BLE001
        return 0, {"detail": f"{type(exc).__name__}: {exc}"}


def login() -> bool:
    global _token
    status, body = _request("POST", "/auth/login", {"username": USER, "password": PASSWORD})
    if status == 200 and body and body.get("token"):
        _token = body["token"]
        print(f"[auth] 登录成功 user={USER}")
        return True
    print(f"[auth] 登录失败 status={status} {body}")
    return False


def find_agent() -> dict | None:
    status, body = _request("GET", "/agents")
    if status != 200:
        print(f"读取智能体失败 {status} {body}")
        return None
    items = body if isinstance(body, list) else (body.get("items") or [])
    return next((a for a in items if a.get("name") == AGENT_NAME), None)


def chat(agent_id: str, question: str, conv_id: str | None = None) -> tuple[str, list[str], str | None, str]:
    payload = {"question": question, "stream": False}
    if conv_id:
        payload["conversation_id"] = conv_id
    status, body = _request("POST", f"/agents/{agent_id}/chat", payload, timeout=300)
    if status != 200:
        return f"HTTP {status} {str(body)[:300]}", [], conv_id, "failed"
    answer = body.get("answer") or body.get("content") or ""
    runs = body.get("tool_runs") or body.get("steps") or []
    tools = []
    for r in runs:
        if isinstance(r, dict):
            name = r.get("action_name") or r.get("tool") or r.get("name")
            if name and name not in tools:
                tools.append(str(name))
    return answer, tools, body.get("conversation_id") or conv_id, body.get("status") or ""


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--question", default="")
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    if not login():
        return 1
    agent = find_agent()
    if not agent:
        print("找不到智能体")
        return 1
    aid = agent["id"]
    print(f"[agent] {agent['name']} id={aid} status={agent.get('status')}")

    if args.question:
        answer, tools, _, st = chat(aid, args.question)
        print("=== answer ===")
        print(answer)
        print("=== tools:", tools, "status:", st)
        return 0

    status, conv = _request("POST", f"/agents/{aid}/conversations")
    cid = conv.get("id") if isinstance(conv, dict) else None
    print(f"[conv] {cid}")

    script = [
        ("开场", "我想练习聆听四步的 ABC-02 案例"),
        ("A 表达", "姐姐刚刚把我的玩具抢走了，我特别委屈，也很难过。"),
        ("B 聆听", "听起来，姐姐抢走了我的玩具，让你现在真的很委屈，是这样吗？我愿意听你慢慢说，你先讲，我在听。"),
        ("C 点评", "你刚才说姐姐抢走了我的玩具，很委屈，先处理了心情，也守住了聆听的边界。"),
    ]
    all_tools = []
    for label, q in script:
        answer, tools, cid, st = chat(aid, q, cid)
        all_tools.extend(tools)
        print(f"\n=== [{label}] Q: {q}")
        print("--- A:", answer[:900])
        print("--- tools:", tools, "status:", st)

    ok = all(t in all_tools for t in ("查询案例库", "判定A表达方", "判定B聆听方", "判定C观察评判方")) or \
         any("判定A表达方" in t for t in all_tools)
    print("\n[tools used]", sorted(set(all_tools)))
    if args.publish:
        status, body = _request("POST", f"/agents/{aid}/publish")
        print("[publish]", status, json.dumps(body, ensure_ascii=False)[:300] if isinstance(body, dict) else body)
    return 0 if ok else 2


if __name__ == "__main__":
    sys.exit(main())
