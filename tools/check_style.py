#!/usr/bin/env python3
"""check_style.py — проверка ролика по СТАНДАРТ.md. Только читает проект, ничего не меняет.

  python3 tools/check_style.py reels/01

ОШИБКА = нарушено правило, ВЗГЛЯНУТЬ = посмотри сам.
Лицо, края, читаемость и звук на слух скрипт не видит: это раздел 12 стандарта.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build
JS = r"""(function(){
var E = [], W = [], seen = {}, cover = [], snd = [], nT = 0, FONT = new RegExp("^(" + CFG.fonts + ")"), DYN = CFG.mode === "динамика";
function walk(C, off) {
  if (seen[C.id]) return; seen[C.id] = 1;
  for (var i = 1; i <= C.numLayers; i++) {
    var l = C.layer(i), fx = null, k, n, own = l.name.indexOf("TM ") === 0, at = (l.inPoint + off).toFixed(2) + " «" + l.name + "»", a, m, d, p, len, ctc = 0, bounce = false;
    if (!l.enabled && !l.hasAudio) continue;
    try { fx = l.property("ADBE Effect Parade"); } catch (e) {}
    if (l.enabled && /подпись|TM sign/.test(l.name)) E.push(at + ": подпись без просьбы");
    if (l.enabled && /принт|ткань/.test(l.name)) E.push(at + ": надпись на футболке закрыта");
    if (fx && l.enabled) for (k = 1; k <= fx.numProperties; k++) {
      n = fx.property(k).matchName; if (/Bounce/.test(fx.property(k).name)) bounce = true;
      if (n === "ADBE Change To Color") { ctc++; if (fx.property(k).property(3).value !== 1) E.push(at + ": Change to Color меняет не только Hue"); }
      if (n === "ADBE CHANNEL MIXER" || n === "ADBE Minimax") E.push(at + ": " + fx.property(k).name + ", а футболка делается одним Change to Color");
      if (/Glo2|Glow/.test(n)) W.push(at + ": свечение");
      if (n === "ADBE Drop Shadow" && l instanceof TextLayer && fx.property(k).property(2).value > 52) E.push(at + ": плотная тень, " + Math.round(fx.property(k).property(2).value / 2.55) + " %, надо 15");
    }
    if (ctc > 1) E.push(at + ": Change to Color стоит " + ctc + " раза");
    if (l instanceof TextLayer && l.enabled) {
      d = l.property("ADBE Text Properties").property("ADBE Text Document").value;
      if (String(d.text).replace(/\s/g, "").length) {
        nT++; len = null;
        if (!FONT.test(d.font)) W.push(at + ": шрифт " + d.font);
        if (/комментари/i.test(d.text)) W.push(at + ": «в комментариях»");
        a = l.property("ADBE Text Properties").property("ADBE Text Animators"); m = l.property("ADBE Marker");
        for (k = 1; k <= m.numKeys; k++) if (/^In/.test(m.keyValue(k).comment)) len = m.keyTime(k) - l.inPoint;
        if (own && len !== null && (len < (DYN ? 0.4 : 0.6) || len > 2.5)) W.push(at + ": анимация " + len.toFixed(2) + " с, норма " + (DYN ? "0.6–1.2" : "1–1.4"));
        if (off !== null && own && C.name.indexOf("панель") < 0) {
          if (!/ суб |повтор/.test(l.name) && !a.numProperties && !bounce && !(l.parent && /плашка/.test(l.parent.name))) W.push(at + ": крупный текст без анимации");
          p = l.property("ADBE Transform Group");
          if (!bounce && (p.property("ADBE Position").numKeys > 1 || p.property("ADBE Scale").numKeys > 1)) E.push(at + ": ручные ключи движения на тексте");
        }
      }
    }
    if (l.enabled && (/TM (card|brl) /.test(l.name) || /^White Solid/.test(l.name)) && !/вспышка/.test(l.name)) cover.push([l.inPoint + off, l.outPoint + off]);
    if (l.hasAudio && l.audioEnabled && !l.hasVideo && l.source && l.source.file) {
      p = l.property("ADBE Audio Group").property("ADBE Audio Levels"); p = p.numKeys ? p.keyValue(1)[0] : p.value[0];
      snd.push(l.inPoint + off);
      if (decodeURI(l.source.file.fsName).indexOf(CFG.sfx) < 0 && CFG.sfx && l.outPoint - l.inPoint < 8) W.push(at + ": звук не из папки человека «" + CFG.sfx + "»");
      if (p > -4.01 + 0.02) W.push(at + ": звук громкий, " + p.toFixed(1) + " дБ");
    }
    if (l.source instanceof CompItem) walk(l.source, off + l.startTime);
  }
}
walk(c, 0);
cover.sort(function (a, b) { return a[0] - b[0]; }); snd.sort(function (a, b) { return a - b; });
var s = 0, e = 0, i, x, y;
for (i = 0; i < cover.length; i++) { x = Math.max(cover[i][0], e); y = Math.min(c.duration, cover[i][1]); if (y > x) { s += y - x; e = y; } }
var face = Math.round(100 - 100 * s / c.duration);
if (face < 70) W.push("лица мало: " + face + " %, норма " + (DYN ? "85" : "80"));
if (snd.length && snd[0] > 0.35) W.push("нет звука в первые 0.3 с");
return { errors: E, look: W, texts: nT, face: face, sounds: snd.length };
})();"""
if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    cfg = json.load(open(os.path.join(os.path.abspath(sys.argv[1]), "reel.json"), encoding="utf-8"))
    my = build.myset()
    base = {"SFProDisplay", "GoodVibesPro", "Templegarten", "HelveticaNeue"} | set(f.split("-")[0] for f in my.get("шрифты", {}).values())
    C = dict(mode=cfg.get("mode", "минимализм"), sfx=os.path.basename(os.path.normpath(my.get("звуки") or "")).strip("."), fonts="|".join(sorted(base)))
    r = build.run(build.head(cfg) + "var CFG = %s;\n" % json.dumps(C, ensure_ascii=False) + JS, timeout=120)
    print("%s · %s\nтекстов %d · лицо ≈ %d %% · звуков %d" % (cfg.get("name", ""), C["mode"], r["texts"], r["face"], r["sounds"]))
    for t in r["errors"]: print("ОШИБКА   ", t)
    for t in r["look"]: print("ВЗГЛЯНУТЬ", t)
    print("ошибок %d, взглянуть %d" % (len(r["errors"]), len(r["look"])))
    sys.exit(1 if r["errors"] else 0)
