"""ABC 对练本体：只读查询与判定 SQL（SQLite，参数统一用 $name）。"""

GROUP_LIST_SQL = """
SELECT
  g.id AS group_code,
  g.name AS group_name,
  g.tagline AS tagline,
  (SELECT GROUP_CONCAT(d.no || ' ' || d.name || '：合格 ' || d.ok_standard || '；不合格 ' || d.bad_standard, '；')
     FROM practice_dimension d WHERE d.group_id = g.id ORDER BY d.sort) AS dimensions,
  g.source AS source
FROM practice_group g
WHERE ($group = '' OR g.id = $group OR g.name = $group)
ORDER BY g.sort
"""

GROUP_LIST_LABELS = {
    "group_code": "练习组代码", "group_name": "练习组", "tagline": "定位",
    "dimensions": "判定维度（合格标准 / 不合格表现）", "source": "依据出处",
}

CASE_LIST_SQL = """
SELECT
  c.code AS case_code,
  c.speaker AS speaker,
  c.line AS line,
  c.scene AS scene,
  c.grid AS grid,
  c.tech AS tech,
  c.default_group_id AS group_code,
  g.name AS group_name,
  c.topic AS topic,
  c.core_emotion AS core_emotion
FROM practice_case c
LEFT JOIN practice_group g ON g.id = c.default_group_id
WHERE c.status = '启用'
  AND ($group_code = '' OR c.default_group_id = $group_code
       OR c.default_group_id = (SELECT id FROM practice_group WHERE name = $group_code LIMIT 1))
  AND ($scene = '' OR c.scene = $scene)
  AND ($grid = '' OR c.grid = $grid)
  AND ($keyword = '' OR c.speaker LIKE '%' || $keyword || '%' OR c.line LIKE '%' || $keyword || '%'
       OR c.tech LIKE '%' || $keyword || '%' OR c.topic LIKE '%' || $keyword || '%')
ORDER BY c.sort
LIMIT CAST($limit AS INTEGER)
"""

CASE_LIST_LABELS = {
    "case_code": "案例编号", "speaker": "说话人", "line": "情境原话", "scene": "场景",
    "grid": "所属格", "tech": "练习技术", "group_code": "默认练习组代码",
    "group_name": "默认练习组", "topic": "话题摘要", "core_emotion": "核心情绪词",
}

CASE_DETAIL_SQL = """
SELECT
  c.code AS case_code,
  c.speaker AS speaker,
  c.line AS line,
  c.detail AS detail,
  c.scene AS scene,
  c.grid AS grid,
  c.tech AS tech,
  c.default_group_id AS group_code,
  g.name AS group_name,
  g.tagline AS tagline,
  c.topic AS topic,
  c.core_emotion AS core_emotion,
  (SELECT GROUP_CONCAT(d.no || ' ' || d.name, ' / ')
     FROM practice_dimension d WHERE d.group_id = g.id ORDER BY d.sort) AS dimension_names,
  (SELECT GROUP_CONCAT(d.no || ' ' || d.name || '：合格 ' || d.ok_standard || '；不合格 ' || d.bad_standard, '；')
     FROM practice_dimension d WHERE d.group_id = g.id ORDER BY d.sort) AS dimensions,
  (SELECT GROUP_CONCAT(k.word, '、') FROM case_emotion_keyword k WHERE k.case_id = c.id ORDER BY k.sort) AS emotions,
  (SELECT GROUP_CONCAT(k.word, '、') FROM case_fact_keyword k WHERE k.case_id = c.id ORDER BY k.sort) AS facts
FROM practice_case c
LEFT JOIN practice_group g ON g.id = c.default_group_id
WHERE c.code = $case_code
"""

CASE_DETAIL_LABELS = {
    "case_code": "案例编号", "speaker": "说话人", "line": "情境原话", "detail": "补充说明",
    "scene": "场景", "grid": "所属格", "tech": "练习技术", "group_code": "默认练习组代码",
    "group_name": "默认练习组", "tagline": "定位", "topic": "话题摘要", "core_emotion": "核心情绪词",
    "dimension_names": "判定维度名", "dimensions": "判定维度（合格标准 / 不合格表现）",
    "emotions": "情绪词列表", "facts": "事实关键词",
}

RANDOM_CASE_SQL = """
SELECT
  c.code AS case_code,
  c.speaker AS speaker,
  c.line AS line,
  c.detail AS detail,
  c.scene AS scene,
  c.grid AS grid,
  c.tech AS tech,
  c.default_group_id AS group_code,
  g.name AS group_name,
  g.tagline AS tagline,
  c.topic AS topic,
  c.core_emotion AS core_emotion
FROM practice_case c
LEFT JOIN practice_group g ON g.id = c.default_group_id
WHERE c.status = '启用'
  AND ($group_code = '' OR c.default_group_id = $group_code
       OR c.default_group_id = (SELECT id FROM practice_group WHERE name = $group_code LIMIT 1))
  AND ($scene = '' OR c.scene = $scene)
ORDER BY RANDOM()
LIMIT 1
"""

RANDOM_CASE_LABELS = CASE_DETAIL_LABELS

DEMO_ANSWER_SQL = """
SELECT
  c.code AS case_code,
  c.topic AS topic,
  c.core_emotion AS core_emotion,
  c.a_demo AS a_demo,
  c.a_bad AS a_bad,
  g.b_good_tpl AS b_good_tpl,
  g.b_bad_tpl AS b_bad_tpl,
  g.c_good_tpl_ok AS c_good_tpl_ok,
  g.c_good_tpl_bad AS c_good_tpl_bad
FROM practice_case c
LEFT JOIN practice_group g ON g.id = c.default_group_id
WHERE c.code = $case_code
"""

DEMO_ANSWER_LABELS = {
    "case_code": "案例编号", "topic": "话题摘要", "core_emotion": "核心情绪词",
    "a_demo": "A 标准答法", "a_bad": "A 踩雷答法",
    "b_good_tpl": "B 标准答法模板", "b_bad_tpl": "B 踩雷答法模板",
    "c_good_tpl_ok": "C 准确点评模板（B 准确）", "c_good_tpl_bad": "C 准确点评模板（B 不准确）",
}

JUDGE_A_SQL = """
WITH base AS (
  SELECT
    c.code AS case_code,
    c.speaker AS speaker,
    c.topic AS topic,
    c.core_emotion AS core_emotion,
    COALESCE(
      (SELECT k.word FROM case_emotion_keyword k
        WHERE k.case_id = c.id AND instr($text, k.word) > 0 ORDER BY k.sort LIMIT 1),
      (SELECT ew.word FROM emotion_word ew
        WHERE instr($text, ew.word) > 0 ORDER BY length(ew.word) DESC LIMIT 1),
      ''
    ) AS emotion_hit,
    COALESCE(
      (SELECT k.word FROM case_fact_keyword k
        WHERE k.case_id = c.id AND instr($text, k.word) > 0 ORDER BY k.sort LIMIT 1),
      ''
    ) AS fact_hit
  FROM practice_case c
  WHERE c.code = $case_code
),
calc AS (
  SELECT base.*,
    CASE WHEN emotion_hit <> '' THEN 1 ELSE 0 END AS has_emotion,
    CASE WHEN fact_hit <> '' OR length($text) >= 14 THEN 1 ELSE 0 END AS has_fact
  FROM base
)
SELECT
  case_code,
  speaker,
  topic,
  core_emotion,
  has_emotion,
  has_fact,
  CASE WHEN has_emotion = 1 AND has_fact = 1 THEN 1 ELSE 0 END AS ok,
  CASE WHEN has_emotion = 1 AND has_fact = 1 THEN '准确' ELSE '不准确' END AS verdict,
  emotion_hit,
  fact_hit,
  CASE
    WHEN has_emotion = 0 THEN
      '没达到 A 表达方的要求：只说了事情，没有说出此刻的情绪词（如「' || core_emotion || '」「难受」「委屈」）。'
    WHEN has_fact = 0 THEN
      '没达到 A 表达方的要求：只说了情绪，没有交代发生了什么事实（哪一刻、哪件事）。'
    ELSE
      '准确：说出了事实，也准确说出了情绪词「' || emotion_hit || '」。'
  END AS reason,
  CASE
    WHEN has_emotion = 1 AND has_fact = 1 THEN '事实,情绪词「' || emotion_hit || '」'
    WHEN has_emotion = 1 THEN '情绪词「' || emotion_hit || '」'
    WHEN has_fact = 1 THEN '事实'
    ELSE ''
  END AS hits
FROM calc
"""

JUDGE_A_LABELS = {
    "case_code": "案例编号", "speaker": "说话人", "topic": "话题摘要", "core_emotion": "核心情绪词",
    "has_emotion": "是否说出情绪", "has_fact": "是否交代事实", "ok": "是否准确",
    "verdict": "判定", "emotion_hit": "命中情绪词", "fact_hit": "命中事实词",
    "reason": "原因", "hits": "命中维度",
}

JUDGE_B_SQL = """
WITH
g AS (
  SELECT * FROM practice_group
  WHERE id = $group_code OR name = $group_code
  LIMIT 1
),
c AS (
  SELECT * FROM practice_case WHERE code = $case_code LIMIT 1
),
base AS (
  SELECT
    g.id AS group_code,
    g.name AS group_name,
    g.tagline AS tagline,
    c.code AS case_code,
    c.core_emotion AS core_emotion,
    COALESCE((SELECT k.word FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'b_bad' AND instr($text, k.word) > 0
      ORDER BY length(k.word) DESC LIMIT 1), '') AS bad_hit,
    COALESCE((SELECT k.word FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'b_good' AND instr($text, k.word) > 0
      ORDER BY length(k.word) DESC LIMIT 1), '') AS good_hit,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'listen_sep' AND instr($text, k.word) > 0) AS sep_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'consistent_feel' AND instr($text, k.word) > 0) AS feel_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'consistent_cue' AND instr($text, k.word) > 0) AS cue_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'pause_calm' AND instr($text, k.word) > 0) AS calm_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'pause_review' AND instr($text, k.word) > 0) AS review_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'counsel_listen' AND instr($text, k.word) > 0) AS clisten_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'counsel_appreciate' AND instr($text, k.word) > 0) AS cappr_count,
    (SELECT COUNT(*) FROM group_keyword k
      WHERE k.group_id = g.id AND k.kind = 'counsel_vision' AND instr($text, k.word) > 0) AS cvision_count,
    CASE WHEN instr($text, '我') > 0 THEN 1 ELSE 0 END AS has_wo,
    length($text) AS text_len
  FROM g CROSS JOIN c
),
flags AS (
  SELECT base.*,
    CASE
      WHEN group_code = 'listen4' THEN
        CASE WHEN bad_hit <> '' THEN 0 WHEN good_hit = '' THEN 0 ELSE 1 END
      WHEN group_code = 'consistent' THEN
        CASE WHEN bad_hit <> '' THEN 0
             WHEN NOT (has_wo = 1 AND feel_count > 0) THEN 0
             WHEN NOT (cue_count > 0 OR text_len >= 14) THEN 0
             ELSE 1 END
      WHEN group_code = 'pause' THEN
        CASE WHEN bad_hit <> '' THEN 0 WHEN good_hit = '' THEN 0 ELSE 1 END
      ELSE
        CASE WHEN bad_hit <> '' THEN 0 WHEN good_hit = '' THEN 0 ELSE 1 END
    END AS ok
  FROM base
)
SELECT
  group_code,
  group_name,
  case_code,
  ok,
  CASE WHEN ok = 1 THEN '准确' ELSE '不准确' END AS verdict,
  bad_hit,
  good_hit,
  CASE
    WHEN ok = 1 AND group_code = 'listen4' THEN
      '准确：先接住了对方的情绪，把情绪词说出来了，也没有越界讲道理。'
    WHEN ok = 1 AND group_code = 'consistent' THEN
      '准确：用「你行为—我影响—我感受」说出了自己的感受和影响，没有指责或贴标签。'
    WHEN ok = 1 AND group_code = 'pause' THEN
      '准确：识别到温度线在上升，先喊暂停，用深呼吸/冷静处理情绪，并约了时间再谈。'
    WHEN ok = 1 THEN
      '准确：先蹲下来聆听，用带归因的欣赏接住对方，再引导对方说出愿景，没有站队。'
    WHEN bad_hit <> '' AND group_code = 'listen4' THEN
      '踩了不合格表现：先讲道理、先处理事情（你说到「' || bad_hit || '」）。本组要求①先处理心情：先把对方情绪词说出来，让对方愿意继续说。'
    WHEN bad_hit <> '' AND group_code = 'consistent' THEN
      '踩了不合格表现：用「你你你」、贴标签（你说到「' || bad_hit || '」）。一致性表达要用「你行为—我影响—我感受」，不指责。'
    WHEN bad_hit <> '' AND group_code = 'pause' THEN
      '踩了不合格表现：越吵越推进、没有暂停（你说到「' || bad_hit || '」）。本组要求②及时暂停：任一方喊停即停，先处理情绪。'
    WHEN bad_hit <> '' THEN
      '踩了不合格表现：站队 / 断案 / 直接给建议（你说到「' || bad_hit || '」）。辅导对练要蹲下来聆听，不站队。'
    WHEN group_code = 'listen4' THEN
      '没达到合格标准①先处理心情：没有说出对方的情绪词，也没让对方感到被听见。先接住情绪，再处理事情。'
    WHEN group_code = 'consistent' AND NOT (has_wo = 1 AND feel_count > 0) THEN
      '没达到合格标准①照顾自己：没有说出自己的感受与影响（例如「我很着急」「我心里有点难过」）。'
    WHEN group_code = 'consistent' THEN
      '没达到合格标准②尊重他人：还要说清「你行为—我影响—我感受」里的具体行为或影响。'
    WHEN group_code = 'pause' THEN
      '没达到合格标准②及时暂停：没有识别升级并喊停（如「我们先暂停一下」「我需要冷静一下」）。'
    ELSE
      '没达到合格标准：没有蹲下来聆听、欣赏或引导愿景。先接住情绪，再欣赏，再问对方想要什么。'
  END AS reason,
  CASE
    WHEN ok = 1 AND group_code = 'listen4' THEN
      '①先处理心情' || CASE WHEN sep_count > 0 THEN '，②事实与情绪分开' ELSE '' END || '，⑤不越界'
    WHEN ok = 1 AND group_code = 'consistent' THEN '①照顾自己，②尊重他人，④内外一致'
    WHEN ok = 1 AND group_code = 'pause' THEN
      '②及时暂停' || CASE WHEN calm_count > 0 THEN '，③冷静方式' ELSE '' END
      || CASE WHEN review_count > 0 THEN '，④复盘邀请' ELSE '' END
    WHEN ok = 1 THEN
      CASE WHEN clisten_count > 0 THEN '①蹲下来·②聆听' WHEN 1 = 1 THEN '①蹲下来·②聆听' ELSE '' END
      || CASE WHEN cappr_count > 0 THEN '，③欣赏' ELSE '' END
      || CASE WHEN cvision_count > 0 THEN '，④愿景' ELSE '' END
      || '，⑤角色归位'
    ELSE ''
  END AS hits
FROM flags
"""

JUDGE_B_LABELS = {
    "group_code": "练习组代码", "group_name": "练习组", "case_code": "案例编号",
    "ok": "是否准确", "verdict": "判定", "bad_hit": "踩雷词", "good_hit": "合格词",
    "reason": "原因", "hits": "命中维度",
}

JUDGE_C_SQL = """
WITH RECURSIVE
g AS (
  SELECT * FROM practice_group
  WHERE id = $group_code OR name = $group_code
  LIMIT 1
),
nums(i) AS (
  SELECT 1
  UNION ALL
  SELECT i + 1 FROM nums WHERE i < length($b_text)
),
grams4 AS (
  SELECT DISTINCT substr($b_text, i, 4) AS gram
  FROM nums WHERE i <= length($b_text) - 3
),
bigrams AS (
  SELECT DISTINCT substr($b_text, i, 2) AS gram
  FROM nums
  WHERE i <= length($b_text) - 1
    AND instr('，。！？、；：,.!?; 　（）()「」《》', substr($b_text, i, 1)) = 0
    AND instr('，。！？、；：,.!?; 　（）()「」《》', substr($b_text, i + 1, 1)) = 0
),
m AS (
  SELECT
    (SELECT COUNT(*) FROM grams4 WHERE gram <> '' AND instr($text, gram) > 0) AS gram4_hit,
    (SELECT COUNT(*) FROM bigrams WHERE gram <> '' AND instr($text, gram) > 0) AS bigram_hit,
    COALESCE((SELECT k.word FROM group_keyword k
      WHERE k.group_id = (SELECT id FROM g) AND k.kind = 'c_key' AND instr($text, k.word) > 0
      ORDER BY length(k.word) DESC LIMIT 1), '') AS key_hit,
    COALESCE((SELECT k.word FROM group_keyword k
      WHERE k.kind = 'c_neg' AND instr($text, k.word) > 0
      ORDER BY length(k.word) DESC LIMIT 1), '') AS neg_hit,
    COALESCE((SELECT k.word FROM group_keyword k
      WHERE k.kind = 'c_problem' AND instr($text, k.word) > 0
      ORDER BY length(k.word) DESC LIMIT 1), '') AS problem_hit,
    COALESCE((SELECT k.word FROM group_keyword k
      WHERE k.kind = 'c_praise' AND instr($text, k.word) > 0
      ORDER BY length(k.word) DESC LIMIT 1), '') AS praise_hit,
    CASE WHEN $b_text <> '' AND (
      (SELECT COUNT(*) FROM grams4 WHERE gram <> '' AND instr($text, gram) > 0) > 0
      OR (SELECT COUNT(*) FROM bigrams WHERE gram <> '' AND instr($text, gram) > 0) >= 2
    ) THEN 1 ELSE 0 END AS mentions_b
),
flags AS (
  SELECT m.*,
    CASE WHEN $b_verdict IN ('准确', '1', 'true', '是', '正确') THEN 1 ELSE 0 END AS b_is_ok,
    (SELECT name FROM practice_dimension WHERE group_id = (SELECT id FROM g) ORDER BY sort LIMIT 1) AS first_dim
  FROM m
),
calc AS (
  SELECT flags.*,
    CASE
      WHEN mentions_b = 0 THEN 0
      WHEN key_hit = '' THEN 0
      WHEN b_is_ok = 1 AND neg_hit <> '' THEN 0
      WHEN b_is_ok = 0 AND problem_hit = '' THEN 0
      ELSE 1
    END AS ok
  FROM flags
)
SELECT
  (SELECT name FROM g) AS group_name,
  mentions_b,
  key_hit,
  ok,
  CASE WHEN ok = 1 THEN '准确' ELSE '不准确' END AS verdict,
  CASE
    WHEN mentions_b = 0 THEN
      '没有提到你在第二幕说过的内容。先提到你第二幕说过的内容，再点评它是否符合本组判定维度。'
    WHEN key_hit = '' THEN
      '理由没有对应到本组判定维度。要说出第二幕那句话符合/违反了哪一条合格标准或不合格表现（如「' || COALESCE(first_dim, '') || '」）。'
    WHEN b_is_ok = 1 AND neg_hit <> '' THEN
      '第二幕那句话是符合合格标准的，观察结论说反了（你说到「' || neg_hit || '」）。'
    WHEN b_is_ok = 0 AND problem_hit = '' THEN
      '第二幕那句话其实踩了不合格表现，要指出具体问题，不能只说好或只说维度名。'
    WHEN b_is_ok = 1 THEN
      '观察准确：提到了第二幕说过的内容，也对照本组判定维度说明了理由。'
    ELSE
      '观察准确：提到了第二幕说过的内容，并指出了问题，对应到本组的判定维度。'
  END AS reason,
  CASE WHEN ok = 1 THEN '提及第二幕内容,观察维度：' || key_hit ELSE '' END AS hits
FROM calc
"""

JUDGE_C_LABELS = {
    "group_name": "练习组", "mentions_b": "是否提及第二幕内容", "key_hit": "命中维度词",
    "ok": "是否准确", "verdict": "判定", "reason": "原因", "hits": "命中维度",
}
