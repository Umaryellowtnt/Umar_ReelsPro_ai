// vary.jsx — чтобы ролики не были на одно лицо: движения текста, место в кадре, свет на буквах и два эффекта с ручного монтажа (nodes, code).
// Движение («почерк») сцены — поле move. Нет поля — слова двигаются, как на образце. Раздаёт движения tools/vary.py.
// big — чем появляются крупные слова, small — мелкие строки. slide — слово ещё и доезжает на место, shine — по буквам проходит свет
RM.MOVES = {
    rise: { big: ["word up"], small: ["word up"] },
    letters: { big: ["char up"], small: ["1by1"], slide: [75, 0] },
    rain: { big: ["char down"], small: ["word down"] },
    side: { big: ["word left"], small: ["word right"] },
    wave: { big: ["char left"], small: ["char up"] },
    squeeze: { big: ["char right"], small: ["1by1"], slide: [-60, 0] },
    pop: { big: ["scale bounce"], small: ["word up"] },
    hop: { big: ["position bounce"], small: ["word down"] },
    light: { big: ["char up"], small: ["word left"], shine: true },
    drift: { big: ["1by1"], small: ["word left"], slide: [0, 64] }
};
RM.MOVE = null; RM.MOVEN = [0, 0]; RM.FROM = 0;
// Кнопка из почерка сцены вместо кнопки с образца. Рукописное слово остаётся как есть: ему идёт только «буквы сбоку»
RM.moved = function (l, name, dur) {
    var M = RM.MOVES[RM.MOVE], keep = RM.MOVE, big = RM.size(l) >= 88, k = big ? 0 : 1, L = big ? M.big : M.small, b, d, room = l.outPoint - l.inPoint;
    if (RM.F.script && RM.doc(l).font === RM.F.script.ps) b = name; else b = L[RM.MOVEN[k]++ % L.length];
    d = Math.max(dur, Math.min(big ? 1.1 : 0.95, room * 0.55));                       // размеренно: слово встаёт около секунды, если хватает места
    RM.MOVE = null;
    try {
        if (/bounce/.test(b)) { RM.center(l); RM.press(l, b, 0.42); }
        else { RM.press(l, b, d); if (big) { if (M.slide) RM.slide(l, M.slide[0], M.slide[1], d); if (M.shine) RM.shine(l, d); } }
    } finally { RM.MOVE = keep; }
    return l;
};
// Слово доезжает на место: трогается вместе с буквами и долго тормозит. Выражением, а не ключами: место слова остаётся обычным числом
RM.slide = function (l, dx, dy, dur) {
    var k = l.parent ? 1 : RM.K;
    RM.P(l, "pos").expression = "k = Math.pow(1 - clamp((time - inPoint) / " + dur.toFixed(3) + ", 0, 1), 3); d = [" + (dx * k).toFixed(1) + " * k, " + (dy * k).toFixed(1) + " * k]; value + (value.length > 2 ? [d[0], d[1], 0] : d);"; return l;
};
// Свет по буквам: светлая копия слова вспыхивает, пока оно собирается, и гаснет
RM.shine = function (l, dur) {
    var q = l.duplicate(), D = q.property("ADBE Text Properties").property("ADBE Text Document"), d = D.value, E = q.property("ADBE Effect Parade"), e, i;
    d.applyFill = true; d.fillColor = [1, 1, 1]; D.setValue(d); for (i = E.numProperties; i >= 1; i--) if (/^ADBE (Ramp|Drop Shadow)$/.test(E.property(i).matchName)) E.property(i).remove();
    e = E.addProperty("ADBE Glo2"); e.property("ADBE Glo2-0002").setValue(90); e.property("ADBE Glo2-0003").setValue(38 * RM.K); e.property("ADBE Glo2-0004").setValue(1.1);
    q.blendingMode = BlendingMode.ADD; q.name = l.name + " · свет"; q.comment = l.comment;
    RM.P(q, "op").expression = "u = clamp((time - inPoint) / " + (dur * 1.3).toFixed(3) + ", 0, 1); time < " + (RM.FROM - 0.0167).toFixed(4) + " ? 0 : 82 * Math.sin(Math.PI * u);"; return q;
};
// Сдвинуть всю сцену (dx, dy в макете 1080×1920) вместе с градиентами
RM.nudge = function (tag, dx, dy) {
    var c = RM.comp, i, j, l, p, v, e, q, N = ["ADBE Ramp-0001", "ADBE Ramp-0003"];
    for (i = 1; i <= c.numLayers; i++) {
        l = c.layer(i); if (l.comment !== "RM|" + tag) continue;
        if (l.nullLayer && !l.parent) { p = RM.P(l, "pos"); if (p.numKeys) for (j = 1; j <= p.numKeys; j++) { v = p.keyValue(j); v[0] += dx * RM.K; v[1] += dy * RM.K; p.setValueAtKey(j, v); } else { v = p.valueAtTime(l.inPoint, true); v[0] += dx * RM.K; v[1] += dy * RM.K; p.setValue(v); } }
        e = l instanceof TextLayer ? l.property("ADBE Effect Parade").property("ADBE Ramp") : null; if (e) for (j = 0; j < 2; j++) { q = e.property(N[j]); v = q.value; q.setValue([v[0] + dx * RM.K, v[1] + dy * RM.K]); }     // градиент живёт в пикселях композиции
    }
};
// Место сцены: side — left | right | center, level — low | high (над головой, если там есть место)
RM.layout = function (s) {
    if (!s.side && !s.level) return; var A = FX.area(RM.TAG), dx = 0, dy = 0, f = s.face, top; if (!A) return;
    if (s.side === "left") dx = 84 - A.x; else if (s.side === "right") dx = 984 - A.r;
    if ((s.side === "left" && dx > 0) || (s.side === "right" && dx < 0)) dx = 0;       // слова и так шире: не двигаем
    if (s.level === "low") dy = Math.max(0, Math.min(130, 1500 - A.b));
    if (s.level === "high" && f) { top = f[1] - 0.35 * f[3] - 24; if (top - (A.b - A.y) >= 210) dy = top - A.b; }
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) RM.nudge(RM.TAG, dx, dy);
};

// nodes — узлы: крупное слово, под ним мелкая строка, пунктирная ломаная ведёт к следующему слову, камера плавно едет вниз. Сзади размытая съёмка или своё видео (file)
FX.nodes = function (s) {
    var w = FX.need(s, 3, "слово, мелкая строка под ним, следующее слово…"), n = Math.min(4, Math.ceil(w.length / 2)), h = FX.hits(s, w.length), H = 372, g, i, l, m, p, t0, t1, prev = s.from, y0, y1, k, q, Y = [960, 800, 610, 420], C = FX.acc(s), at, e0 = [new KeyframeEase(0, 45)], e1 = [new KeyframeEase(0, 82)];
    if (s.file) { m = RM.media(s.file, { from: s.from, to: s.to, start: s.start || 0, focus: s.focus, name: "фон" }); q = m.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); q.property("ADBE Gaussian Blur 2-0001").setValue(9); q.property("ADBE Gaussian Blur 2-0003").setValue(1); } else FX.look({ look: "blur", from: s.from, to: s.to });
    l = RM.card("#000000", s.from, s.to, "затемнение"); RM.P(l, "op").setValue(s.dim === undefined ? (s.file ? 40 : 52) : s.dim);
    g = RM.group("вид", 540, n > 1 ? Y[0] : 960, s.from, s.to, { "float": false }); p = RM.P(g, "pos");
    for (i = 0; i < n; i++) {
        l = RM.text(w[2 * i], { font: "Semibold", size: 104, track: -35, color: "#FFFFFF", group: g, maxW: 860 }); RM.place(l, "center", 0, i * H); FX.on(l, "word up", h[2 * i], 1.15, s, 0.5);
        if (w[2 * i + 1]) { l = RM.text(w[2 * i + 1], { font: "Medium", size: 50, track: -20, color: "#FFFFFF", group: g, maxW: 820 }); RM.place(l, "center", 0, i * H + 64); FX.on(l, "word up", h[2 * i + 1], 1, s, 0.45); }
        if (!i) continue;
        t0 = Math.max(prev + 0.03, h[2 * i] - 0.8); t1 = Math.min(s.to, t0 + 1.35, i < n - 1 ? Math.max(t0 + 0.6, h[2 * i + 2] - 0.85) : s.to); prev = t1;      // камера трогается до слова и долго останавливается
        if (!p.numKeys) p.setValueAtTime(RM.snap(t0), RM.pt(540, Y[0])); else p.setValueAtTime(RM.snap(t0), RM.pt(540, Y[i - 1])); p.setValueAtTime(RM.snap(t1), RM.pt(540, Y[i]));
        k = i % 2 ? 1 : -1; y0 = (i - 1) * H + (w[2 * i - 1] ? 92 : 34); y1 = i * H - (s.mark && i === n - 1 ? 142 : 96); at = Math.max(s.from, t0 + 0.05);
        RM.curve({ pts: [[-20 * k, y0], [36 * k, y0 + (y1 - y0) * 0.27], [-42 * k, y0 + (y1 - y0) * 0.6], [12 * k, y1]], color: "#FFFFFF", w: 3.2, dash: [11, 9], group: g, from: at, to: s.to, draw: [at, Math.min(s.to, at + 1.05)], name: "пунктир " + i });
    }
    for (i = 1; i <= p.numKeys; i++) { p.setTemporalEaseAtKey(i, e1, e0); p.setSpatialTangentsAtKey(i, p.value.length > 2 ? [0, 0, 0] : [0, 0], p.value.length > 2 ? [0, 0, 0] : [0, 0]); }
    if (s.mark && n > 1) {                                                             // значок над последним словом: minus или plus, вырастает без отскока
        at = Math.max(s.from, h[2 * n - 2] - 0.3); m = RM.rect({ w: 62, h: 62, r: 17, color: C, x: 0, y: (n - 1) * H - 106, group: g, from: at, to: s.to, name: "значок" }); RM.addRect(m, 27, 7, 3, FX.ink(C), 0, 0); m.property("ADBE Root Vectors Group").property(2).moveTo(1);
        if (s.mark === "plus") { RM.addRect(m, 7, 27, 3, FX.ink(C), 0, 0); m.property("ADBE Root Vectors Group").property(3).moveTo(1); }
        FX.go(RM.P(m, "scale"), RM.snap(at), [0, 0], RM.snap(Math.min(s.to, at + 0.8)), [100, 100], 35, 85); RM.P(m, "rot").setValue(-7);
    }
    return g;
};

// code — кодовое слово в конце: «напиши», огромное слово, «в комментариях». Размеры с ручного монтажа: буквы плотно, слово доезжает справа
FX.code = function (s) {
    var w = FX.need(s, 2, "что сделать, кодовое слово и (можно) где"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1153, s.from - 1.2, s.to), a, b, c, B;
    b = RM.text(w[1], { font: "BoldItalic", size: 250, track: -69, color: "#FFFFFF", group: g, maxW: 860 }); RM.place(b, "center", 0, 56); B = FX.gbox(b);
    a = RM.text(w[0], { font: "Semibold", size: 66, track: -35, color: "#FFFFFF", align: "left", group: g, maxW: 700 }); FX.sit(a, b, "left", B.x + 0.06 * (B.r - B.x), 14);
    if (w[2]) { c = RM.text(w[2], { font: "Medium", size: 56, track: 87, color: "#FFFFFF", group: g, maxW: 800 }); RM.place(c, "center", 30, 56 + 62 * Math.max(1, RM.size(b) / 250) + (/[\u0440\u0443\u0446\u0449\u0444\u0434]/.test(w[1]) ? 34 : 0)); }
    if (s.accent !== "white") FX.live(b, s.accent || "orange"); FX.on(b, "char up", h[1], 1.15, s, 0.5); if (!RM.MOVE) RM.slide(b, 75, 0, 0.95);
    FX.on(a, "word up", h[0], 1.2, s, 0.55); if (c) FX.on(c, "char up", h[2], 1.05, s, 0.45); return g;
};
