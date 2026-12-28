"""ABC 对练本体：连接 + 表资产 + 对象关系 + 只读动作（含 A/B/C 判定）+ 发布。

数据来自 local-data/abc_practice.db（由 abc_practice_seed.py 生成）。
可重复执行：连接按名称、资产按别名、对象按名称、动作按名称覆盖，发布按内容比对。
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, r"D:\Cursor\ontology\backend")
sys.path.insert(0, r"D:\Cursor\ontology\scripts")
os.chdir(r"D:\Cursor\ontology\backend")

from sqlalchemy.orm.attributes import flag_modified

from app.api.v1.ontology_publish import QuickPublishRequest, quick_publish
from app.database import SessionLocal
from app.models.action import EntityAction
from app.models.asset import Asset
from app.models.connection import Connection
from app.models.entity import EntityAttribute, OntologyEntity
from app.models.relation import EntityRelation
from app.models.scenario import ScenarioDict
from app.models.user import User
from app.models.version import OntologyVersion
from app.models.version_components import OntologyVersionAction
from app.services.data_plane.asset_service import AssetService
from app.services.data_plane.connection_service import ConnectionService
from app.services.data_plane.object_binding_service import ObjectBindingService
from app.utils.identifiers import gen_uuid

import abc_practice_sql as S

ONTOLOGY_CODE = "abc_practice"
ONTOLOGY_NAME = "ABC 对练"
CONN_NAME = "abc_practice"
DB_PATH = Path(r"D:\Cursor\ontology\local-data\abc_practice.db")
VERSION_NAME = "ABC 对练 v1"

TYPE_MAP = {
    "TEXT": "string", "VARCHAR": "string", "CHAR": "string", "INTEGER": "number",
    "INT": "number", "BIGINT": "number", "REAL": "number", "NUMERIC": "number",
    "DECIMAL": "number", "FLOAT": "number", "DOUBLE": "number", "BOOLEAN": "number",
    "DATE": "date", "DATETIME": "date", "TIMESTAMP": "date",
}

ENTITIES = [
    {"name": "PracticeGroup", "name_cn": "练习组", "table": "practice_group", "alias": "abc_group",
     "description": "四组练习技术（聆听四步 / 一致性表达 / 吵架暂停 / 辅导对练）及其定位、标杆示范答法模板。"},
    {"name": "PracticeDimension", "name_cn": "判定维度", "table": "practice_dimension", "alias": "abc_dimension",
     "description": "每组练习技术的可观察判定维度：合格标准 / 不合格表现。"},
    {"name": "PracticeCase", "name_cn": "ABC 案例", "table": "practice_case", "alias": "abc_case",
     "description": "12 道情境案例：说话人、情境原话、场景、所属格、练习技术、默认练习组、核心情绪词、A 幕示范答法。"},
    {"name": "CaseEmotionKeyword", "name_cn": "案例情绪词", "table": "case_emotion_keyword", "alias": "abc_case_emotion",
     "description": "案例的情绪词列表（A 表达方判定用）。"},
    {"name": "CaseFactKeyword", "name_cn": "案例事实关键词", "table": "case_fact_keyword", "alias": "abc_case_fact",
     "description": "案例的事实关键词（A 表达方判定用）。"},
    {"name": "GroupKeyword", "name_cn": "组关键词", "table": "group_keyword", "alias": "abc_group_keyword",
     "description": "练习组的合格/不合格关键词、C 观察关键词及判定辅助关键词。"},
    {"name": "EmotionWord", "name_cn": "情绪词库", "table": "emotion_word", "alias": "abc_emotion_word",
     "description": "通用情绪词库（A 表达方判定兜底用）。"},
]

ATTRIBUTE_DESCRIPTIONS = {
    "practice_group": {"id": "练习组代码", "code": "练习组代码", "name": "练习组名称", "tagline": "定位口号",
                       "source": "依据出处", "b_good_tpl": "B 合格示范模板", "b_bad_tpl": "B 踩雷示范模板",
                       "c_good_tpl_ok": "C 准确点评模板（B 准确）", "c_good_tpl_bad": "C 准确点评模板（B 不准确）",
                       "sort": "顺序", "status": "状态"},
    "practice_dimension": {"id": "维度记录 ID", "group_id": "所属练习组", "no": "编号", "name": "维度名",
                           "ok_standard": "合格标准", "bad_standard": "不合格表现", "sort": "顺序"},
    "practice_case": {"id": "案例编号", "code": "案例编号", "no": "序号", "speaker": "说话人", "line": "情境原话",
                      "detail": "补充说明", "scene": "场景", "grid": "所属格", "tech": "练习技术",
                      "default_group_id": "默认练习组", "topic": "话题摘要", "core_emotion": "核心情绪词",
                      "a_demo": "A 标准答法", "a_bad": "A 踩雷答法", "sort": "顺序", "status": "状态"},
    "case_emotion_keyword": {"id": "记录 ID", "case_id": "所属案例", "case_code": "案例编号",
                             "word": "情绪词", "sort": "顺序"},
    "case_fact_keyword": {"id": "记录 ID", "case_id": "所属案例", "case_code": "案例编号",
                          "word": "事实关键词", "sort": "顺序"},
    "group_keyword": {"id": "记录 ID", "group_id": "所属练习组", "group_name": "练习组",
                      "kind": "关键词类型（b_good/b_bad/c_key 等）", "word": "关键词", "sort": "顺序"},
    "emotion_word": {"id": "词编号", "word": "情绪词"},
}

RELATIONS = [
    ("PracticeDimension", "group_id", "PracticeGroup", "id", "属于练习组", "N:1", "每组 5–6 条判定维度。"),
    ("PracticeCase", "default_group_id", "PracticeGroup", "id", "默认练习组", "N:1", "每个案例默认绑定 1 组练习技术。"),
    ("CaseEmotionKeyword", "case_id", "PracticeCase", "id", "案例情绪词", "N:1", "案例的情绪词列表。"),
    ("CaseFactKeyword", "case_id", "PracticeCase", "id", "案例事实词", "N:1", "案例的事实关键词列表。"),
    ("GroupKeyword", "group_id", "PracticeGroup", "id", "组关键词", "N:1", "练习组的关键词集合。"),
]

ACTIONS = [
    {"name": "查询练习组", "entity": "PracticeGroup", "sql": S.GROUP_LIST_SQL, "labels": S.GROUP_LIST_LABELS,
     "description": "查询四组练习技术及判定维度（合格标准 / 不合格表现）；可按组代码或组名筛选。",
     "params": [{"name": "group", "type": "string", "required": False, "default": "",
                 "description": "练习组代码或名称：listen4 / consistent / pause / counsel 或中文名；不填返回全部"}]},
    {"name": "查询案例库", "entity": "PracticeCase", "sql": S.CASE_LIST_SQL, "labels": S.CASE_LIST_LABELS,
     "description": "按练习组、场景、所属格或关键词查询可用案例清单。",
     "params": [
         {"name": "group_code", "type": "string", "required": False, "default": "", "description": "练习组代码或名称"},
         {"name": "scene", "type": "string", "required": False, "default": "", "description": "场景：亲子 / 青春期 / 学习 / 夫妻"},
         {"name": "grid", "type": "string", "required": False, "default": "", "description": "所属格：和谐区 / 子女困惑区 / 父母困惑区 / 冲突区"},
         {"name": "keyword", "type": "string", "required": False, "default": "", "description": "说话人 / 原话 / 技术 / 话题关键词"},
         {"name": "limit", "type": "string", "required": False, "default": "20", "description": "返回条数上限"}]},
    {"name": "查看案例详情", "entity": "PracticeCase", "sql": S.CASE_DETAIL_SQL, "labels": S.CASE_DETAIL_LABELS,
     "description": "按案例编号查看完整信息：说话人、情境原话、补充说明、默认练习组、判定维度、情绪词与事实词。",
     "params": [{"name": "case_code", "type": "string", "required": True, "default": "", "description": "案例编号，如 ABC-01"}]},
    {"name": "随机抽案例", "entity": "PracticeCase", "sql": S.RANDOM_CASE_SQL, "labels": S.RANDOM_CASE_LABELS,
     "description": "随机抽取一道案例；可按练习组或场景限定。",
     "params": [
         {"name": "group_code", "type": "string", "required": False, "default": "", "description": "练习组代码或名称"},
         {"name": "scene", "type": "string", "required": False, "default": "", "description": "场景，可不填"}]},
    {"name": "查询示范答法", "entity": "PracticeCase", "sql": S.DEMO_ANSWER_SQL, "labels": S.DEMO_ANSWER_LABELS,
     "description": "查询某案例 A/B/C 三幕的标准示范答法与踩雷答法模板。",
     "params": [{"name": "case_code", "type": "string", "required": True, "default": "", "description": "案例编号"}]},
    {"name": "判定A表达方", "entity": "PracticeCase", "sql": S.JUDGE_A_SQL, "labels": S.JUDGE_A_LABELS,
     "description": "第一幕 A 表达方判定：说出事实 + 至少一个情绪词即准确；返回判定、原因与命中维度。",
     "params": [
         {"name": "case_code", "type": "string", "required": True, "default": "", "description": "案例编号"},
         {"name": "text", "type": "string", "required": True, "default": "", "description": "用户作为表达方的文字发言"}]},
    {"name": "判定B聆听方", "entity": "PracticeCase", "sql": S.JUDGE_B_SQL, "labels": S.JUDGE_B_LABELS,
     "description": "第二幕 B 聆听方判定：按练习组判定维度（合格关键词 / 不合格关键词 / 一致性表达条件）判准确。",
     "params": [
         {"name": "group_code", "type": "string", "required": True, "default": "", "description": "练习组代码或名称"},
         {"name": "case_code", "type": "string", "required": True, "default": "", "description": "案例编号"},
         {"name": "text", "type": "string", "required": True, "default": "", "description": "用户作为聆听方的文字发言"}]},
    {"name": "判定C观察评判方", "entity": "PracticeCase", "sql": S.JUDGE_C_SQL, "labels": S.JUDGE_C_LABELS,
     "description": "第三幕 C 观察评判方判定：不再点选句子；发言需提及第二幕说过的内容 + 命中本组维度 + 结论与 B 判定一致。",
     "params": [
         {"name": "group_code", "type": "string", "required": True, "default": "", "description": "练习组代码或名称"},
         {"name": "b_text", "type": "string", "required": True, "default": "", "description": "用户在第二幕说过的原话"},
         {"name": "b_verdict", "type": "string", "required": True, "default": "", "description": "第二幕 B 判定结论：准确 / 不准确"},
         {"name": "text", "type": "string", "required": True, "default": "", "description": "用户第三幕的文字发言"}]},
]


def attr_type(db_type: str) -> str:
    return TYPE_MAP.get((db_type or "").upper().split("(")[0].strip(), "string")


def main() -> None:
    if not DB_PATH.is_file():
        raise SystemExit(f"结构化库不存在：{DB_PATH}，请先执行 abc_practice_seed.py")

    db = SessionLocal()
    try:
        admin = db.query(User).filter_by(username="admin").one()
        article = AssetService(db)
        bindings = ObjectBindingService(db)
        conn_svc = ConnectionService(db)

        connection = db.query(Connection).filter_by(name=CONN_NAME).first()
        if not connection:
            connection = conn_svc.create(
                name=CONN_NAME, type="sqlite", database=str(DB_PATH),
                writable=False, pool_size=2, rate_limit_qps=20,
                description="ABC 对练结构化库（本地 SQLite，只读）。",
                user_id=admin.id,
            )
            print(f"连接已建 {CONN_NAME}")
        else:
            print(f"连接已存在 {CONN_NAME}")
        if connection.writable:
            connection.writable = False
            db.commit()

        assets = {}
        for spec in ENTITIES:
            asset = db.query(Asset).filter_by(alias=spec["alias"], status="active").first()
            if not asset:
                asset = article.register(
                    name=spec["table"], kind="table",
                    locator={"table": spec["table"]},
                    connection_id=connection.id, alias=spec["alias"],
                    description=spec["description"], domain=ONTOLOGY_CODE,
                    tags=["ABC对练", "导学师"], refresh_policy="on_demand",
                    cache_ttl_seconds=0, user_id=admin.id,
                )
                print(f"  资产已建 {spec['alias']}")
            assets[spec["name"]] = asset

        ontology = db.query(ScenarioDict).filter_by(code=ONTOLOGY_CODE).first()
        if not ontology:
            ontology = ScenarioDict(
                code=ONTOLOGY_CODE, name=ONTOLOGY_NAME, sort_order=56,
                description=("ABC 对练：四组练习技术判定维度、12 道案例、情绪/事实关键词与"
                             "A/B/C 三幕只读判定动作；供导学师 ABC 对练智能体查询与判定。"),
            )
            db.add(ontology)
            db.commit()
            db.refresh(ontology)
            print(f"本体已建 {ONTOLOGY_CODE}")
        else:
            print(f"本体已存在 {ONTOLOGY_CODE}")

        entities: dict[str, OntologyEntity] = {}
        for spec in ENTITIES:
            asset = assets[spec["name"]]
            columns = {c["name"]: c for c in asset.schema_snapshot or []}
            entity = db.query(OntologyEntity).filter_by(
                ontology_id=ontology.id, name=spec["name"]).first()
            if entity:
                entities[spec["name"]] = entity
                print(f"  对象已存在 {spec['name']}")
                continue
            entity = OntologyEntity(
                id=gen_uuid(), ontology_id=ontology.id, name=spec["name"],
                name_cn=spec["name_cn"], tier=1, status="active",
                description=spec["description"],
                config_json={"asset_id": asset.id, "table_name": spec["table"], "primary_key": "id"},
                created_by=admin.id,
            )
            db.add(entity)
            db.flush()
            descriptions = ATTRIBUTE_DESCRIPTIONS.get(spec["table"], {})
            mappings = []
            for col_name, col in columns.items():
                attribute = EntityAttribute(
                    entity_id=entity.id, name=col_name,
                    type=attr_type(col.get("type") or ""),
                    description=descriptions.get(col_name) or col.get("comment") or col_name,
                    required=False, source_table=spec["table"], source_field=col_name,
                    data_status="已绑定",
                )
                db.add(attribute)
                db.flush()
                mappings.append({"attribute_id": attribute.id, "source_column": col_name, "transform": None})
            bindings.create(object_type_id=entity.id, asset_id=asset.id, role="primary",
                            field_mappings=mappings, id_column="id", user_id=admin.id)
            entities[spec["name"]] = entity
            print(f"  对象已建 {spec['name_cn']}（{spec['name']}）")

        created = 0
        for source_name, source_field, target_name, target_field, name, card, desc in RELATIONS:
            source, target = entities[source_name], entities[target_name]
            if db.query(EntityRelation).filter_by(from_entity_id=source.id, name=name).first():
                continue
            db.add(EntityRelation(
                from_entity_id=source.id, to_entity_id=target.id, name=name,
                rel_type="association", cardinality=card, acyclic=True,
                description=desc, source_field=source_field, target_field=target_field,
            ))
            created += 1
        db.commit()
        print(f"关系新增 {created} 条")

        for spec in ACTIONS:
            entity = entities[spec["entity"]]
            config = {
                "connection_id": connection.id,
                "ontology_id": ontology.id,
                "sql": spec["sql"],
                "preview_markdown": False,
                "column_labels": spec["labels"],
                "count_unit": "条",
            }
            action = db.query(EntityAction).filter_by(entity_id=entity.id, name=spec["name"]).first()
            if action:
                action.type_config = config
                action.parameters_json = spec["params"]
                action.description = spec["description"]
                action.ontology_id = ontology.id
                action.status = "active"
                flag_modified(action, "type_config")
            else:
                db.add(EntityAction(
                    entity_id=entity.id, ontology_id=ontology.id, name=spec["name"],
                    category="domain", action_type="sql_exec", type_config=config,
                    description=spec["description"], status="active",
                    parameters_json=spec["params"],
                ))
            db.commit()
            print(f"动作已保存：{spec['name']}")

        version = db.query(OntologyVersion).filter_by(
            ontology_id=ontology.id, status="published", is_active=True).first()
        present = {row.name: ((row.type_config or {}).get("sql") or "",
                              bool((row.type_config or {}).get("preview_markdown")))
                   for row in db.query(OntologyVersionAction)
                   .filter_by(version_id=version.id).all()} if version else {}
        same = all(present.get(s["name"]) == (s["sql"], False) for s in ACTIONS)
        if version and same:
            version_id = version.id
            print(f"版本内容一致，跳过发布：v{version.version_number}")
        else:
            published = quick_publish(QuickPublishRequest(
                ontology_id=ontology.id, name=VERSION_NAME,
                description="ABC 对练：四组练习技术、12 道案例与 A/B/C 三幕只读判定动作。",
            ), db, admin)
            version_id = published["version_id"]
            print(f"已发布 v{published['version_number']}")

        print(json.dumps({
            "ontology_id": ontology.id, "version_id": version_id,
            "entities": len(entities),
            "actions": {a["name"]: db.query(EntityAction).filter_by(
                entity_id=entities[a["entity"]].id, name=a["name"]).one().id for a in ACTIONS},
        }, ensure_ascii=False, indent=2))
    finally:
        db.close()


if __name__ == "__main__":
    main()
