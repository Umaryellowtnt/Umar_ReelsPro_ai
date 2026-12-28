// modern.jsx — приёмы современного монтажа (FX.*): титр внахлёст, список, плашка поверх слова, фраза строками, цепочка слов, формула,
// телефон, облачко, титр человека, сравнение, переписка, фото-плитка, цветные вспышки. Размеры сняты с готовых роликов, кадр 1080×1920.
// Добавки к любому титру: tail (под титром бежит остальная речь), emoji (значок у слова), look (притушить, размыть или обесцветить съёмку).
FX.ACC = { orange: "#FF6A13", coral: "#D9694A", green: "#2A8C5F", blue: "#0A84FF", red: "#E5383B", light: "#FAEBD7", wine: "#8E1230", peach: "#FFDCC4" };
FX.GRAD.coral = ["#F78E6B", "#A8482B"]; FX.GRAD.peach = ["#FFE7D6", "#E0A988"];
FX.LIVE = { orange: ["#FF8126", "#F05A00"], coral: ["#F78E6B", "#CC5D3C"], green: ["#4CC98F", "#1E8A5B"], blue: ["#5AA6FF", "#0A6BE8"], red: ["#FF6166", "#D4262C"], light: ["#FFFAF5", "#E6D9C4"], wine: ["#E0496E", "#9C1A3A"], peach: ["#FFE7D6", "#F2BFA4"] };   // яркий вариант акцента: слово поверх съёмки
FX.live = function (l, name) { var g = FX.LIVE[name] || (name ? [name, name] : null); if (g) RM.gradient(l, g[0], g[1], [0, 0.8], [1, 0.8]); return l; };
FX.acc = function (s, d) { var n = s.accent || d || "orange"; return FX.ACC[n] || n; };
FX.ink = function (c) { if (c === FX.ACC.coral) return "#FFFFFF"; var v = RM.hex(c); return 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2] > 0.5 ? "#1C1C1E" : "#FFFFFF"; };   // буквы на плашке: тёмные или белые
FX.pop = function (l, dur) { var r = RM.P(l, "rot"), v = r.value, i; RM.press(l, "scale bounce", dur || 0.36); r = RM.P(l, "rot"); for (i = r.numKeys; i >= 1; i--) r.removeKey(i); r.setValue(v); return l; };   // bounce ровно, без качания: плашки, облачка, значки
FX.lines = function (t) { return String(t).split(/[\r\n]/).length; };
FX.bgOf = function (s, d) { var c = s.bg === undefined ? d : s.bg; if (!c) return null; RM.card(c, s.from, s.to); s._ink = FX.ink(c); return c; };   // цветная карточка под сценой; bg: false — поверх съёмки

// Слово на плашке: плашка растёт кнопкой scale bounce, слово приклеено к ней. o: h, padX, r, base (базовая линия от центра плашки)
FX.chip = function (g, t, o) {
    var b = RM.box(t), p = RM.rect({ w: o.w || b.w + o.pad * 2, h: o.h, r: o.r, color: o.color, opacity: o.opacity, stroke: o.stroke, strokeW: 2, x: o.x, y: o.y, group: g, from: o.from, to: o.to, name: "плашка " + t.name.replace(/^.* · /, ""), shadow: o.shadow === false ? null : "small" });
    if (o.rot) RM.P(p, "rot").setValue(o.rot); t.setParentWithJump(p); RM.P(t, "pos").setValue([0, 0]); RM.P(t, "rot").setValue(0); RM.P(t, "scale").setValue([100, 100]); RM.place(t, "center", 0, o.base); t.moveBefore(p); RM.trim(t, p.inPoint, o.to); return FX.pop(p);
};

// ───────── добавки к титрам ─────────
FX.adjust = function (name, a, b) {                                                    // корректирующий слой над съёмкой, под словами
    var c = RM.comp, i, it, src = null, l; for (i = 1; i <= app.project.numItems; i++) { it = app.project.item(i); if (it.name === "UR · поверх съёмки" && it instanceof FootageItem && it.width === c.width && it.height === c.height) { src = it; break; } }
    l = src ? c.layers.add(src) : c.layers.addSolid([1, 1, 1], "UR · поверх съёмки", c.width, c.height, 1, c.duration); l.adjustmentLayer = true; RM.mark(l, name); return RM.trim(l, a, b);
};
// look — съёмка под титром: dim (темнее), blur (размыта), bw (чёрно-белая). Мягко за треть секунды
FX.look = function (s) {
    var l, e, p, f = 0.35, k = String(s.look), z = new KeyframeEase(0, 60), ease = function (q) { q.setTemporalEaseAtKey(1, [z], [z]); q.setTemporalEaseAtKey(2, [z], [z]); };
    if (k === "dim") { l = RM.card("#000000", s.from, s.to, "затемнение"); p = RM.P(l, "op"); p.setValueAtTime(s.from, 0); p.setValueAtTime(s.from + f, 46); ease(p); return l; }
    if (k !== "blur" && k !== "bw") RM.err("look бывает dim, blur или bw, а стоит «" + k + "»");
    l = FX.adjust(k === "blur" ? "размытие" : "чёрно-белое", s.from, s.to);
    if (k === "blur") { e = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); e.property("ADBE Gaussian Blur 2-0003").setValue(1); p = e.property("ADBE Gaussian Blur 2-0001"); p.setValueAtTime(s.from, 0); p.setValueAtTime(s.from + f, 34 * RM.K); ease(p); }
    else l.property("ADBE Effect Parade").addProperty("ADBE Tint");
    return l;
};
// Где стоят слова сцены (в макете 1080×1920): рамка, самое крупное слово и высота для бегущей строки
FX.area = function (tag) {
    var c = RM.comp, i, l, b, o = null, best = null, y, z, p, q, g, k, ty = 0; for (i = 1; i <= c.numLayers; i++) {
        l = c.layer(i); if (l.comment !== "RM|" + tag || !(l instanceof TextLayer) || !l.enabled || / · контур$/.test(l.name)) continue; p = RM.P(l, "pos").value; q = RM.P(l, "anchor").value;
        if (l.parent && l.parent.parent) { g = l.parent.parent; k = RM.P(g, "scale").valueAtTime(l.inPoint, true)[0] / 100; b = FX.deep(l, g, k); y = b.base; } else { b = RM.compBox(l, (l.inPoint + 2 * l.outPoint) / 3); k = l.parent ? RM.P(l.parent, "scale").valueAtTime(l.inPoint, true)[0] / 100 : RM.K; y = (l.parent ? RM.P(l.parent, "pos").valueAtTime(l.inPoint, true)[1] : 0) + (p[1] - q[1]) * (l.parent ? k : 1); }
        b = { x: (b.x - RM.OX) / RM.K, y: (b.y - RM.OY) / RM.K, w: b.w / RM.K, h: b.h / RM.K, l: l }; z = RM.size(l) * k / RM.K; y = (y - RM.OY) / RM.K; ty = Math.max(ty, y + Math.max(92, 0.24 * z + 54)); b.z = z;
        if (!best || z * b.w > best.z * best.w) best = b; o = o ? { x: Math.min(o.x, b.x), y: Math.min(o.y, b.y), r: Math.max(o.r, b.x + b.w), b: Math.max(o.b, b.y + b.h) } : { x: b.x, y: b.y, r: b.x + b.w, b: b.y + b.h };
    }
    if (o) { o.best = best; o.tail = ty; } return o;
};
FX.deep = function (l, g, k) {                                                        // слово лежит на плашке, плашка в группе: складываем оба сдвига
    var b = RM.box(l), p = RM.P(l, "pos").value, a = RM.P(l, "anchor").value, q = RM.P(l.parent, "pos").valueAtTime(l.outPoint - 0.05, true), o = RM.P(g, "pos").valueAtTime(l.inPoint, true), pa = RM.P(l.parent, "anchor").value;
    return { x: o[0] + (q[0] - pa[0] + p[0] + b.x - a[0]) * k, y: o[1] + (q[1] - pa[1] + p[1] + b.y - a[1]) * k, w: b.w * k, h: b.h * k, base: o[1] + (q[1] - pa[1] + p[1] - a[1]) * k };
};
// tail — титр стоит, а под ним в одном месте бежит остальная речь: мелко, ровно, без анимации. tailStyle: "[" — в скобках цвета акцента, "spaced" — вразрядку
FX.tail = function (s) {
    var A = FX.area(RM.TAG), T = s.tail, h = s.tailHits || [], i, l, st = String(s.tailStyle || ""), sp = st === "spaced", br = st === "[" || st === "brackets", y, t; if (!A || !(T instanceof Array) || !T.length) return;
    y = Math.min(1580, (s.tailY || A.tail) + (sp ? 14 : 0));
    for (i = 0; i < T.length; i++) {
        t = br ? "[" + T[i] + "]" : T[i]; l = RM.text(t, { font: "Medium", size: sp ? 40 : 48, track: sp ? 230 : -30, color: s._ink || "#FFFFFF", shadow: s._ink ? false : "soft", maxW: 880, x: s.tailX || 540, y: y, name: "строка " + T[i] });
        if (br) { RM.tint(l, 0, 1, FX.acc(s)); RM.tint(l, t.length - 1, t.length, FX.acc(s)); }
        FX.hard(l, Math.max(s.from, h[i]), i < T.length - 1 ? h[i + 1] : s.to);
    }
};
// emoji — цветной значок у правого верхнего угла самого крупного слова (картинку рисует tools/build.py)
FX.emoji = function (s) {
    var A = FX.area(RM.TAG), b, m, z = s.emojiSize || 118, h = typeof s.emojiHit === "number" ? s.emojiHit : (s.hits && s.hits.length ? s.hits[s.hits.length - 1] : s.from + 0.4); if (!A || !s.emojiFile) return; b = A.best;
    m = RM.media(s.emojiFile, { w: z, h: z, x: Math.min(980, b.x + b.w + z * 0.2), y: b.y - z * 0.12, from: Math.max(s.from, h), to: s.to, name: "значок" }); m.moveToBeginning(); FX.pop(m);
};
// росчерк от руки под словом, рисуется сам
FX.swoosh = function (g, b, color, at, s) {
    var w = b.r - b.x, y = b.bottom + 16, a = Math.max(s.from, at); return RM.curve({ pts: [[b.x - 6, y - 6], [b.x + w * 0.62, y + 10], [b.r + 16, y - 26]], tin: [[0, 0], [-w * 0.3, 2], [-w * 0.14, 20]], tout: [[w * 0.2, 14], [w * 0.2, -2], [0, 0]], color: color, w: 9, group: g, from: a, to: s.to, draw: [a, a + 0.5], name: "росчерк" });
};

// ───────── эффекты ─────────
// duo — титр внахлёст: спокойное слово и крупное курсивом чуть правее и ниже, строки заходят друг на друга. Третье слово — белая строка под ними
FX.duo = function (s) {
    var w = FX.need(s, 2, "спокойное слово, крупное слово и (можно) третье"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1130, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), a, b, c, A, B, L, k;
    a = RM.text(w[0], { font: "Medium", size: 96, track: -48, color: "#FFFFFF", align: "left", group: g, maxW: 620 }); b = RM.text(w[1], { font: "BoldItalic", size: 164, track: -58, color: "#FFFFFF", align: "left", group: g, maxW: 800 }); k = RM.size(b) / 164;
    RM.place(b, "left", 0, 0); RM.place(a, "left", 0, -104 * k + 8); A = FX.gbox(a); FX.shift([b], Math.min((A.r - A.x) * 0.36, 150), 0); if (FX.sit(a, b, "left", A.x, 0)) FX.shift([a], 0, -4); else RM.place(a, "left", A.x, -104 * k + 8); L = [a, b]; B = FX.gbox(b);
    if (w[2]) { c = RM.text(w[2], { font: "BoldItalic", size: 150, track: -58, color: "#FFFFFF", align: "left", group: g, maxW: 800 }); RM.place(c, "left", Math.max(0, B.x - 54), 122 * RM.size(c) / 150); L.push(c); }
    FX.middle(g, L, 0, 900); if (s.accent !== "white") FX.live(b, s.accent || "coral"); FX.on(b, "word up", h[1], 1.3, s); FX.on(a, "word up", h[0], 1.1, s, 0.6); if (c) { FX.on(c, "word up", h[2], 1.2, s); c.moveBefore(b); }
    a.moveBefore(b); return g;
};

// list — заголовок и пункты с цветными точками, каждый на своём слове. kind: dots | plates (пункты на цветных плашках) | glass (на стеклянных). plate: true — заголовок на плашке
FX.list = function (s) {
    var w = FX.need(s, 2, "заголовок (или пустая строка) и пункты"), h = FX.hits(s, w.length), n = w.length - 1, K = s.kind || "dots", C = FX.acc(s), bg = FX.bgOf(s, null), col = bg ? s._ink : "#FFFFFF", sh = bg ? false : "soft", step = K === "dots" ? (n > 4 ? 84 : 100) : (n > 3 ? 108 : 124), y0 = -((n - 1) * step) / 2 + (w[0] ? 62 : 0), g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : (w[0] ? 1161 - y0 : 1190)), s.from - 1.2, s.to), i, t, d, L = [], X, mw = 0, T;
    if (w[0]) {
        t = RM.text(w[0], { font: "Semibold", size: s.plate ? 72 : 124, track: -46, color: s.plate ? FX.ink(C) : col, group: g, shadow: s.plate ? false : sh, maxW: 800 });
        if (s.plate) FX.chip(g, t, { h: 104, pad: 26, r: 22, base: 25, color: C, x: 0, y: y0 - 143, from: Math.max(s.from, h[0] - 0.15), to: s.to }); else { RM.place(t, "center", 0, y0 - 136); FX.on(t, "word up", h[0], 1.2, s); }
    }
    if (K === "dots") {
        for (i = 1; i <= n; i++) { t = RM.text(w[i], { font: "Medium", size: 56, track: -36, color: col, align: "left", group: g, shadow: sh, maxW: 720 }); mw = Math.max(mw, RM.box(t).w); L.push(t); }
        X = Math.min(-(mw + 50) / 2, -236);
        for (i = 0; i < n; i++) { RM.place(L[i], "left", X + 50, y0 + i * step); d = RM.rect({ w: 26, h: 26, r: 13, color: C, x: X + 13, y: y0 + i * step - 19, group: g, from: Math.max(s.from, h[i + 1] - 0.2), to: s.to, name: "точка " + (i + 1) }); RM.press(d, "scale bounce", 0.33); FX.on(L[i], "word left", h[i + 1], 0.95, s, 0.42); }
        return g;
    }
    T = K === "glass" ? { c: "#FFFFFF", o: 17, t: "#FFFFFF" } : { c: C, o: 100, t: FX.ink(C) };
    for (i = 1; i <= n; i++) { t = RM.text(w[i], { font: "Medium", size: 60, track: -36, color: T.t, group: g, shadow: false, maxW: 760 }); FX.chip(g, t, { h: 88, pad: 24, r: 20, base: 21, color: T.c, opacity: T.o, rot: s.tilt ? [-3.5, 2.4, -2.2, 3, -2][(i - 1) % 5] : 0, x: 0, y: y0 + (i - 1) * step - 20, from: Math.max(s.from, h[i] - 0.12), to: s.to, shadow: K === "glass" ? false : "small" }); }
    return g;
};

// badge — крупное слово, поверх его низа маленькая наклонная плашка со вторым словом, ниже мелкая строка
FX.badge = function (s) {
    var w = FX.need(s, 2, "крупное слово, слово на плашке и (можно) мелкая строка"), h = FX.hits(s, w.length), C = FX.acc(s), g = RM.group("группа", s.x || 540, s.y || 1090, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), a, t, k, d, q, tiny;
    a = RM.text(w[0], { font: s.italic ? "BoldItalic" : "Semibold", size: 156, track: -52, color: "#FFFFFF", group: g, maxW: 840 }); RM.place(a, "center", 0, 0); k = Math.max(0.72, RM.size(a) / 156); FX.on(a, "word up", h[0], 1.2, s);
    t = RM.text(w[1], { font: "Medium", size: 64 * k, track: -34, color: FX.ink(C), group: g, shadow: false, maxW: 520 }); d = RM.box(t).w + 36 * k; q = RM.box(a).w; tiny = q < d * 1.7;                                                     // короткое слово: плашка садится на его правый нижний угол, буквы остаются видны
    FX.chip(g, t, { h: 88 * k, pad: 18 * k, r: 18 * k, base: 22 * k, color: C, rot: -6, x: s.dx === undefined ? (tiny ? q / 2 : 0) : s.dx, y: (tiny ? 38 : 17) * k, from: Math.max(s.from, h[1] - 0.12), to: s.to });
    if (w[2]) { d = RM.text(w[2], { font: "Regular", size: 56, track: -30, color: "#FFFFFF", group: g, maxW: 860 }); RM.place(d, "center", 0, 152 * k); FX.on(d, "word up", h[2], 1, s, 0.45); }
    return g;
};

// say — фраза в две-пять строк, строка собирается на своих словах. bold — номер жирной строки, mark — номер цветной, underline: true — росчерк под последней, bg — на цветной карточке
FX.say = function (s) {
    var w = FX.need(s, 2, "от двух до пяти строк"), h = FX.hits(s, w.length), n = w.length, z = { 2: 100, 3: 88, 4: 74, 5: 64 }[Math.min(5, n)], ld = z * 1.02, bg = FX.bgOf(s, null), col = s.color || s._ink || "#FFFFFF", g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1120), s.from - 1.2, s.to), i, l, b, bo = s.bold === undefined ? 0 : Number(s.bold);
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: bo === i + 1 ? "BoldItalic" : "Semibold", size: z, track: -44, color: col, group: g, shadow: bg ? false : "soft", maxW: 880 }); RM.place(l, "center", 0, z * 0.34 + (i - (n - 1) / 2) * ld); if (Number(s.mark) === i + 1) (bg && FX.ink(bg) === "#1C1C1E" ? FX.accent : FX.live)(l, s.accent || "coral"); b = FX.gbox(l); FX.on(l, "word up", h[i], 1, s, 0.45); }
    if (s.underline) FX.swoosh(g, b, FX.acc(s, "red"), h[n - 1] + 0.25, s); return g;
};

// chain — слова связаны линией и появляются одно за другим. kind: zigzag (слева направо и обратно, поверх съёмки) | down (столбиком под главным словом, на светлой карточке). dash: true — пунктирная дуга
FX.chain = function (s) {
    var w = FX.need(s, 3, "от трёх до шести слов"), h = FX.hits(s, w.length), n = Math.min(6, w.length), K = s.kind || "zigzag", g, i, l, L = [], B = [], a, b, C, at, x0, y0, x1, y1, q, bg, col, top, step;
    if (K === "down") {
        bg = FX.bgOf(s, "#F5F5F5"); col = bg ? s._ink : "#FFFFFF"; g = RM.group("группа", s.x || 540, s.y || 960, s.from - 1.2, s.to); step = 158; top = -((n - 1) * step + 40) / 2;
        for (i = 0; i < n; i++) { l = RM.text(w[i], { font: i ? "Medium" : "Bold", size: i ? 78 : 148, track: -44, color: col, group: g, shadow: bg ? false : "soft", maxW: 860 }); RM.place(l, "center", 0, top + (i ? 40 + i * step : 40)); L.push(l); B.push(FX.gbox(l)); }
        for (i = 1; i < n; i++) { y0 = B[i - 1].bottom + 14; y1 = B[i].top - 14; at = Math.max(s.from, h[i] - 0.4); if (y1 - y0 > 10) RM.curve({ pts: [[0, y0], [0, y1]], color: FX.acc(s, "blue"), w: 4, opacity: 70, group: g, from: at, to: s.to, draw: [at, at + 0.3], name: "линия " + i }); }
        for (i = 0; i < n; i++) FX.on(L[i], "word up", h[i], 1, s, 0.45); return g;
    }
    g = RM.group("группа", s.x || 540, s.y || 1180, s.from - 1.2, s.to); step = n > 5 ? 112 : 130; C = s.color || "#FFFFFF";
    for (i = 0; i < n; i++) { q = FX.lines(w[i]) > 1 ? 29 : 0; l = RM.text(w[i], { font: "Medium", size: 58, track: -36, color: C, align: "left", group: g, maxW: 400, lead: 56 }); L.push(l); RM.place(l, "left", i % 2 ? 78 : -330, (i - (n - 1) / 2) * step + 20 - q); a = FX.gbox(l); if (!(i % 2) && a.r > -20) FX.shift([l], -20 - a.r, 0); B.push(FX.gbox(l)); }
    for (i = 1; i < n; i++) {
        a = B[i - 1]; b = B[i]; at = Math.max(s.from, h[i] - 0.45); q = i % 2; x0 = q ? a.r + 12 : a.x - 8; y0 = q ? a.bottom - 4 : a.bottom + 4; x1 = q ? b.x - 14 : b.r - 6; y1 = q ? (b.top + b.bottom) / 2 : b.top - 14; if (!q && x1 > x0 - 40) x1 = x0 - 40;
        RM.curve({ pts: [[x0, y0], [x1, y1]], tout: s.dash ? [[(x1 - x0) * 0.6, 0], [0, 0]] : null, tin: s.dash ? [[0, 0], [q ? -(x1 - x0) * 0.4 : 0, q ? 0 : -(y1 - y0) * 0.9]] : null, color: C, w: 4, dash: s.dash ? [16, 13] : null, opacity: 92, group: g, from: at, to: s.to, draw: [at, at + 0.35], name: "линия " + i });
    }
    for (i = 0; i < n; i++) FX.on(L[i], "word left", h[i], 0.95, s, 0.42); return g;
};

// formula — «подпись / [40] × [20 000] / = 800 000 ₽»: числа на плашках, знак между ними, итог крупно. bg: false — поверх съёмки
FX.formula = function (s) {
    var w = FX.need(s, 5, "подпись (или пустая строка), число, знак, число, итог"), h = FX.hits(s, 5), C = FX.acc(s), bg = FX.bgOf(s, "#FCFCFC"), col = bg ? s._ink : "#FFFFFF", sh = bg ? false : "soft", g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1160), s.from - 1.2, s.to), a, r, W = [], x, gap = 58, i, P;
    if (w[0]) { a = RM.text(w[0], { font: "Regular", size: 68, track: -34, color: col, group: g, shadow: sh, maxW: 820 }); RM.place(a, "center", 0, -128); FX.on(a, "word up", h[0], 0.95, s, 0.45); }
    P = [RM.text(w[1], { font: "Semibold", size: 78, track: -34, color: FX.ink(C), group: g, shadow: false, maxW: 340 }), RM.text(w[2], { font: "Regular", size: 74, track: 0, color: col, group: g, shadow: sh }), RM.text(w[3], { font: "Semibold", size: 78, track: -34, color: FX.ink(C), group: g, shadow: false, maxW: 380 })];
    for (i = 0; i < 3; i++) W.push(RM.box(P[i]).w + (i === 1 ? 0 : 52)); x = -(W[0] + W[1] + W[2] + 2 * gap) / 2;
    for (i = 0; i < 3; i++) {
        if (i === 1) { RM.place(P[1], "left", x, 26); FX.on(P[1], "word up", h[2], 0.6, s, 0.3); }
        else FX.chip(g, P[i], { h: 108, pad: 26, r: 26, base: 28, color: C, x: x + W[i] / 2, y: 0, from: Math.max(s.from, h[i + 1] - 0.12), to: s.to, shadow: bg ? false : "small" });
        x += W[i] + gap;
    }
    r = RM.text(w[4], { font: "Semibold", size: 92, track: -40, color: col, group: g, shadow: sh, maxW: 860 }); RM.place(r, "center", 0, 168); FX.on(r, "word up", h[4], 1.1, s, 0.45); return g;
};

// phone — телефон с твоим экраном или роликом въезжает снизу, над ним одна-три строки, вторая цветная. file — скриншот или запись экрана
FX.phone = function (s) {
    var w = FX.need(s, 1, "от одной до трёх строк"), h = FX.hits(s, w.length), n = w.length, bg, col, g, q, i, l, z = n > 1 ? 88 : 108, top = s.top || 760, W = 820, H = 1760, p; if (!s.file) RM.err("сцена " + s.id + " (phone): укажи file, скриншот или запись экрана телефона");
    bg = FX.bgOf(s, "#1C1C1E"); col = bg ? s._ink : "#FFFFFF"; q = RM.group("телефон", 540, top + H / 2, s.from, s.to, { "float": false });
    p = RM.rect({ w: 14, h: 118, r: 6, color: "#4B4853", x: -W / 2 - 3, y: -H / 2 + 330, group: q, from: s.from, to: s.to, name: "кнопки" }); RM.addRect(p, 14, 118, 6, "#4B4853", 0, 150); RM.addRect(p, 14, 190, 6, "#4B4853", W + 6, 70);
    RM.rect({ w: W, h: H, r: 128, color: "#0B0B0D", stroke: "#77727F", strokeW: 6, group: q, from: s.from, to: s.to, name: "корпус", shadow: "soft" });
    RM.media(s.file, { w: W - 48, h: H - 48, r: 104, group: q, from: s.from, to: s.to, start: s.start || 0, focus: s.focus === undefined ? 0 : s.focus, name: "экран" }); if (s.island !== false) RM.rect({ w: 232, h: 66, r: 33, color: "#000000", x: 0, y: -H / 2 + 24 + 62, group: q, from: s.from, to: s.to, name: "вырез" });
    RM.rise3(q, s.from, 520, 0.75); g = RM.group("группа", 540, top - 96, s.from - 1.2, s.to);
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: i === 1 ? "BoldItalic" : "Semibold", size: i === 1 ? z * 1.06 : z, track: -46, color: col, group: g, shadow: false, maxW: 900 }); RM.place(l, "center", 0, -(n - 1 - i) * z * 0.98); if (i === 1 || (n === 1 && s.accent)) (bg && FX.ink(bg) === "#1C1C1E" ? FX.accent : FX.live)(l, s.accent || "orange"); FX.on(l, "word up", h[i], 1, s, 0.45); }
    return g;
};

// bubble — белое облачко сообщения рядом с человеком. side: left | right | down — куда смотрит хвостик
FX.bubble = function (s) {
    var w = FX.need(s, 1, "одна-две короткие строки"), h = FX.hits(s, 1), sd = s.side || "left", n = w.length, g = RM.group("группа", s.x || (sd === "down" ? 700 : 600), s.y || (sd === "down" ? 330 : 1260), s.from - 0.2, s.to), i, l, L = [], mw = 0, W, H, p, T, tip, v = s.dark ? ["#0A84FF", "#FFFFFF"] : ["#FFFFFF", "#1C1C1E"], E, f, at = Math.max(s.from, h[0] - 0.15);
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: "Medium", size: 54, track: -32, color: v[1], align: "left", group: g, shadow: false, maxW: 640 }); mw = Math.max(mw, RM.box(l).w); L.push(l); }
    W = mw + 60; H = n * 57 + 50; T = { left: [[-W / 2 + 3, 2], [-W / 2 - 30, 22], [-W / 2 + 3, 42]], right: [[W / 2 - 3, 2], [W / 2 + 30, 22], [W / 2 - 3, 42]], down: [[-W * 0.3 - 26, H / 2 - 3], [-W * 0.3 - 6, H / 2 + 32], [-W * 0.3 + 16, H / 2 - 3]] }[sd]; if (!T) RM.err("сцена " + s.id + " (bubble): side бывает left, right или down"); tip = T[1];
    p = RM.rect({ w: W, h: H, r: 25, color: v[0], group: g, from: at, to: s.to, name: "облачко", shadow: "soft" }); E = p.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); f = new Shape(); f.vertices = T; f.closed = true; E.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(f); E.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(RM.hex(v[0]));
    for (i = 0; i < n; i++) { l = L[i]; l.setParentWithJump(p); RM.P(l, "pos").setValue([0, 0]); RM.P(l, "scale").setValue([100, 100]); RM.place(l, "left", -W / 2 + 30, -H / 2 + 25 + 43 + i * 57); l.moveBefore(p); RM.trim(l, at, s.to); }
    RM.P(p, "anchor").setValue(tip); RM.P(p, "pos").setValue(tip); FX.pop(p); return g;                                           // растёт из хвостика
};

// person — кто это: имя, фамилия или роль на плашке, ниже до трёх мелких строк. Стоит слева, лицо свободно
FX.person = function (s) {
    var w = FX.need(s, 2, "имя, фамилия или роль, и (можно) до трёх строк описания"), h = FX.hits(s, w.length), C = FX.acc(s, "coral"), g = RM.group("группа", s.x || 540, s.y || 1290, s.from - 1.2, s.to), a, b, p, B, i, l, X = -414;
    a = RM.text(w[0], { font: "Semibold", size: 112, track: -50, color: "#FFFFFF", align: "left", group: g, maxW: 760 }); RM.place(a, "left", X, -84); FX.on(a, "word up", h[0], 1.1, s);
    b = RM.text(w[1], { font: "Semibold", size: 98, track: -50, color: FX.ink(C), align: "left", group: g, shadow: false, maxW: 760 }); RM.place(b, "left", X + 4, 26); B = FX.gbox(b);
    p = RM.rect({ w: B.w + 36, h: 110, r: 16, color: C, stroke: "#FFFFFF", strokeW: 2, x: (B.x + B.r) / 2, y: -10, group: g, from: Math.max(s.from, h[1] - 0.3), to: s.to, name: "плашка", shadow: "small" }); p.moveAfter(b); RM.fade(p, p.inPoint, 0.3); FX.on(b, "word up", h[1], 0.95, s, 0.3);
    for (i = 2; i < w.length; i++) { l = RM.text(w[i], { font: "Regular", size: 46, track: -24, color: "#FFFFFF", align: "left", group: g, maxW: 800 }); RM.place(l, "left", X, 114 + (i - 2) * 54); FX.on(l, "1by1", h[i], 0.9, s, 0.15); }
    return g;
};

// compare — две тёмные карточки рядом: значок или число и короткая подпись. icons: ["❌", "💸"] или ["4", "5"]. plates: false — без карточек
FX.compare = function (s) {
    var w = FX.need(s, 2, "две короткие подписи"), h = FX.hits(s, 2), I = s.icons || [], F = s.iconFiles || [], np = s.plates === false, no = !(I[0] || I[1] || F[0] || F[1]), g = RM.group("группа", s.x || 540, s.y || 1290, s.from - 0.2, s.to), i, p, t, z, at;
    for (i = 0; i < 2; i++) {
        at = Math.max(s.from, h[i] - 0.2); p = RM.rect({ w: 418, h: no ? 220 : 352, r: 44, color: "#15171C", opacity: np ? 0 : 74, stroke: np ? null : "#4A4F58", strokeW: 2, x: i ? 228 : -228, y: 0, group: g, from: at, to: s.to, name: "карточка " + (i + 1) });
        t = RM.text(RM.wrap(w[i], { font: "Medium", size: 48, track: -32 }, 340), { font: "Medium", size: 48, track: -32, color: "#FFFFFF", group: p, shadow: np ? "soft" : false, lead: 48, from: at, to: s.to }); RM.place(t, "center", 0, (FX.lines(RM.doc(t).text) > 1 ? 88 : 112) - (no ? 112 : 0));
        if (F[i]) RM.media(F[i], { w: 140, h: 140, group: p, x: 0, y: -62, from: at, to: s.to, name: "значок " + (i + 1) });
        else if (I[i]) { z = RM.text(String(I[i]), { font: "Semibold", size: 176, track: -50, color: "#FFFFFF", group: p, shadow: np ? "soft" : false, from: at, to: s.to, maxW: 340 }); RM.place(z, "center", 0, 6); }
        FX.pop(p);
    }
    return g;
};

// chat — переписка на весь экран в пропорциях настоящего телефона. words — сообщения, who: "LRL" (L — собеседник, R — ты), name — имя, dark: true — тёмная тема
FX.chat = function (s) {
    var w = FX.need(s, 1, "сообщения по порядку"), h = FX.hits(s, w.length), D = !!s.dark, who = String(s.who || "LRLRLR"), Z = 50, C = D ? { bg: "#0B0B0D", head: "#17171A", line: "#2A2A2E", L: "#26262A", R: "#0A84FF", tL: "#FFFFFF", name: "#FFFFFF", box: "#26262A" } : { bg: "#F1F1F6", head: "#FBFBFD", line: "#DADAE0", L: "#FFFFFF", R: "#0A84FF", tL: "#1C1C1E", name: "#1C1C1E", box: "#FFFFFF" }, g, i, j, t, b, p, y, M = [], T = 0, S, k, at, f, E, nm = s.name || "\u041A\u043B\u0438\u0435\u043D\u0442", W, H, gap, v;
    RM.card(C.bg, s.from, s.to, "фон чата"); g = RM.group("переписка", 540, 960, s.from, s.to, { "float": false });
    RM.rect({ w: 1080, h: 292, color: C.head, x: 0, y: -960 + 146, group: g, from: s.from, to: s.to, name: "шапка" }); RM.rect({ w: 1080, h: 2, color: C.line, x: 0, y: -960 + 292, group: g, from: s.from, to: s.to, name: "линия" });
    RM.curve({ pts: [[12, -24], [-12, 0], [12, 24]], color: "#0A84FF", w: 8, x: -540 + 62, y: -960 + 226, group: g, from: s.from, to: s.to, name: "назад" });
    p = RM.rect({ w: 104, h: 104, r: 52, color: s.accent ? FX.acc(s) : "#8FA3C7", x: 540 - 88, y: -960 + 226, group: g, from: s.from, to: s.to, name: "аватар" }); t = RM.text(nm.charAt(0).toUpperCase(), { font: "Semibold", size: 52, color: "#FFFFFF", group: p, shadow: false, from: s.from, to: s.to, name: "буква" }); RM.place(t, "center", 0, 18);
    t = RM.text(nm, { font: "Semibold", size: 50, track: -22, color: C.name, group: g, shadow: false, from: s.from, to: s.to, name: "имя", maxW: 600 }); RM.place(t, "center", 0, -960 + 220); t = RM.text(s.status || "\u0432 \u0441\u0435\u0442\u0438", { font: "Regular", size: 38, track: -10, color: "#8E8E93", group: g, shadow: false, from: s.from, to: s.to, name: "статус" }); RM.place(t, "center", 0, -960 + 268);
    for (i = 0; i < w.length; i++) { S = RM.wrap(w[i], { font: "Regular", size: Z, track: -14 }, 690); k = FX.lines(S); gap = i ? (who.charAt(i % who.length) === who.charAt((i - 1) % who.length) ? 12 : 34) : 0; M.push({ s: S, h: k * 62 + 46, gap: gap, r: who.charAt(i % who.length) === "R" }); T += k * 62 + 46 + gap; }
    y = Math.max(-620, -90 - T / 2);
    for (i = 0; i < M.length; i++) {
        b = M[i]; at = Math.max(s.from, h[i] - 0.15); y += b.gap; t = RM.text(b.s, { font: "Regular", size: Z, track: -14, color: b.r ? "#FFFFFF" : C.tL, align: "left", group: g, shadow: false, lead: 62, name: "сообщение " + (i + 1) }); W = Math.max(140, RM.box(t).w + 68); H = b.h; v = b.r ? 540 - 34 - W / 2 : -540 + 34 + W / 2; j = b.r ? 1 : -1;
        p = RM.rect({ w: W, h: H, r: Math.min(50, H / 2), color: b.r ? C.R : C.L, x: v, y: y + H / 2, group: g, from: at, to: s.to, name: "пузырь " + (i + 1) }); E = p.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); f = new Shape();
        f.vertices = [[j * (W / 2 - 44), H / 2 - 40], [j * W / 2, H / 2 - 40], [j * (W / 2 + 17), H / 2], [j * (W / 2 - 44), H / 2 - 2]]; f.inTangents = [[0, 0], [0, 0], [-14 * j, 0], [18 * j, 2]]; f.outTangents = [[0, 0], [0, 22], [-18 * j, 0], [0, 0]]; f.closed = true; E.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(f); E.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(RM.hex(b.r ? C.R : C.L));
        t.setParentWithJump(p); RM.P(t, "pos").setValue([0, 0]); RM.P(t, "scale").setValue([100, 100]); RM.place(t, "left", -W / 2 + 34, -H / 2 + 23 + 48); t.moveBefore(p); RM.trim(t, at, s.to);
        RM.P(p, "anchor").setValue([j * W / 2, H / 2]); RM.P(p, "pos").setValue([v + j * W / 2, y + H]); if (h[i] > s.from + 0.12) FX.pop(p, 0.3); y += H;                         // пузырь вылетает из своего угла
    }
    RM.rect({ w: 1080, h: 220, color: C.head, x: 0, y: 960 - 110, group: g, from: s.from, to: s.to, name: "низ" }); RM.rect({ w: 800, h: 100, r: 50, color: C.box, stroke: C.line, strokeW: 2, x: 0, y: 960 - 158, group: g, from: s.from, to: s.to, name: "поле" });
    t = RM.text("\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435", { font: "Regular", size: 46, track: -10, color: "#A0A0A6", align: "left", group: g, shadow: false, from: s.from, to: s.to, name: "подсказка" }); RM.place(t, "left", -360, 960 - 142); return g;
};

// tile — небольшая квадратная картинка или видео с цветным краем, под ней одна-две строки
FX.tile = function (s) {
    var w = FX.need(s, 1, "одна-две строки под картинкой"), h = FX.hits(s, w.length), bg, col, g, q, i, l, A = 460; if (!s.file) RM.err("сцена " + s.id + " (tile): укажи file, картинку или видео");
    bg = FX.bgOf(s, "#1C1C1E"); col = bg ? s._ink : "#FFFFFF"; q = RM.group("картинка", s.x || 540, (s.y || 960) - 130, s.from, s.to, { "float": false }); i = RM.rect({ w: A, h: A, r: 78, color: FX.acc(s), x: 9, y: -11, group: q, from: s.from, to: s.to, name: "край" }); RM.P(i, "rot").setValue(-2.5);
    RM.media(s.file, { w: A, h: A, r: 74, group: q, from: s.from, to: s.to, start: s.start || 0, focus: s.focus, name: "вставка" }); RM.rise3(q, s.from, 160, 0.5); g = RM.group("группа", s.x || 540, s.y || 960, s.from - 1.2, s.to);
    for (i = 0; i < w.length; i++) { l = RM.text(w[i], { font: "Medium", size: 62, track: -34, color: col, group: g, shadow: bg ? false : "soft", maxW: 860 }); RM.place(l, "center", 0, 200 + i * 66); FX.on(l, "word up", h[i], 0.95, s, 0.45); }
    return g;
};

// flash — цветные вспышки: на каждой карточке одно-два слова мелко по центру, фон чередуется тёмный и цветной, смена жёстко на слове. big — номер крупного слова
FX.TWO = { orange: [["#202020", "#FF6A13"], ["#FF6200", "#1B1B1B"]], green: [["#1D3633", "#F6DCC4"], ["#FFDCC4", "#1D3633"]], coral: [["#0C0C0C", "#E0714F"], ["#FFF1EF", "#C25B3A"]], wine: [["#450916", "#FFFFFF"], ["#F7ECE8", "#450916"]], blue: [["#0B1B3A", "#FFFFFF"], ["#EAF2FF", "#0A5BD9"]], mono: [["#101010", "#FFFFFF"], ["#F5F5F5", "#101010"]] };
FX.flash = function (s) {
    var w = FX.need(s, 1, "слова, по одному-два на карточку"), h = FX.hits(s, w.length), i, c, l, g, a, b, z, C = FX.acc(s), V = s.colors || FX.TWO[s.accent || "orange"] || [["#161616", C], [C, FX.ink(C)]];
    for (i = 0; i < w.length; i++) {
        a = i ? h[i] : s.from; b = i < w.length - 1 ? h[i + 1] : s.to; c = V[(i + (s.pair || 0)) % V.length]; if (b - a < 0.1) RM.err("слово «" + w[i] + "» держится меньше 0.1 с: проверь hits");
        RM.card(c[0], a, b, "карточка " + (i + 1)); g = RM.group("группа " + (i + 1), 540, 960, a, b, { "float": false }); z = Number(s.big) === i + 1;
        l = RM.text(w[i], { font: z ? "Bold" : "Medium", size: z ? 178 : (s.size || 66), track: z ? -50 : -34, color: c[1], group: g, shadow: false, maxW: 860 }); RM.place(l, "center", 0, 0); FX.optical(l); FX.hard(l, a, b);
    }
    return g;
};
