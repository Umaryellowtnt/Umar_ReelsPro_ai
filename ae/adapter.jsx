// adapter.jsx — переходник между сценами и тем, что стоит на ЭТОМ компьютере (A.*).
// Сцена просит роль: "word_up", "character_left", "scale_bounce"... Адаптер смотрит в A.CFG (мой-набор.json → "анимации"):
//   есть вызов плагина — нажимает его кнопку; нет — делает то же родным аниматором After Effects.
// Вызов — строка JSX, {dur} и {mode} подставляются: "applyAnimation('word_up',{dur},'{mode}')". Слой к этому моменту выделен.
var A = { CFG: {}, LOG: {} };
A.NAMES = ["word_up", "word_down", "word_left", "word_right", "character_up", "character_down", "character_left", "character_right", "one_by_one", "fade_on", "scale_bounce"];
A.play = function (l, name, dur, mode, k) {
    var s = A.CFG[name], r;
    if (!s) { A.native(l, name, dur, mode, k || 1); A.LOG[name] = "native"; return "native"; }
    r = eval(s.split("{dur}").join(String(dur)).split("{mode}").join(mode));
    if (/^(ERR|Error|false)/i.test(String(r))) throw new Error("плагин ответил «" + r + "» на " + name + " (" + l.name + ")");
    A.LOG[name] = "plugin"; return "plugin";
};
A.ease = function (p, i1, o1) { var a = new KeyframeEase(0, i1), b = new KeyframeEase(0, o1), n = p.propertyValueType === PropertyValueType.ThreeD ? 3 : 1, x = [], y = [], i, j; for (i = 0; i < n; i++) { x.push(a); y.push(b); } for (j = 1; j <= p.numKeys; j++) p.setTemporalEaseAtKey(j, x, y); };
// Родная замена: ход 100 px, размытие 20, прозрачность 0 → 100, буквы или слова приходят по очереди и мягко тормозят
A.native = function (l, name, dur, mode, k) {
    var out = mode === "out", t0 = out ? l.outPoint - dur : l.inPoint, t1 = t0 + dur, m, p, g, s, v, adv, i, d, dir, old;
    if (name === "scale_bounce" || !(l instanceof TextLayer)) {
        p = l.property("ADBE Transform Group").property("ADBE Scale"); v = p.value; dur = Math.min(dur, 0.6);
        function z(f) { return v.length > 2 ? [v[0] * f, v[1] * f, v[2]] : [v[0] * f, v[1] * f]; }
        if (out) { p.setValueAtTime(l.outPoint - 0.3, v); p.setValueAtTime(l.outPoint, z(0)); }
        else { p.setValueAtTime(t0, z(0)); p.setValueAtTime(t0 + dur * 0.5, z(1.08)); p.setValueAtTime(t0 + dur, v); }
        A.ease(p, 75, 20); return;
    }
    dir = { up: [0, 100], down: [0, -100], left: [100, 0], right: [-100, 0] }[name.replace(/_bounce$/, "").replace(/^.*_/, "")] || [0, 0];
    old = "TM " + (out ? "out" : "in"); m = l.property("ADBE Text Properties").property("ADBE Text Animators");
    for (i = m.numProperties; i >= 1; i--) if (m.property(i).name === old) m.property(i).remove();
    i = m.addProperty("ADBE Text Animator").propertyIndex; m.property(i).name = old;
    function P(q, val) { m.property(i).property("ADBE Text Animator Properties").addProperty(q).setValue(val); }
    if (dir[0] || dir[1]) P("ADBE Text Position 3D", [dir[0] * k, dir[1] * k, 0]);
    P("ADBE Text Opacity", 0);
    if (name !== "one_by_one") P("ADBE Text Blur", [20 * k, 20 * k]);
    m.property(i).property("ADBE Text Selectors").addProperty("ADBE Text Selector");
    g = m.property(i).property("ADBE Text Selectors").property(1); adv = g.property("ADBE Text Range Advanced");
    adv.property("ADBE Text Range Type2").setValue(/^word/.test(name) ? 3 : 2);   // 3 — слова, 2 — буквы без пробелов
    if (name === "one_by_one") {
        s = g.property("ADBE Text Percent Start"); s.setValueAtTime(t0, out ? 100 : 0); s.setValueAtTime(t1, out ? 0 : 100); return;
    }
    adv.property("ADBE Text Range Shape").setValue(out ? 3 : 2);                      // наклон: соседние буквы идут внахлёст
    s = g.property("ADBE Text Percent Offset");
    s.setValueAtTime(t0, -100); s.setValueAtTime(t1, 100);
    A.ease(s, out ? 20 : 80, out ? 60 : 10);
};
