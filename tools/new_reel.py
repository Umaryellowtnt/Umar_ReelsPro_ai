#!/usr/bin/env python3
"""new_reel.py — новый ролик в своём проекте.

  python3 tools/new_reel.py исходный.aep копия.aep "ролик.mp4" reels/01 "Название композиции" "папка материалов/" [минимализм|динамика]

Открытый проект сохраняется копией, из копии убираются композиции прошлой сборки (метка «TM»),
ролик импортируется, под него делается композиция 1:1, рядом пишется reel.json. Исходный проект не меняется.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ae
from build import esc
if len(sys.argv) < 7: sys.exit(__doc__)
SRC, DST, CLIP, OUT, NAME, MAT = sys.argv[1:7]; MODE = sys.argv[7] if len(sys.argv) > 7 else "минимализм"; DROP = []
lib = open(os.path.join(HERE, "..", "ae", "base.jsx"), encoding="utf-8-sig").read()
code = lib + """
(function(){
 var j = %s, i, it, c, f, l, dst = new File(j.dst), cur = app.project.file ? app.project.file.fsName : null;
 if (cur !== j.src) throw new Error("открыт другой проект: " + cur);
 if (dst.exists) throw new Error("копия уже есть: " + dst.fsName);
 app.project.save(dst);
 for (i = app.project.numItems; i >= 1; i--) { it = app.project.item(i); if (it instanceof CompItem && (it.name.indexOf("TM ") === 0 || ("," + j.drop.join(",") + ",").indexOf("," + it.id + ",") >= 0)) it.remove(); }
 f = M.importFile(j.clip);
 c = app.project.items.addComp(j.name, f.width, f.height, 1, f.duration, 30000 / 1001); c.frameDuration = f.frameDuration; c.duration = f.duration;
 c.motionBlur = false; c.shutterAngle = 180; c.shutterPhase = 0;
 l = c.layers.add(f); l.name = j.name; c.openInViewer(); c.resolutionFactor = [3, 3];
 app.project.save();
 return { comp: c.id, w: c.width, h: c.height, dur: c.duration, frames: Math.round(c.duration / c.frameDuration), items: app.project.numItems };
})();""" % json.dumps(dict(src=SRC, dst=DST, clip=CLIP, name=NAME, drop=DROP), ensure_ascii=False)
r = ae.run_code(esc(code), timeout=300)
if not r.get("ok"): sys.exit("Ошибка AE: %s (строка %s)" % (r.get("error"), r.get("line")))
os.makedirs(os.path.join(OUT, "scenes"), exist_ok=True); os.makedirs(MAT, exist_ok=True)
json.dump(dict(project=DST, name=os.path.normpath(sys.argv[5]), comp=r["result"]["comp"], mode=MODE, materials=MAT if MAT.endswith("/") else MAT + "/"), open(os.path.join(OUT, "reel.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(json.dumps(r["result"], ensure_ascii=False))
