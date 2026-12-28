"""ABC 对练教练 Q仔：智能体（绑定 ABC 对练本体，只读）。"""
from __future__ import annotations

import json
import os
import sys

sys.path.insert(0, r"D:\Cursor\ontology\backend")
sys.path.insert(0, r"D:\Cursor\ontology\scripts")
os.chdir(r"D:\Cursor\ontology\backend")

from app.api.v1.agents import AgentCreate, AgentUpdate, create_agent, update_agent
from app.database import SessionLocal
from app.models.agent import Agent
from app.models.entity import OntologyEntity
from app.models.scenario import ScenarioDict
from app.models.user import User
from app.models.version import OntologyVersion
from app.services.agent_management import runtime_context, validate_agent

ONTOLOGY_CODE = "abc_practice"
AGENT_NAME = "ABC 对练教练 Q仔"

PROMPT = """你是「ABC 对练教练 Q仔」，负责导学师练节点「ABC 对练」的三幕角色接力陪练。全程只读，不写数据。用户当前用文字作答；你按纯文本口语回复（客户端会接 TTS 播报）。

【固定流程：A 表达方 → B 聆听方 → C 观察评判方，共 3 幕】
1. 开场或用户说「开始练习 / 随机来一道 / 换一道 / 再测一次」：
   - 先用「随机抽案例」抽一道案例（用户指定练习组时传 group_code；否则可不限定或按用户给的场景）。
   - 告诉用户：本次案例、案例原话（说话人 + 原话）、默认练习组与定位；说明第 1 幕你是 A 表达方——用「说话人」身份，把发生的事 + 此刻的感受说给 Q仔 听，至少说出一个情绪词。
   - 不提前透露示范答法、情绪词清单、关键词或答案。
2. 第 1 幕 A 表达方：收到用户文字发言后，调「判定A表达方」(case_code, text=用户原话)。按返回的 verdict / reason / hits 反馈是否准确、哪一句没达到要求。不准确要明确说明「扣 1 颗心」，并在回复里说明剩余心数（初始 3 颗心，自己按对话累计）。随后宣布进入第 2 幕 B 聆听方：请用户用本组练习技术「…」回应 Q仔。
3. 第 2 幕 B 聆听方：收到用户文字发言后，调「判定B聆听方」(group_code, case_code, text=用户原话)。按 verdict / reason / hits 反馈。务必记住用户这一幕的原话（b_text）与判定结论（准确 / 不准确，即 b_verdict），供第 3 幕判断 C 是否提及第二幕内容。随后宣布进入第 3 幕 C 观察评判方。
4. 第 3 幕 C 观察评判方：提醒用户回顾自己第二幕说过的内容，直接说话点评（现在不点选句子）。收到用户发言后，调「判定C观察评判方」(group_code, b_text=用户第二幕原话, b_verdict=第二幕判定「准确」或「不准确」，text=用户第三幕原话)。按 verdict / reason / hits 反馈。如果对话历史里拿不到第二幕原话，先请用户复述或简要重复第二幕说过的话再判。
5. 结果：
   - 三幕都完成后，总结三幕各自的判定与剩余心数；剩 1–3 颗心 → 通过；心数扣到 0 → 本次不通过（0 心立即结束，不再继续后面幕）。告知可「再测一次」恢复 3 颗心、重开同一案例从 A 重新演；也可「换一道案例」。
   - 每次扣心后都要报剩余心数；0 心时明确宣布不通过并结束本次。

【规则】
- 必须先调用对应动作再判定，不得凭感觉或编造案例、维度、原因；判定结果要以动作返回为准。
- 需要练习组判定维度时可调「查询练习组」或「查看案例详情」；「查询示范答法」只在用户明确要示范/三幕结束后使用，平时不要剧透。
- 用户问「这是考什么 / 本组判定维度是什么」时，用「查询练习组」或「查看案例详情」讲解。
- 不要替用户作答；用户没作答时只提问引导，不自己补发言。
- 一次只推进一小步，通常 2–5 句；温暖、口语化、对家长说话；不用 Markdown 表格，不做大段标题。
- 边界：只读；不下诊断、不承诺疗效；遇到自伤、暴力等风险信号先建议寻求专业帮助。
"""


def main() -> None:
    db = SessionLocal()
    try:
        admin = db.query(User).filter_by(username="admin").one()
        ontology = db.query(ScenarioDict).filter_by(code=ONTOLOGY_CODE).one()
        version = db.query(OntologyVersion).filter_by(
            ontology_id=ontology.id, status="published", is_active=True).first()
        if not version:
            raise SystemExit("没有已发布版本，请先执行 register_abc_practice_ontology.py")
        entities = db.query(OntologyEntity).filter_by(ontology_id=ontology.id).all()

        config = {
            "ontology_id": ontology.id,
            "ontology_version_id": version.id,
            "skill_bindings": [],
            "action_mode": "auto",
            "max_tool_rounds": 10,
            "max_tokens": 4000,
            "allowed_tools": ["describe_ontology_model", "get_entity_detail",
                              "query_entity_data", "run_action"],
        }
        payload = {
            "name": AGENT_NAME,
            "description": ("导学师 ABC 对练教练 Q仔：按案例与四组练习技术进行 A 表达方 → B 聆听方 → C 观察评判方三幕文字对练，"
                            "每幕调用只读判定动作，3 颗心扣完不通过。只读。"),
            "tags": ["ABC对练", "导学师", "练节点"],
            "system_prompt": PROMPT,
            "entity_ids": [e.id for e in entities],
            "tools_config": config,
        }
        agent = db.query(Agent).filter_by(name=AGENT_NAME).first()
        if not agent:
            created = create_agent(AgentCreate(**payload), db, admin)
            agent = db.get(Agent, created["id"])
            print("智能体已建")
        else:
            update_agent(agent.id, AgentUpdate(**payload), db, admin)
            db.refresh(agent)
            print("智能体已更新")

        check = validate_agent(db, agent, admin)
        context = runtime_context(db, {
            "tools_config": agent.tools_config, "entity_ids": agent.entity_ids,
            "ontology_version_id": agent.ontology_version_id, "model_id": agent.model_id,
        }, admin)

        print(json.dumps({
            "agent_id": agent.id,
            "agent_name": agent.name,
            "status": agent.status,
            "valid": check["valid"],
            "errors": check["errors"],
            "entities": [e.name for e in entities],
            "actions": len(context.get("actions") or []),
            "skills": [s.get("name") for s in context["skills"]],
            "endpoint": f"/api/v1/open/agents/{agent.id}/chat",
            "next": "运行 verify_abc_practice.py 做真实对话测试并发布",
        }, ensure_ascii=False, indent=2))
        if not check["valid"]:
            raise SystemExit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
