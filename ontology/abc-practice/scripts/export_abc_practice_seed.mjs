/* 导出导学师 ABC 对练种子数据（abc-data.js）为 JSON，供本体落库脚本读取。
   用法：node export_abc_practice_seed.mjs
   输出：D:\Cursor\ontology\local-data\abc_practice_seed.json
*/
import fs from "node:fs";
import vm from "node:vm";

const src = "D:/Cursor/testProject-portal-v103/6q-tutor-app/abc-data.js";
const out = "D:/Cursor/ontology/local-data/abc_practice_seed.json";

const code = fs.readFileSync(src, "utf8");
const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const D = sandbox.window.AbcData;

const data = {
  groups: D.GROUPS.map((g) => ({
    id: g.id,
    name: g.name,
    tagline: g.tagline,
    source: g.source || "",
    dims: g.dims || [],
    cKeys: g.cKeys || [],
    bGood: g.bGood || [],
    bBad: g.bBad || [],
  })),
  cases: D.CASES.map((c) => ({
    id: c.id,
    no: c.no,
    code: c.code,
    speaker: c.speaker,
    line: c.line,
    detail: c.detail || "",
    scene: c.scene,
    grid: c.grid,
    tech: c.tech,
    group: c.group,
    topic: c.topic || "",
    emotion: c.emotion || "",
    emotions: c.emotions || [],
    facts: c.facts || [],
    aDemo: c.aDemo || "",
    aBad: c.aBad || "",
  })),
  emotionWords: D.EMOTION_WORDS || [],
};
fs.writeFileSync(out, JSON.stringify(data, null, 1), "utf8");
console.log("exported", out, "groups", data.groups.length, "cases", data.cases.length, "emotionWords", data.emotionWords.length);
