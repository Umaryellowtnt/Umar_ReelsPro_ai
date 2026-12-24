#!/usr/bin/env python3
"""probe.py — понять, как плагин работает на ЭТОМ компьютере: нажать кнопку на пустом слое и посмотреть, что она сделала.

  python3 tools/probe.py                               проверить все анимации из мой-набор.json
  python3 tools/probe.py --native                      то же, но без плагинов: родные анимации After Effects
  python3 tools/probe.py --список "путь/host.jsx"      функции и имена кнопок в скрипте плагина (только чтение)
  python3 tools/probe.py --вызов "applyAnimation('word_up',{dur},'{mode}')" [--хост "путь/host.jsx"]   проверить один вызов
  python3 tools/probe.py --кадры                       к отчёту добавить кадры 0–1.2 с в папку check/

Пишет, что добавилось слою (аниматоры, эффекты, маркеры, ключи) и меняется ли картинка. Проба идёт во временной композиции «TM проба»,
потом она удаляется. По умолчанию нужен пустой проект; в рабочем — только с флагом --в-этом-проекте и согласия человека.
"""
import json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
import ae, build
a = sys.argv[1:]; val = lambda k: a[a.index(k) + 1] if k in a else None

def listing(p):
    t = open(os.path.expanduser(p), encoding="utf-8", errors="replace").read()
    print("Функции:", ", ".join(re.findall(r"^\s*function\s+(\w+\s*\([^)]*\))", t, re.M)) or "не видно")
    print("\nПохоже на имена кнопок:", ", ".join(sorted(set(re.findall(r'["\'](\w{3,40})["\']\s*:\s*\{', t)))) or "не видно")
    print("\nФункция, которая принимает имя кнопки и длительность, и есть вызов для мой-набор.json → «анимации».")

JS = r"""(function(){
var c = app.project.items.addComp("TM проба", 1080, 1920, 1, 3, 30), R = [], n, l, i, b, z, e, old = app.project.activeItem; c.openInViewer();
if (typeof _frontComp === "function") _frontComp = function () { return c; };
function snap(l) {
    var o = { "аниматоры": [], "эффекты": [], "маркеры": [], "ключи": 0, "выражения": 0 }, p, i;
    function walk(g) { for (var i = 1; i <= g.numProperties; i++) { var q = g.property(i); try { if (q.propertyType === PropertyType.PROPERTY) { if (q.matchName !== "ADBE Marker") o["ключи"] += q.numKeys; if (q.canSetExpression && q.expression) o["выражения"]++; } else walk(q); } catch (e) {} } }
    if (l instanceof TextLayer) { p = l.property("ADBE Text Properties").property("ADBE Text Animators"); for (i = 1; i <= p.numProperties; i++) o["аниматоры"].push(p.property(i).name); }
    p = l.property("ADBE Effect Parade"); for (i = 1; i <= p.numProperties; i++) o["эффекты"].push(p.property(i).name);
    p = l.property("ADBE Marker"); for (i = 1; i <= p.numKeys; i++) o["маркеры"].push(p.keyValue(i).comment + " @" + Math.round(p.keyTime(i) * 100) / 100);
    walk(l); return o;
}
try {
    for (n = 0; n < JOB.length; n++) {
        l = c.layers.addText("Проба слова"); l.name = "TM проба " + JOB[n]; b = l.property("ADBE Text Properties").property("ADBE Text Document"); z = b.value; z.fontSize = 120; z.justification = ParagraphJustification.CENTER_JUSTIFY; b.setValue(z);
        l.property("ADBE Transform Group").property("ADBE Position").setValue([540, 200 + n * 150]); b = c.numLayers; e = null;
        try { z = A.play((function () { for (var i = 1; i <= c.numLayers; i++) c.layer(i).selected = false; l.selected = true; return l; })(), JOB[n], 1.2, "in", 1); } catch (x) { e = String(x.message || x); z = "ошибка"; }
        R.push([JOB[n], z, e, snap(l), c.numLayers - b]);
    }
    for (i = 0; i < SHOT.length; i++) c.saveFrameToPng(SHOT[i][0], new File(SHOT[i][1]));
} finally { if (!SHOT.length) c.remove(); if (old instanceof CompItem) old.openInViewer(); }
return R; })();"""

def main():
    if val("--список"): return listing(val("--список"))
    my = {} if "--native" in a else build.myset(); hosts = [val("--хост")] if val("--хост") else my.get("подключить", []); cfg = my.get("анимации", {})
    if val("--вызов"): cfg = {"проба": val("--вызов")}; job = ["проба"]
    else: job = "word_up character_left one_by_one scale_bounce fade_on character_up".split()
    if ae.need(ae.run_code("app.project.numItems")) and "--в-этом-проекте" not in a:
        sys.exit("Открыт рабочий проект. Попроси человека открыть пустой (File > New Project) или согласиться на --в-этом-проекте")
    shot = []
    if "--кадры" in a:
        d = os.path.join(ROOT, "check"); os.makedirs(d, exist_ok=True)
        shot = [[t, os.path.join(d, "проба_%03d.png" % round(t * 100))] for t in (0.0, 0.2, 0.4, 0.6, 0.9, 1.3)]
        for _, p in shot:
            if os.path.exists(p): os.remove(p)
    code = "".join("$.evalFile(new File(%s));\n" % json.dumps(os.path.expanduser(h)) for h in hosts) + open(os.path.join(ROOT, "ae", "adapter.jsx"), encoding="utf-8").read()
    r = build.run(code + "\nA.CFG = %s; var JOB = %s, SHOT = %s;\n" % (json.dumps(cfg), json.dumps(job, ensure_ascii=False), json.dumps(shot, ensure_ascii=False)) + JS, timeout=240)
    if shot:
        for _, p in shot:
            last = -1
            for _ in range(300):
                z = os.path.getsize(p) if os.path.exists(p) else 0
                if z and z == last: break
                last = z; time.sleep(0.1)
        build.run('for (var i = app.project.numItems; i >= 1; i--) if (app.project.item(i) instanceof CompItem && app.project.item(i).name === "TM проба") app.project.item(i).remove(); 1;')
        print("кадры:", os.path.dirname(shot[0][1]))
    for n, how, err, s, extra in r:
        nothing = not (s["аниматоры"] or s["эффекты"] or s["ключи"] or s["выражения"])
        print("%-16s %-7s %s" % (n, how, err or ("НИЧЕГО НЕ ИЗМЕНИЛОСЬ" if nothing else json.dumps({k: v for k, v in s.items() if v}, ensure_ascii=False))) + (" · новых слоёв %d" % extra if extra else ""))

main()
