// titles.jsx — титры и карточки с рилсов-образцов (FX.*): титр строками, подмена фразы, выбор «или», слово в центре, предмет с бирками, буквы на плитках,
// маршрут, шаг с номером, плюс и минус, пример с итогом, неон, пропуски, сколько доходит, приговор, россыпь слов, рамка выделения, перешли другу, подарок.
// Размеры и порядок появления сняты покадрово, кадр 1080×1920. Буквы двигают только кнопки UmarbekScript, ключи стоят лишь на группах и фигурах.

// плитка с одним знаком или буквой: «?», «+», «х». Знак стоит ровно в середине
FX.sign = function (g, ch, o) {
    var t = RM.text(ch, { font: o.font || "Semibold", size: o.size, color: o.ink || FX.ink(o.color), group: g, shadow: false, name: o.name || ch }), b = RM.box(t);
    return FX.chip(g, t, { w: o.w, h: o.h, r: o.r, base: -(b.y + b.h / 2), color: o.color, rot: o.rot || 0, x: o.x, y: o.y, from: o.from, to: o.to, shadow: o.shadow });
};
// ключи группы: мягкий ход из точки в точку (это нуль, не текст)
FX.go = function (p, t0, v0, t1, v1, out, inn) {
    var a, b, n = [], i, e0 = new KeyframeEase(0, out || 40), e1 = new KeyframeEase(0, inn || 80); p.setValueAtTime(t0, v0); p.setValueAtTime(t1, v1); a = p.nearestKeyIndex(t0); b = p.nearestKeyIndex(t1);
    n = p.propertyValueType === PropertyValueType.ThreeD || p.propertyValueType === PropertyValueType.TwoD ? (p.value.length > 2 ? 3 : 2) : 1; var A = [], B = []; for (i = 0; i < n; i++) { A.push(e0); B.push(e1); }
    p.setTemporalEaseAtKey(a, a > 1 ? B : A, A); p.setTemporalEaseAtKey(b, B, B); return p;
};
FX.goPos = function (p, t0, v0, t1, v1) {                                              // у положения одна скорость на все оси
    var e0 = [new KeyframeEase(0, 55)], e1 = [new KeyframeEase(0, 82)], a, b; p.setValueAtTime(t0, v0); p.setValueAtTime(t1, v1); a = p.nearestKeyIndex(t0); b = p.nearestKeyIndex(t1);
    p.setTemporalEaseAtKey(a, e1, e0); p.setTemporalEaseAtKey(b, e1, e0); try { p.setSpatialTangentsAtKey(a, [0, 0, 0], [0, 0, 0]); p.setSpatialTangentsAtKey(b, [0, 0, 0], [0, 0, 0]); } catch (e) { try { p.setSpatialTangentsAtKey(a, [0, 0], [0, 0]); p.setSpatialTangentsAtKey(b, [0, 0], [0, 0]); } catch (e2) {} } return p;
};

// stack — титр строками: три-пять коротких строк лесенкой, каждая на своём слове, следующая наезжает на прошлую. kinds — вид каждой строки: plain | italic | accent | spaced
FX.stack = function (s) {
    var w = FX.need(s, 3, "от трёх до пяти строк"), n = Math.min(5, w.length), h = FX.hits(s, n), g = RM.group("группа", s.x || 540, s.y || 1130, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), i, l, k, L = [], B, P, y = 0, x = 0, X = 0, z, b,
        K = s.kinds || { 3: ["plain", "italic", "accent"], 4: ["plain", "italic", "accent", "italic"], 5: ["plain", "italic", "spaced", s.accent ? "accent" : "italic", "thin"] }[n], Z = { plain: ["Semibold", 112, -50], italic: ["BoldItalic", 128, -56], accent: ["BoldItalic", 146, -58], thin: ["MediumItalic", 98, -48], spaced: ["Semibold", 52, 320] };
    for (i = 0; i < n; i++) {
        k = Z[K[i]] ? K[i] : "plain"; l = RM.text(w[i], { font: Z[k][0], size: Z[k][1], track: Z[k][2], color: "#FFFFFF", align: "left", group: g, maxW: 760 }); if (k !== "spaced") RM.spaces(l, -55); z = RM.size(l); b = RM.box(l);
        if (i) {
            y += k === "spaced" ? 0.24 * RM.size(L[i - 1]) + 52 : (K[i - 1] === "spaced" ? 0.56 * z + 26 : 0.53 * Math.max(z, K[i - 1] === "accent" ? 0.92 * RM.size(L[i - 1]) : 0) + (/[0-9A-Z\u0410-\u042F\u0401\u0431]/.test(String(w[i])) ? 0.1 * z : 0));      // строка ложится на низ прошлой; цифры и заглавные чуть ниже
            x = i === 1 ? P.x + 0.5 * P.w : (k === "spaced" ? P.x + 58 : (K[i - 1] === "spaced" ? X : (k === "thin" ? 0 : (k === "accent" ? Math.max(P.x - 0.22 * b.w, 0) : P.x + 0.27 * P.w)))); if (i === 1) X = x;
        }
        RM.place(l, "left", x, y); P = FX.gbox(l); L.push(l);
    }
    B = FX.bounds(L); FX.shift(L, 0, -(B.top + B.bottom) / 2 + 20); FX.middle(g, L, 0, 900);
    for (i = 0; i < n; i++) { if (K[i] === "accent" && s.accent !== "white") FX.live(L[i], s.accent || "coral"); FX.on(L[i], "word up", h[i], K[i] === "spaced" ? 0.8 : 1.15, s, 0.48); }
    for (i = 0; i < n; i++) if (K[i] === "accent" && i < n - 1) L[i].moveAfter(L[n - 1]); return g;
};

// swap — подмена: фраза в три строки, потом каждая строка сменяется новой на том же месте. words: три строки первой фразы и три второй
FX.swap = function (s) {
    var w = FX.need(s, 6, "две фразы по три строки: мелко, крупно, средне"), h = FX.hits(s, 6), g = RM.group("группа", s.x || 540, s.y || 1100, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), Z = [["Medium", 66, -34], ["Semibold", 192, -56], ["Medium", 112, -46]], a, i, l, k, L, big, out;
    for (a = 0; a < 2; a++) {
        L = []; for (i = 0; i < 3; i++) L.push(RM.text(w[a * 3 + i], { font: Z[i][0], size: Z[i][1], track: Z[i][2], color: "#FFFFFF", group: g, maxW: i === 1 ? 900 : 780 })); big = L[1]; k = RM.size(big) / 192;
        RM.place(big, "center", 0, 0); RM.place(L[0], "center", 0, RM.xTop(big) - 18); if (/[A-Z\u0410-\u042F\u0401\u0431\u0451\u0439\u04440-9]/.test(String(w[a * 3 + 1]))) RM.place(L[0], "center", 0, FX.gbox(big).top - 8); RM.place(L[2], "center", 0, 0.27 * 192 * k + 0.6 * RM.size(L[2]));
        for (i = 0; i < 3; i++) {
            l = L[i]; if (i === 1 && s.accent) FX.live(l, s.accent); out = a ? s.to : Math.min(s.to, Math.max(h[i] + 0.35, h[3 + i] - 0.04)); RM.trim(l, h[a * 3 + i] - (a ? 0.2 : 0.5), out);   // старая строка успевает уйти до новой, иначе буквы слипаются
           
            if (!a) RM.press(l, "char up", Math.min(0.3, (out - l.inPoint) * 0.35), "out"); RM.press(l, "char up", a ? 0.65 : Math.min(0.9, (out - l.inPoint) * 0.5)); RM.gate(l, s.from);
        }
    }
    return g;
};

// choice — вопрос с выбором: «Продавать дорого [или] часто [?]». mid — слово на плашке между ответами, end — знак в конце
FX.choice = function (s) {
    var w = FX.need(s, 2, "первый вариант (можно в две строки) и второй"), h = FX.hits(s, 2), C = FX.acc(s), g = RM.group("группа", s.x || 540, s.y || 1110, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), a, b, t, B, e = s.end === undefined ? "?" : s.end, n = FX.lines(w[0]), Q = e ? 92 : 0;
    a = RM.text(w[0], { font: "Semibold", size: 134, track: -50, lead: 108, color: "#FFFFFF", group: g, maxW: 880 }); RM.place(a, "center", 0, -(n - 1) * 108 * RM.size(a) / 134); FX.on(a, "word up", h[0], 1, s);
    b = RM.text(w[1], { font: "Semibold", size: 134, track: -50, color: "#FFFFFF", group: g, maxW: 760 }); RM.place(b, "center", -Q / 2, 160); B = FX.gbox(b); FX.on(b, "word up", h[1], 1, s);
    t = RM.text(s.mid || "\u0438\u043B\u0438", { font: "Semibold", size: 62, track: -30, color: s.ink || "#FFFFFF", group: g, shadow: false }); FX.chip(g, t, { h: 74, pad: 19, r: 17, base: 19, color: C, rot: -7, x: 0, y: 36, from: Math.max(s.from, h[1] - 0.4), to: s.to });
    if (e) FX.sign(g, e, { w: 78, h: 90, r: 20, size: 72, color: C, ink: s.ink || "#FFFFFF", rot: 9, x: B.r + 58, y: 160 - 0.36 * RM.size(b) + 12, from: Math.max(s.from, h[1] + 0.12), to: s.to }); return g;
};

// center — слово в центре, вокруг него мелко всё, что к нему относится. Первое слово — центр, дальше от двух до шести
FX.center = function (s) {
    var w = FX.need(s, 3, "слово в центре и от двух до шести слов вокруг"), n = Math.min(7, w.length), h = FX.hits(s, n), bg = FX.bgOf(s, "#FBF4E6"), col = bg ? s._ink : "#FFFFFF", g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1180), s.from - 1.2, s.to), P = n > 5 ? [[-265, -190], [265, -205], [255, 200], [-280, 185], [0, -330], [0, 335]] : [[-250, -190], [250, -205], [235, 200], [-265, 185]], i, c, l, B;
    c = RM.text(w[0], { font: "BoldItalic", size: 128, track: -50, color: col, group: g, shadow: bg ? false : "soft", maxW: 620 }); RM.place(c, "center", 0, 40); B = FX.gbox(c); FX.on(c, "word up", h[0], 1.1, s);
    for (i = 0; i < 2; i++) RM.curve({ pts: [[-62 + i * 38, B.top - 82], [-28 + i * 38, B.top - 26]], color: col, w: 4, group: g, from: Math.max(s.from, h[0] - 0.1), to: s.to, draw: [Math.max(s.from, h[0] - 0.1), h[0] + 0.25], name: "штрих " + (i + 1) });
    for (i = 1; i < n; i++) { l = RM.text(w[i], { font: "Medium", size: 58, track: -34, color: col, group: g, shadow: bg ? false : "soft", maxW: 400 }); RM.place(l, "center", P[i - 1][0], P[i - 1][1] + 20); FX.on(l, "word up", h[i], 0.9, s, 0.42); }
    return g;
};

// tags — крупный предмет, а вокруг него белые бирки с подписями: выскакивают по одной. Предмет: icons ["🤯"] или file
FX.tags = function (s) {
    var w = FX.need(s, 2, "от двух до четырёх подписей"), n = Math.min(4, w.length), h = FX.hits(s, n), f = (s.iconFiles && s.iconFiles[0]) || s.file, g, m, i, t, p, x, b, P = [[-1, 116], [1, -238], [1, 238], [-1, -170]], D = 520, v;
    if (!f) RM.err("сцена " + s.id + " (tags): нужен предмет — icons [\"значок\"] или file"); FX.bgOf(s, "#CDBBFF"); g = RM.group("группа", s.x || 540, s.y || (s.bg === false ? 1180 : 960), s.from - 0.2, s.to);
    m = RM.media(f, { w: D, h: D, group: g, x: 0, y: 0, from: s.from, to: s.to, name: "предмет", start: s.start || 0, r: s.file && !(s.iconFiles && s.iconFiles[0]) ? 70 : undefined }); FX.pop(m, 0.4);
    for (i = 0; i < n; i++) {
        t = RM.text(w[i], { font: "Medium", size: 54, track: -32, color: "#1C1C1E", group: g, shadow: false, maxW: 420 }); b = RM.box(t).w + 64; v = Math.sqrt(Math.max(0, D * D / 4 - P[i][1] * P[i][1]));
        x = i === 1 || i === 2 ? Math.min(150, 480 - b / 2) : Math.max(-v + 34 - b / 2, -490 + b / 2); p = FX.chip(g, t, { h: 94, pad: 32, r: 28, base: 19, color: "#FFFFFF", opacity: 94, x: x, y: P[i][1], from: Math.max(s.from, h[i] - 0.12), to: s.to }); if (i === 0 || i === 3) { p.moveAfter(m); t.moveAfter(m); }
    }
    return g;
};

// letters — слово по буквам: каждая на своей плитке, вразнобой. Ниже до трёх строк, между ними плитка со знаком
FX.letters = function (s) {
    var w = FX.need(s, 1, "слово до восьми букв и (можно) до трёх строк под ним"), h = FX.hits(s, w.length), C = FX.acc(s), a = String(w[0]).split(""), n = a.length, st = Math.min(118, 900 / n), z = st * 0.78, g = RM.group("группа", s.x || 540, s.y || (w.length > 1 ? 1000 : 1130), s.from - 1.2, s.to), R = [0, 9, -3, -9, 11, -6, 6, -8], Y = [0, -28, 20, 48, -4, 26, -18, 12], i, l, y, at, ln;
    for (i = 0; i < n; i++) if (a[i] !== " ") FX.sign(g, a[i], { w: z, h: z * 1.06, r: z * 0.2, size: z * 0.82, color: C, ink: "#1C1C1E", rot: R[i % 8], x: (i - (n - 1) / 2) * st, y: Y[i % 8] * st / 118, from: Math.max(s.from, h[0] - 0.1 + i * 0.075), to: s.to, name: "буква " + (i + 1) });
    y = 190;
    for (i = 1; i < Math.min(4, w.length); i++) {
        at = Math.max(s.from, h[i] - 0.3); if (i > 1) { FX.sign(g, s.sign || "\u00D7", { w: 64, h: 66, r: 16, size: 60, color: C, ink: "#1C1C1E", rot: i % 2 ? 7 : -8, x: 0, y: y, from: at, to: s.to, name: "знак" }); y += 88; }
        l = RM.text(w[i], { font: "Medium", size: 58, track: -34, lead: 54, color: "#FFFFFF", group: g, maxW: 860 }); ln = FX.lines(w[i]); RM.place(l, "center", 0, y); FX.on(l, "word up", h[i], 0.95, s, 0.42); y += (ln - 1) * 54 + 56;
    }
    return g;
};

// route — маршрут: фразы разложены на большом поле, камера едет от одной к другой по пунктиру. icons — значок над каждой фразой, mark — номер строки на плашке
FX.route = function (s) {
    var w = FX.need(s, 2, "от двух до шести фраз"), n = Math.min(6, w.length), h = FX.hits(s, n), bg = FX.bgOf(s, "#242424"), col = bg ? s._ink : "#FFFFFF", g = RM.group("вид", 540, 960, s.from, s.to, { "float": false }), F = s.iconFiles || [], P = [[0, 0], [560, 1130], [-420, 2160], [380, 3240], [-520, 4260], [240, 5340]], i, l, t, B = [], m, p = RM.P(g, "pos"), a, b, at, k = RM.K, d, y0, m0, m1, end = s.from;
    RM.comp.motionBlur = true;
    for (i = 0; i < n; i++) {
        t = RM.wrap(w[i], { font: "Semibold", size: 82, track: -42 }, 660); l = RM.text(t, { font: "Semibold", size: 82, track: -42, lead: 78, color: col, group: g, shadow: false, name: "фраза " + (i + 1) }); d = FX.lines(t); y0 = P[i][1] - (d - 1) * 39 + 28 + (F[i] ? 46 : 0); RM.place(l, "center", P[i][0], y0); B.push(FX.gbox(l));
        FX.on(l, "word up", h[i], 0.9, s, i ? 0.3 : 0.45); l.motionBlur = true;
        if (F[i]) { m = RM.media(F[i], { w: 124, h: 124, group: g, x: P[i][0], y: B[i].top - 58, from: Math.max(s.from, h[i] - 0.15), to: s.to, name: "значок " + (i + 1) }); FX.pop(m); m.motionBlur = true; B[i].top -= 122; }
    }
    for (i = 1; i < n; i++) {
        a = B[i - 1]; b = B[i]; m0 = RM.snap(Math.max(end + 0.04, h[i] - 0.8)); m1 = RM.snap(Math.max(m0 + 0.3, Math.min(s.to, h[i] + 0.3))); at = Math.max(s.from, m0 - 0.05); var ax = (a.x + a.r) / 2, ay = a.bottom + 34, bx = (b.x + b.r) / 2, by = b.top - 30, dy = by - ay;
        l = RM.curve({ pts: [[ax, ay], [(ax + bx) / 2 + (bx > ax ? 90 : -90), ay + dy * 0.5], [bx, by]], tout: [[0, dy * 0.26], [(bx - ax) * 0.16, dy * 0.2], [0, 0]], tin: [[0, 0], [-(bx - ax) * 0.16, -dy * 0.2], [0, -dy * 0.26]], color: col, w: 4, dash: [15, 13], opacity: 62, group: g, from: at, to: s.to, draw: [at, at + 0.9], name: "маршрут " + i }); l.motionBlur = true;
        FX.goPos(p, m0, RM.pt(540 - P[i - 1][0], 960 - P[i - 1][1]), m1, RM.pt(540 - P[i][0], 960 - P[i][1])); end = m1;     // прошлое место считаем сами: p.value зависит от того, где стоит ползунок
    }
    return g;
};

// step — шаг с номером: крупная цифра выглядывает из-за цветной плашки, на плашке вопрос или название и список, который пополняется
FX.step = function (s) {
    var w = FX.need(s, 2, "номер, название шага и (можно) до пяти пунктов"), m = Math.min(5, w.length - 2), h = FX.hits(s, w.length), C = FX.acc(s), ink = "#1C1C1E", bg = FX.bgOf(s, "#FCFCFC"), g, q, t, i, l, b, W, H, n, p, at = Math.max(s.from, h[1] - 0.25), it = m > 0;
    g = RM.group("группа", s.x || 540, s.y || (bg ? 1000 : 1230), s.from - 1.2, s.to);
    t = RM.text(it ? w[1] : RM.wrap(w[1], { font: "Semibold", size: 72, track: -40 }, 520), { font: it ? "BoldItalic" : "Semibold", size: it ? 80 : 72, track: -40, lead: 74, color: ink, group: g, shadow: false, maxW: 640 }); n = FX.lines(RM.doc(t).text); b = RM.box(t); W = it ? 760 : Math.max(420, b.w + 84); H = it ? 158 + m * 92 : 92 + n * 74;
    p = RM.rect({ w: W, h: H, r: 44, color: C, stroke: ink, strokeW: 3, x: 0, y: 0, group: g, from: at, to: s.to, name: "плашка", shadow: bg ? false : "small" });
    t.setParentWithJump(p); RM.P(t, "pos").setValue([0, 0]); RM.P(t, "scale").setValue([100, 100]); RM.place(t, "center", 0, it ? -H / 2 + 100 : -(n - 1) * 37 + 25); t.moveBefore(p); RM.trim(t, at, s.to);
    for (i = 0; i < m; i++) { l = RM.text("\u2014 " + w[i + 2], { font: "MediumItalic", size: 60, track: -34, color: ink, align: "left", group: p, shadow: false, maxW: W - 110 }); RM.place(l, "left", -W / 2 + 56, -H / 2 + 196 + i * 92); FX.on(l, "word left", h[i + 2], 0.8, s, 0.35); l.moveBefore(p); }
    RM.press(p, "scale bounce", 0.36);
    q = RM.text(w[0], { font: "Semibold", size: 268, track: -46, color: bg ? s._ink : "#FFFFFF", group: g, shadow: bg ? false : "soft", maxW: 620 }); RM.place(q, "center", 0, -H / 2 + 26); FX.on(q, "char up", h[0], 1, s, 0.45); q.moveAfter(p); return g;
};

// plusminus — что хорошо и что плохо: две фразы одна под другой, над каждой плитка «+» или «−». Третья строка — сноска
FX.plusminus = function (s) {
    var w = FX.need(s, 2, "плюс, минус и (можно) сноска"), h = FX.hits(s, w.length), C = FX.acc(s), bg = FX.bgOf(s, "#202020"), col = bg ? s._ink : "#FFFFFF", sh = bg ? false : "soft", g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1180), s.from - 1.2, s.to), i, t, l, n, y = -150, p, E = s.colors || [C, C], o;
    for (i = 0; i < 2; i++) {
        t = RM.wrap(w[i], { font: "Semibold", size: 74, track: -42 }, 640); n = FX.lines(t); l = RM.text(t, { font: "Semibold", size: 74, track: -42, lead: 70, color: col, group: g, shadow: sh, maxW: 860 }); RM.place(l, "center", 0, y); FX.on(l, "word up", h[i], 0.95, s, 0.42);
        p = RM.rect({ w: 92, h: 92, r: 24, color: E[i], x: 0, y: y - 92, group: g, from: Math.max(s.from, h[i] - 0.15), to: s.to, name: i ? "минус" : "плюс", shadow: bg ? false : "small" }); o = FX.ink(E[i]) === "#1C1C1E" && E[i] !== FX.ACC.orange ? "#1C1C1E" : "#FFFFFF"; RM.addRect(p, 46, 9, 4, o, 0, 0); if (!i) RM.addRect(p, 9, 46, 4, o, 0, 0);
        p.property("ADBE Root Vectors Group").property(1).moveTo(p.property("ADBE Root Vectors Group").numProperties); RM.P(p, "rot").setValue(i ? -5 : 6); FX.pop(p); y += (n - 1) * 70 + 330;
    }
    if (w[2]) { l = RM.text(w[2], { font: "Regular", size: 54, track: -28, color: col, group: g, shadow: sh, maxW: 840 }); RM.place(l, "center", 0, y - 330 + 124); FX.on(l, "word up", h[2], 0.9, s, 0.42); }
    return g;
};

// sum — пример с итогом: заголовок, условия мелко, внизу «подпись = [число на плашке]»
FX.sum = function (s) {
    var w = FX.need(s, 5, "заголовок, условие, ещё условие (или пустая строка), подпись итога, итог"), h = FX.hits(s, 5), C = FX.acc(s), g = RM.group("группа", s.x || 540, s.y || 1130, s.from - 1.2, s.to), a, b, c, l, t, p, y, W, x;
    a = RM.text(w[0], { font: "Semibold", size: 140, track: -50, color: "#FFFFFF", group: g, maxW: 860 }); RM.place(a, "center", 0, -120); FX.on(a, "word up", h[0], 1.1, s);
    b = RM.text(w[1], { font: "Medium", size: 56, track: -32, color: "#FFFFFF", group: g, maxW: 840 }); RM.place(b, "center", 0, -40); FX.on(b, "word up", h[1], 0.9, s, 0.42); y = 66;
    if (w[2]) { c = RM.text(w[2], { font: "Medium", size: 56, track: -32, color: "#FFFFFF", group: g, maxW: 840 }); RM.place(c, "center", 0, 66); FX.on(c, "word up", h[2], 0.9, s, 0.42); y = 236; } else y = 126;
    l = RM.text(w[3], { font: "Medium", size: 98, track: -42, color: "#FFFFFF", align: "left", group: g, maxW: 460 }); t = RM.text(w[4], { font: "Semibold", size: 98, track: -42, color: "#FFFFFF", group: g, shadow: false, maxW: 520 }); W = RM.box(t).w + 40; x = -(RM.box(l).w + 12 + W) / 2;
    RM.place(l, "left", x, y); FX.on(l, "word up", h[3], 0.95, s, 0.45); p = FX.chip(g, t, { h: 122, pad: 20, r: 20, base: 35, color: C, stroke: "#FFFFFF", x: x + RM.box(l).w + 12 + W / 2, y: y - 35, from: Math.max(s.from, h[4] - 0.12), to: s.to }); return g;
};

// neon — светящиеся строки на тёмной карточке, наезжают друг на друга, последняя курсивом
FX.neon = function (s) {
    var w = FX.need(s, 2, "от двух до четырёх коротких строк"), n = Math.min(4, w.length), h = FX.hits(s, n), C = FX.acc(s), bg = FX.bgOf(s, "#1C1C1C"), g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1130), s.from - 1.2, s.to), i, l, L = [], y = 0, P, B, z;
    for (i = 0; i < n; i++) { z = i === n - 1 ? 128 : 108; l = RM.text(w[i], { font: i === n - 1 ? "BoldItalic" : "Semibold", size: z, track: -46, color: C, align: "left", group: g, shadow: false, maxW: 820 }); if (i) y += 0.62 * RM.size(l) + 4; RM.place(l, "left", i ? (i === n - 1 ? Math.max(0, P.x - 34) : P.x + 70) : 0, y); P = FX.gbox(l); L.push(l); }
    B = FX.bounds(L); FX.shift(L, 0, -(B.top + B.bottom) / 2); FX.middle(g, L, 0, 880); B = FX.bounds(L); i = RM.rect({ w: (B.r - B.x) * 0.95, h: (B.bottom - B.top) * 0.9, r: 200, color: C, opacity: 100, group: g, x: (B.r + B.x) / 2, y: (B.top + B.bottom) / 2, from: Math.max(s.from, h[0] - 0.35), to: s.to, name: "зарево" }); z = i.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); z.property(1).setValue(400 * RM.K); z.property(3).setValue(0); RM.fade(i, Math.max(s.from, h[0] - 0.35), 0.5); for (l = 0; l < n; l++) i.moveAfter(L[l]);
    for (i = 0; i < n; i++) { RM.glow(L[i], C, 60); FX.on(L[i], "word up", h[i], 1, s, 0.45); } return g;
};

// gaps — пропуски: по краям два слова, между ними плитка «?»: что происходит между шагами. Первое слово — заголовок или пустая строка, дальше пары
FX.gaps = function (s) {
    var w = FX.need(s, 3, "заголовок (или пустая строка) и одна-три пары слов"), h = FX.hits(s, w.length), r = Math.min(3, Math.floor((w.length - 1) / 2)), C = FX.acc(s), bg = FX.bgOf(s, null), col = bg ? s._ink : "#FFFFFF", sh = bg ? false : "soft", g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1180), s.from - 1.2, s.to), i, j, l, y0 = -((r - 1) * 128) / 2 + (w[0] ? 64 : 0), y;
    if (w[0]) { l = RM.text(w[0], { font: "Semibold", size: 124, track: -48, color: col, group: g, shadow: sh, maxW: 860 }); RM.place(l, "center", 0, y0 - 140); FX.on(l, "word up", h[0], 1.1, s); }
    for (i = 0; i < r; i++) {
        y = y0 + i * 128; for (j = 0; j < 2; j++) { l = RM.text(w[1 + i * 2 + j], { font: "Medium", size: 62, track: -34, color: col, group: g, shadow: sh, maxW: 360 }); RM.place(l, "center", j ? 262 : -262, y + 20); FX.on(l, j ? "word left" : "word right", h[1 + i * 2 + j], 0.85, s, 0.4); }
        FX.sign(g, s.sign || "?", { w: 72, h: 84, r: 19, size: 66, color: C, ink: "#1C1C1E", rot: i % 2 ? 9 : -8, x: 0, y: y, from: Math.max(s.from, (h[1 + i * 2] + h[2 + i * 2]) / 2 - 0.1), to: s.to, name: "знак " + (i + 1) });
    }
    return g;
};

// rate — сколько доходит: сверху что было, ниже «откуда ~ куда» с волной, под ней крупно доля
FX.rate = function (s) {
    var w = FX.need(s, 4, "что было (можно в две строки), откуда, куда, сколько дошло"), h = FX.hits(s, 4), C = FX.acc(s), bg = FX.bgOf(s, null), col = bg ? s._ink : "#FFFFFF", sh = bg ? false : "soft", g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1160), s.from - 1.2, s.to), n = FX.lines(w[0]), a, l, r, p, at = Math.max(s.from, h[2] - 0.4);
    a = RM.text(w[0], { font: "Medium", size: 104, track: -44, lead: 88, color: col, group: g, shadow: sh, maxW: 860 }); RM.place(a, "center", 0, -130 - (n - 1) * 88); FX.on(a, "word up", h[0], 1.1, s);
    l = RM.text(w[1], { font: "Medium", size: 56, track: -32, color: col, group: g, shadow: sh, maxW: 300 }); RM.place(l, "right", -172, 48); FX.on(l, "word right", h[1], 0.85, s, 0.4); r = RM.text(w[2], { font: "Medium", size: 56, track: -32, color: col, group: g, shadow: sh, maxW: 300 }); RM.place(r, "left", 172, 48); FX.on(r, "word left", h[2], 0.85, s, 0.4);
    RM.curve({ pts: [[-146, 42], [0, 26], [146, 14]], tout: [[62, -96], [46, 52], [0, 0]], tin: [[0, 0], [-46, -52], [-52, 88]], color: C, w: 7, group: g, from: at, to: s.to, draw: [at, at + 0.55], name: "волна" });
    p = RM.text(w[3], { font: "Semibold", size: 124, track: -46, color: col, group: g, shadow: sh, maxW: 700 }); RM.place(p, "center", 0, 196); FX.on(p, "char up", h[3], 1, s, 0.45); return g;
};

// verdict — приговор: плотный заголовок на светлом, потом фон темнеет, заголовок уходит вверх и под ним по одной падают плашки
FX.verdict = function (s) {
    var w = FX.need(s, 3, "мелкая строка (или пустая), заголовок и одна-три плашки"), m = Math.min(3, w.length - 2), h = FX.hits(s, w.length), C = FX.acc(s), A = s.bg || "#FCFCFC", D = s.bg2 || "#262626", T = Math.max(s.from + 0.6, h[2] - 0.3), g, i, a, b, c, d, t, n, Z = 172, ld, p, q, y;
    RM.card(A, s.from, s.to); q = RM.card(D, T, s.to, "тёмный фон"); RM.fade(q, T, 0.28); g = RM.group("группа", s.x || 540, s.y || 960, s.from - 1.2, s.to); t = RM.wrap(w[1], { font: "Bold", size: Z, track: -56 }, 700); n = FX.lines(t); ld = Z * (/[\u0451\u0439\u0401\u0419]/.test(t.replace(/^[^\r\n]*/, "")) ? 0.62 : 0.56);
    for (i = 0; i < 2; i++) { a = RM.text(t, { font: "Bold", size: Z, track: -56, lead: ld, color: i ? FX.ink(D) : FX.ink(A), group: g, shadow: false, maxW: 860, name: i ? "заголовок светлый" : "заголовок" }); RM.place(a, "center", 0, -(n - 1) * ld * RM.size(a) / Z + 20); if (i) { FX.hard(a, T + 0.12, s.to); } else { FX.on(a, "char up", h[1], 1, s, 0.45); a.outPoint = RM.snap(T + 0.28); a.moveAfter(q); } b = FX.gbox(a); }
    if (w[0]) for (i = 0; i < 2; i++) { c = RM.text(w[0], { font: "Semibold", size: 34, track: 200, color: i ? FX.ink(D) : FX.ink(A), group: g, shadow: false, maxW: 760, name: i ? "строка светлая" : "строка" }); RM.place(c, "center", 14, b.top - 12); if (i) FX.hard(c, T + 0.12, s.to); else { FX.on(c, "word up", h[0], 0.8, s, 0.42); c.outPoint = RM.snap(T + 0.28); c.moveAfter(q); } }
    y = 116; for (i = 0; i < 3; i++) { d = RM.rect({ w: 30, h: 30, r: 15, color: C, x: (i - 1) * 78, y: y, group: g, from: Math.max(s.from, h[1] + 0.15 + i * 0.09), to: s.to, name: "точка " + (i + 1) }); FX.pop(d, 0.33); }
    for (i = 0; i < m; i++) { t = RM.text(w[i + 2], { font: "Semibold", size: 66, track: -38, color: s.ink || "#1C1C1E", group: g, shadow: false, maxW: 760 }); FX.chip(g, t, { h: 80, pad: 18, r: 16, base: 21, color: C, rot: [-4, 4, -4][i], x: [0, 12, -6][i], y: y + 130 + i * 126, from: Math.max(s.from, h[i + 2] - 0.12), to: s.to, shadow: false }); }
    p = RM.P(g, "pos"); d = RM.pt(s.x || 540, s.y || 960); FX.goPos(p, T, d, T + 0.45, [d[0], d[1] - (90 + m * 48) * RM.K]); return g;
};

// spread — титр в две ступеньки, а под ним россыпью вся фраза: слова далеко друг от друга, каждое на своём месте в речи
FX.spread = function (s) {
    var w = FX.need(s, 4, "два слова титра и от двух до шести слов россыпью"), n = Math.min(8, w.length), h = FX.hits(s, n), g = RM.group("группа", s.x || 540, s.y || 1120, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), a, b, A, i, j, k, l, R, r, W, gap, x, y, K = n - 2;
    a = RM.text(w[0], { font: "Semibold", size: 142, track: -52, color: "#FFFFFF", align: "left", group: g, maxW: 640 }); b = RM.text(w[1], { font: "Semibold", size: 142, track: -52, color: "#FFFFFF", align: "left", group: g, maxW: 640 }); RM.place(a, "left", 0, -92); A = FX.gbox(a); RM.place(b, "left", A.w * 0.5, 0); if (s.accent && s.accent !== "white") FX.live(b, s.accent);
    FX.middle(g, [a, b], 0, 900); FX.on(a, "word up", h[0], 1.1, s); FX.on(b, "word up", h[1], 1.1, s); R = K > 3 ? [Math.ceil(K / 2), Math.floor(K / 2)] : [K]; k = 2; y = 128;
    for (r = 0; r < R.length; r++) {
        l = []; W = 0; for (i = 0; i < R[r]; i++) { j = RM.text(w[k + i], { font: "Medium", size: 60, track: -34, color: "#FFFFFF", align: "left", group: g, maxW: 420 }); W += RM.box(j).w; l.push(j); }
        gap = R[r] > 1 ? Math.max(36, Math.min(190, ((r ? 640 : 800) - W) / (R[r] - 1))) : 0; x = -(W + gap * (R[r] - 1)) / 2; for (i = 0; i < R[r]; i++) { RM.place(l[i], "left", x, y); x += RM.box(l[i]).w + gap; FX.on(l[i], "word up", h[k + i], 0.8, s, 0.38); } k += R[r]; y += 106;
    }
    return g;
};

// frame — рамка выделения, как в редакторе: рамка с уголками раскрывается, внутри печатается фраза
FX.frame = function (s) {
    var w = FX.need(s, 1, "короткая фраза, можно в две строки"), h = FX.hits(s, 1), bg = FX.bgOf(s, "#FCFCFC"), col = bg ? s._ink : "#FFFFFF", C = FX.acc(s, "#8E7BF2"), g = RM.group("группа", s.x || 540, s.y || (bg ? 960 : 1150), s.from - 1.2, s.to), t, n, b, W, H, p, i, at = Math.max(s.from, h[0] - 0.4), z = 34, x, y;
    t = RM.text(w[0], { font: "Semibold", size: 118, track: -48, lead: 112, color: col, group: g, shadow: bg ? false : "soft", maxW: 800 }); n = FX.lines(w[0]); b = RM.size(t) / 118; RM.place(t, "center", 0, -(n - 1) * 56 * b + 40 * b); W = RM.box(t).w + 96; H = n * 112 * b + 84;
    p = RM.rect({ w: W, h: H, r: 0, stroke: C, strokeW: 3, x: 0, y: 0, group: g, from: at, to: s.to, name: "рамка" }); for (i = 0; i < 4; i++) RM.addRect(p, z, z, 3, C, (i % 2 ? 1 : -1) * W / 2, (i < 2 ? -1 : 1) * H / 2); FX.pop(p, 0.36); FX.on(t, "char right", h[0], 1, s, 0.35); t.moveBefore(p); return g;
};

// react — перешли и сохрани: фраза, под ней выскакивают значки «переслать», «сохранить», «сердце»
FX.react = function (s) {
    var w = FX.need(s, 1, "от одной до трёх строк"), n = Math.min(3, w.length), h = FX.hits(s, n), g = RM.group("группа", s.x || 540, s.y || 1130, s.from - 1.2, s.to, { breathe: [102.5, 99.5] }), i, l, y, at = typeof s.iconsHit === "number" ? s.iconsHit : h[n - 1] + 0.25, X = [-150, 0, 150], p, z = 1.25, q;
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: "Semibold", size: 98, track: -46, color: "#FFFFFF", group: g, maxW: 860 }); RM.place(l, "center", 0, (i - n + 1) * 90); FX.on(l, "word up", h[i], 1, s, 0.45); } y = 118;
    q = function (o) { o.group = g; o.to = s.to; o.y = y; o.shadow = "soft"; return RM.curve(o); }; at = Math.max(s.from, at);
    p = q({ pts: [[-34 * z, -29 * z], [34 * z, -29 * z], [1 * z, 31 * z], [-8 * z, 1 * z]], closed: true, color: "#FFFFFF", w: 7, x: X[0], from: at, name: "переслать" }); l = p.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); i = new Shape(); i.vertices = [[34 * z, -29 * z], [-8 * z, 1 * z]]; i.closed = false; l.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(i); i = l.addProperty("ADBE Vector Graphic - Stroke"); i.property("ADBE Vector Stroke Color").setValue([1, 1, 1]); i.property("ADBE Vector Stroke Width").setValue(7); FX.pop(p);
    p = q({ pts: [[-24 * z, -31 * z], [24 * z, -31 * z], [24 * z, 31 * z], [0, 12 * z], [-24 * z, 31 * z]], closed: true, fill: "#FFFFFF", color: "#FFFFFF", w: 7, x: X[1], from: at + 0.22, name: "сохранить" }); FX.pop(p);
    p = q({ pts: [[0, 32 * z], [-35 * z, -8 * z], [-17 * z, -29 * z], [0, -17 * z], [17 * z, -29 * z], [35 * z, -8 * z]], tout: [[-9 * z, -8 * z], [0, -12 * z], [8 * z, 0], [2 * z, -5 * z], [10 * z, 0], [0, 14 * z]], tin: [[9 * z, -8 * z], [0, 14 * z], [-10 * z, 0], [-2 * z, -5 * z], [-8 * z, 0], [0, -12 * z]], closed: true, fill: "#FF3040", x: X[2], from: at + 0.44, name: "сердце" }); FX.pop(p); return g;
};

// gift — подарок: строка, под ней картинка того, что отдаёшь, и ещё строка. Всё вместе влетает под наклоном и выпрямляется. file — картинка или запись
FX.gift = function (s) {
    var w = FX.need(s, 2, "строка над картинкой и строка под ней"), h = FX.hits(s, 1), at = Math.max(s.from, h[0] - 0.2), g = RM.group("группа", s.x || 540, s.y || 1230, s.from - 0.2, s.to), q, i, l, W = s.w || 660, H = s.h || 380; if (!s.file) RM.err("сцена " + s.id + " (gift): укажи file, картинку того, что получит человек");
    q = RM.addNull(); RM.mark(q, "связка"); RM.trim(q, at, s.to); q.setParentWithJump(g); RM.P(q, "anchor").setValue([0, 0]); RM.P(q, "pos").setValue([0, 0]); RM.P(q, "scale").setValue([100, 100]);
    RM.rect({ w: W + 6, h: H + 6, r: 24, color: "#FFFFFF", group: q, x: 0, y: 0, from: at, to: s.to, name: "подложка", shadow: "soft" }); RM.media(s.file, { w: W, h: H, r: 22, group: q, from: at, to: s.to, start: s.start || 0, focus: s.focus, name: "картинка" });
    for (i = 0; i < 2; i++) { l = RM.text(w[i], { font: "Semibold", size: 88, track: -44, color: "#FFFFFF", group: q, maxW: 900, from: at, to: s.to }); RM.place(l, "center", 0, i ? H / 2 + 88 : -H / 2 - 34); } RM.press(q, "scale bounce", 0.4); return g;
};
