"""ABC 对练本体结构化库：local-data/abc_practice_seed.json -> local-data/abc_practice.db

表：
  practice_group / practice_dimension / practice_case /
  case_emotion_keyword / case_fact_keyword / group_keyword / emotion_word
可重复执行：就地重建表数据。
用法：python abc_practice_seed.py
"""
from __future__ import annotations

import json
import sqlite3
from pathlib import Path

ROOT = Path(r"D:\Cursor\ontology")
SEED_JSON = ROOT / "local-data" / "abc_practice_seed.json"
DB_PATH = ROOT / "local-data" / "abc_practice.db"

GROUP_TEMPLATES = {
    "listen4": {
        "b_good_tpl": "听起来，{topic}，让你现在真的很{emotion}，是这样吗？我愿意听你慢慢说，你先讲，我在听。",
        "b_bad_tpl": "这有什么好{emotion}的，别想太多。你就应该把心思放在正事上。",
        "c_good_tpl_ok": "这段回应先处理了心情，把「{emotion}」的情绪说出来了，也守住了聆听的边界。",
        "c_good_tpl_bad": "这段回应没有先处理心情，直接讲道理、给建议，踩了不合格表现，本组要求先接住情绪。",
    },
    "consistent": {
        "b_good_tpl": "当我听到你这样说的时候，我心里有点着急，也有点难过。我希望我们能坐下来好好说，一起想办法。",
        "b_bad_tpl": "你怎么这么不懂事，总是这样，你就应该听我的。别再说这些没用的。",
        "c_good_tpl_ok": "这段回应说清了自己的感受和影响，也尊重了对方，做到了照顾自己和尊重他人。",
        "c_good_tpl_bad": "这段回应用了你你你在指责和贴标签，没有说出自己的感受和影响，不合格。",
    },
    "pause": {
        "b_good_tpl": "我们先暂停一下，我现在情绪有点上来了，需要深呼吸冷静一下。等晚点我们约个合适的时间再好好聊，好吗？",
        "b_bad_tpl": "今天必须说清楚，不说清楚谁也别走。你再说一句试试！",
        "c_good_tpl_ok": "这段回应及时识别到温度线在上升，先暂停并用深呼吸冷静下来，还约了时间再复盘。",
        "c_good_tpl_bad": "这段回应没有及时暂停，反而越吵越升级，踩了不合格表现，应该先冷静再复盘。",
    },
    "counsel": {
        "b_good_tpl": "听起来你真的很{emotion}，谢谢你愿意把心里的话说出来，我听到了。我欣赏你愿意面对这件事，那你希望接下来是什么样子呢？",
        "b_bad_tpl": "这明显就是你的不对，听我的，赶紧去道歉。这事我来判，你别再说了。",
        "c_good_tpl_ok": "这段回应先蹲下来聆听对方的情绪，又用欣赏接住对方，还引导对方说出想要的愿景，没有站队。",
        "c_good_tpl_bad": "这段回应没有蹲下来聆听，直接站队断案，没做到角色归位，不合格。",
    },
}

EXTRA_KEYWORDS = {
    "c_neg": ["不合格", "踩雷", "做错了", "没做到", "未达到", "不应该", "说反了", "搞错了"],
    "c_problem": ["不合格", "踩雷", "没做到", "未达到", "不应该", "讲道理", "给建议", "越界", "指责", "贴标签",
                  "升级", "站队", "断案", "不够", "不对", "错误", "问题", "没有", "没接住", "没先"],
    "c_praise": ["做得很好", "说得很好", "很准确", "符合标准", "没问题", "对了", "很棒", "挺好"],
    "listen4": {
        "listen_sep": ["看来你", "听起来", "你是不是", "是不是", "是这样吗", "对吗", "是这意思吗"],
    },
    "consistent": {
        "consistent_feel": ["生气", "难过", "伤心", "失望", "担心", "着急", "焦虑", "烦躁", "难受", "委屈",
                            "害怕", "不舒服", "心寒", "无力", "挫败", "心疼", "痛苦", "紧张", "不安", "郁闷", "不开心"],
        "consistent_cue": ["当", "的时候", "我听到", "我看到", "我心里", "我觉得", "我感到", "我很", "我真的",
                           "我有点", "我希望", "因为", "影响", "没法", "不能", "睡不着", "一起", "感受"],
    },
    "pause": {
        "pause_calm": ["深呼吸", "冷静", "离开", "出去走走", "缓缓", "缓一缓"],
        "pause_review": ["约", "晚点", "回头", "改天", "合适的时间", "好好聊"],
    },
    "counsel": {
        "counsel_listen": ["看来你", "听起来", "是不是", "我在听", "愿意听", "慢慢", "我听到了", "心疼"],
        "counsel_appreciate": ["欣赏", "归因", "因为你"],
        "counsel_vision": ["希望", "想要", "期待", "愿景", "如果", "你觉得呢", "怎么想"],
    },
}


def main() -> None:
    if not SEED_JSON.is_file():
        raise SystemExit(f"缺少种子 JSON：{SEED_JSON}，请先执行 export_abc_practice_seed.mjs")
    data = json.loads(SEED_JSON.read_text(encoding="utf-8"))
    conn = sqlite3.connect(str(DB_PATH))
    cur = conn.cursor()
    cur.executescript("""
    DROP TABLE IF EXISTS practice_group;
    DROP TABLE IF EXISTS practice_dimension;
    DROP TABLE IF EXISTS practice_case;
    DROP TABLE IF EXISTS case_emotion_keyword;
    DROP TABLE IF EXISTS case_fact_keyword;
    DROP TABLE IF EXISTS group_keyword;
    DROP TABLE IF EXISTS emotion_word;

    CREATE TABLE practice_group (
      id TEXT PRIMARY KEY, code TEXT, name TEXT, tagline TEXT, source TEXT,
      b_good_tpl TEXT, b_bad_tpl TEXT, c_good_tpl_ok TEXT, c_good_tpl_bad TEXT,
      sort INTEGER, status TEXT
    );
    CREATE TABLE practice_dimension (
      id TEXT PRIMARY KEY, group_id TEXT, no TEXT, name TEXT,
      ok_standard TEXT, bad_standard TEXT, sort INTEGER
    );
    CREATE TABLE practice_case (
      id TEXT PRIMARY KEY, code TEXT, no INTEGER, speaker TEXT, line TEXT, detail TEXT,
      scene TEXT, grid TEXT, tech TEXT, default_group_id TEXT, topic TEXT,
      core_emotion TEXT, a_demo TEXT, a_bad TEXT, sort INTEGER, status TEXT
    );
    CREATE TABLE case_emotion_keyword (
      id TEXT PRIMARY KEY, case_id TEXT, case_code TEXT, word TEXT, sort INTEGER
    );
    CREATE TABLE case_fact_keyword (
      id TEXT PRIMARY KEY, case_id TEXT, case_code TEXT, word TEXT, sort INTEGER
    );
    CREATE TABLE group_keyword (
      id TEXT PRIMARY KEY, group_id TEXT, group_name TEXT, kind TEXT, word TEXT, sort INTEGER
    );
    CREATE TABLE emotion_word (
      id TEXT PRIMARY KEY, word TEXT
    );
    """)

    for gi, g in enumerate(data["groups"], start=1):
        tpl = GROUP_TEMPLATES.get(g["id"], {})
        cur.execute(
            "INSERT INTO practice_group VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (g["id"], g["id"], g["name"], g["tagline"], g.get("source", ""),
             tpl.get("b_good_tpl", ""), tpl.get("b_bad_tpl", ""),
             tpl.get("c_good_tpl_ok", ""), tpl.get("c_good_tpl_bad", ""), gi, "启用"))
        for di, d in enumerate(g.get("dims", []), start=1):
            cur.execute(
                "INSERT INTO practice_dimension VALUES (?,?,?,?,?,?,?)",
                (f"{g['id']}:{di}", g["id"], d.get("no", ""), d.get("name", ""),
                 d.get("ok", ""), d.get("bad", ""), di))
        kw_sets = [("b_good", g.get("bGood", [])), ("b_bad", g.get("bBad", [])), ("c_key", g.get("cKeys", []))]
        for kind, words in kw_sets:
            for wi, w in enumerate(words, start=1):
                cur.execute(
                    "INSERT INTO group_keyword VALUES (?,?,?,?,?,?)",
                    (f"{g['id']}:{kind}:{wi}", g["id"], g["name"], kind, w, wi))
        extra = EXTRA_KEYWORDS.get(g["id"], {})
        for kind, words in extra.items():
            for wi, w in enumerate(words, start=1):
                cur.execute(
                    "INSERT INTO group_keyword VALUES (?,?,?,?,?,?)",
                    (f"{g['id']}:{kind}:{wi}", g["id"], g["name"], kind, w, wi))
    for kind in ("c_neg", "c_problem", "c_praise"):
        for wi, w in enumerate(EXTRA_KEYWORDS[kind], start=1):
            cur.execute(
                "INSERT INTO group_keyword VALUES (?,?,?,?,?,?)",
                (f"all:{kind}:{wi}", "*", "通用", kind, w, wi))

    for ci, c in enumerate(data["cases"], start=1):
        cur.execute(
            "INSERT INTO practice_case VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (c["id"], c["code"], c.get("no", ci), c.get("speaker", ""), c.get("line", ""),
             c.get("detail", ""), c.get("scene", ""), c.get("grid", ""), c.get("tech", ""),
             c.get("group", ""), c.get("topic", ""), c.get("emotion", ""), c.get("aDemo", ""),
             c.get("aBad", ""), ci, "启用"))
        for wi, w in enumerate(c.get("emotions", []), start=1):
            cur.execute(
                "INSERT INTO case_emotion_keyword VALUES (?,?,?,?,?)",
                (f"{c['id']}:emo:{wi}", c["id"], c["code"], w, wi))
        for wi, w in enumerate(c.get("facts", []), start=1):
            cur.execute(
                "INSERT INTO case_fact_keyword VALUES (?,?,?,?,?)",
                (f"{c['id']}:fact:{wi}", c["id"], c["code"], w, wi))

    for wi, w in enumerate(data.get("emotionWords", []), start=1):
        cur.execute("INSERT INTO emotion_word VALUES (?,?)", (f"EW-{wi:03d}", w))

    conn.commit()
    counts = {t: cur.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in
              ("practice_group", "practice_dimension", "practice_case", "case_emotion_keyword",
               "case_fact_keyword", "group_keyword", "emotion_word")}
    conn.close()
    print(f"已重建 {DB_PATH}")
    print(json.dumps(counts, ensure_ascii=False))


if __name__ == "__main__":
    main()
