#!/usr/bin/env python3
"""build.py — сборка рилса по сценам в открытом AE.

  python3 tools/build.py reels/01 01 02      пересобрать сцены 01 и 02 (чистит только свои слои этих сцен)
  python3 tools/build.py reels/01 all        пересобрать всё
  python3 tools/build.py reels/01 --frames 0.3 0.8 1.7   кадры для проверки → папка из REELS_FRAMES
  python3 tools/build.py reels/01 --save     сохранить проект
  python3 tools/build.py reels/01 --reopen   сохранить и открыть заново (перед рендером и когда сборка стала медленной)

В папке рилса лежат reel.json (проект, композиция) и scenes/NN_*.jsx.
В сцене доступны M, T, c (композиция) и TRK.имя — сглаженный трекинг из track/имя.json.
common.jsx (если есть) выполняется перед сценами: материалы из reel.json → materials доступны как MAT.
"""
import glob, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import ae
SET = os.path.join(ROOT, "мой-набор.json")   # что стоит на этом компьютере: пишет doctor.py, анимации дополняет ИИ после probe.py

def myset():
    if not os.path.exists(SET): sys.exit("Нет мой-набор.json. Сначала: python3 tools/doctor.py")
    return json.load(open(SET, encoding="utf-8"))

def esc(s):  # кириллица в JSX — только \uXXXX
    return "".join(c if ord(c) < 128 else "".join("\\u%04x" % u for u in
        ([ord(c)] if ord(c) < 65536 else [0xD800 + ((ord(c) - 65536) >> 10), 0xDC00 + ((ord(c) - 65536) & 1023)])) for c in s)

def smooth(rows, n=7):
    out = []
    for i, r in enumerate(rows):
        a, b = max(0, i - n // 2), min(len(rows), i + n // 2 + 1)
        w = [n // 2 + 1 - abs(j - i) for j in range(a, b)]; s = float(sum(w))
        out.append([r[0]] + [round(sum(w[j - a] * rows[j][k] for j in range(a, b)) / s, 2) for k in (1, 2)])
    return out

def tracks(d):
    o = {}
    for f in sorted(glob.glob(os.path.join(d, "track", "*.json"))):
        j = json.load(open(f)); o[os.path.basename(f)[:-5]] = smooth(j["rows"] if isinstance(j, dict) else j)
    return o

def head(cfg):
    guard = """(function(){ var f = app.project.file ? app.project.file.fsName : ""; if (f !== %s) throw new Error("открыт другой проект: " + f); })();
var c = null; (function(){ for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem && it.id === %d) c = it; } if (!c) throw new Error("нет композиции"); })();
""" % (json.dumps(cfg["project"], ensure_ascii=False), cfg["comp"])
    return guard

def run(code, timeout=600):
    r = ae.run_code(esc(code), timeout=timeout)
    if not r.get("ok"):
        sys.exit("Ошибка AE: %s (строка %s)" % (r.get("error"), r.get("line")))
    return r["result"]

def main(a):
    if len(a) < 2: sys.exit(__doc__)
    d = os.path.abspath(a[0]); cfg = json.load(open(os.path.join(d, "reel.json"), encoding="utf-8")); a = a[1:]
    if a[0] == "--save":
        print(run(head(cfg) + "app.project.save(); app.project.file.fsName;")); return
    if a[0] == "--reopen":  # перед рендером: после долгой сборки AE рисует кадры по старой истории, свежий проект рендерится верно и быстро
        print(run(head(cfg) + "var F = app.project.file; app.beginSuppressDialogs(); try { app.project.save(); app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES); app.open(F); } finally { app.endSuppressDialogs(false); }"
                  + "c = app.project.itemByID(%d); c.openInViewer(); c.numLayers;" % cfg["comp"]), "слоёв, проект сохранён и открыт заново")
        return
    if a[0] == "--frames":
        out = os.environ.get("REELS_FRAMES") or os.path.join(ae.TMP, "reels-frames"); os.makedirs(out, exist_ok=True)
        ps = [(float(t), os.path.join(out, "o_%06d.png" % round(float(t) * 1000))) for t in a[1:]]
        for _, p in ps:
            if os.path.exists(p): os.remove(p)
        rf = int(os.environ.get("REELS_RES", "3"))
        run(head(cfg) + "c.resolutionFactor = [%d,%d];" % (rf, rf) + "".join("c.saveFrameToPng(%f, new File(%s));" % (t, json.dumps(p, ensure_ascii=False)) for t, p in ps) + "1;")
        for _, p in ps:
            last = -1
            for _ in range(600):
                z = os.path.getsize(p) if os.path.exists(p) else 0
                if z and z == last: break
                last = z; time.sleep(0.1)
        run(head(cfg) + "c.resolutionFactor = [3,3]; 1;")  # вернуть обычное превью
        print("\n".join(p for _, p in ps)); return
    if cfg.get("locked"): sys.exit("Ролик не пересобираем: " + cfg["locked"])
    sc = {os.path.basename(f)[:2]: f for f in sorted(glob.glob(os.path.join(d, "scenes", "*.jsx")))}
    want = sorted(sc) if a == ["all"] else a
    my = myset()
    code = head(cfg) + "".join("$.evalFile(new File(%s));\n" % json.dumps(os.path.expanduser(h)) for h in my.get("подключить", []))   # скрипты плагинов
    code += "var HOMEDIR = %s, MAT = %s;\n" % (json.dumps(os.path.expanduser("~")), json.dumps(cfg.get("materials", ""), ensure_ascii=False))
    for f in ("base.jsx", "adapter.jsx", "reels.jsx", "props.jsx", "ui.jsx"):
        code += open(os.path.join(ROOT, "ae", f), encoding="utf-8-sig").read() + "\n"
    code += "A.CFG = %s;\n" % json.dumps(my.get("анимации", {}), ensure_ascii=False)
    code += "(function(){ var F = %s, k; for (k in F) T.F[k] = F[k]; })();\n" % json.dumps(my.get("шрифты", {}))   # замены шрифтов: {"tg": "ДругойШрифт-Bold"}
    common = os.path.join(d, "common.jsx")  # общее для всех сцен ролика: материалы, акцент, место субтитров
    common = open(common, encoding="utf-8").read() if os.path.exists(common) else ""
    code += """var TRK = %s, LOG = [], ERR = null;
T.init(c); T.SET = %s;
if (typeof _frontComp === "function") _frontComp = function () { return T.comp; };  // плагин работает с нашей композицией, даже если она не на экране
var HIDE = app.project.items.addComp('TM build', 16, 16, 1, 1, 25); HIDE.openInViewer();  // прячем просмотр: без перерисовки 4K-кадра сборка в разы быстрее
app.beginUndoGroup('reels');
try {
var SCN = %s, si; for (si = 0; si < SCN.length; si++) T.clear(SCN[si]);
T.sort();
%s
""" % (json.dumps(tracks(d)), json.dumps(cfg.get("set", ""), ensure_ascii=False), json.dumps(want), common)
    if os.environ.get("REELS_PROF"):  # сколько времени уходит на каждую функцию
        code += """var PF = {}; (function(){ function wrap(o, k, n){ var f = o[k]; o[k] = function(){ var t = new Date().getTime(); try { return f.apply(o, arguments); } finally { var d = new Date().getTime() - t; if (!PF[n]) PF[n] = [0, 0]; PF[n][0] += d; PF[n][1]++; } }; }
var a = ["_done","text","plug","shadow","cam","keys","nul","flt","follow","card","clip","bright","bars","shade","put","stick"], i; for (i = 0; i < a.length; i++) wrap(T, a[i], "T." + a[i]); var b = ["fx","fxp","tr"]; for (i = 0; i < b.length; i++) wrap(M, b[i], "M." + b[i]); })();
"""
    for n in want:
        code += "T.scene = '%s'; $.hiresTimer;\n(function(){\n%s\n})();\nLOG.push('%s ' + Math.round($.hiresTimer / 1e5) / 10 + ' c');\n" % (n, open(sc[n], encoding="utf-8").read(), n)
    code += """c.openInViewer(); T.pressNas();
} catch (e) { ERR = e; }
app.endUndoGroup(); c.openInViewer(); HIDE.remove();
if (ERR) throw new Error("сцена " + T.scene + ": " + String(ERR.message || ERR) + " @" + ERR.line);
LOG.push('слоёв ' + c.numLayers); LOG.push(A.LOG); if (M.LOG.length) LOG.push(M.LOG); if (typeof PF !== "undefined" && PF) LOG.push(PF); LOG;"""
    t = time.time(); print(json.dumps(run(code), ensure_ascii=False), "%.0f с" % (time.time() - t))

if __name__ == "__main__":
    main(sys.argv[1:])
