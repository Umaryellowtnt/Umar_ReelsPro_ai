// effects.jsx — текстовые эффекты с образцов (FX.*). Каждый: слова + время слов → готовая связка в кадре.
// Сцена s: { id, fx, from, to, words:[...], hits:[секунда каждого слова], x, y, accent, ... }.  from/to — границы плана (склейки).
// Числа сняты с готовых роликов (references/). Не подгоняй их на глаз: меняй слова, время и место.
var FX = {};
FX.LEAD = 0.5;                                                                        // анимация стартует за полсекунды ДО слова
FX.GRAD = { green: ["#2B694C", "#0A3600"], orange: ["#FF6900", "#802400"], blue: ["#4B8DFF", "#0B2E8A"], red: ["#E0405A", "#5E0815"], light: ["#FFFAF5", "#D9CDB8"] };
FX.need = function (s, n, what) {
    var w = s.words || []; if (w.length < n) RM.err("сцена " + s.id + " (" + s.fx + "): нужно " + what + ", а слов " + w.length);
    if (!(s.to > s.from)) RM.err("сцена " + s.id + ": to должно быть больше from"); return w;
};
FX.hits = function (s, n) {                                                           // время слов: из плана, а если нет — ровно по сцене
    var h = s.hits || [], i, step = (s.to - s.from) * 0.7 / Math.max(1, n), o = [];
    for (i = 0; i < n; i++) o.push(typeof h[i] === "number" ? h[i] : (i ? o[i - 1] + step : s.from + 0.1));
    return o;
};
FX.on = function (l, btn, hit, dur, s, lead) { RM.trim(l, hit - (lead === undefined ? FX.LEAD : lead), s.to); RM.press(l, btn, dur); return RM.gate(l, s.from); };
FX.hard = function (l, a, b) { return RM.trim(l, a, b); };                            // без анимации: ровно на слове
FX.gbox = function (l) { var b = RM.box(l), p = RM.pos(l), a = RM.P(l, "anchor").value; return { x: p[0] + b.x - a[0], r: p[0] + b.r - a[0], top: p[1] + b.y - a[1], bottom: p[1] + b.b - a[1], w: b.w }; };
FX.bounds = function (L) { var i, b, o = null; for (i = 0; i < L.length; i++) { if (!L[i]) continue; b = FX.gbox(L[i]); if (!o) o = b; else o = { x: Math.min(o.x, b.x), r: Math.max(o.r, b.r), top: Math.min(o.top, b.top), bottom: Math.max(o.bottom, b.bottom) }; } o.w = o.r - o.x; return o; };
// Мелкая строка a садится на строчные буквы крупного слова b. Под ней цифра, заглавная или «б, ё, й, ф» — встаёт выше них, иначе слипнутся
FX.sit = function (a, b, side, x, gap) {
    var B = FX.gbox(b), w = RM.box(a).w, l = side === "left" ? x : x - w, s = String(RM.doc(b).text), u = (B.r - B.x) / Math.max(1, s.length), i, ch, tall = false;
    for (i = 0; i < s.length; i++) { ch = s.charAt(i); if ((ch !== ch.toLowerCase() || "0123456789\u0431\u0451\u0439\u0444bdfhkltij%\u20BD$?!&/|()[]{}\u00AB\u00BB\"'".indexOf(ch) >= 0) && B.x + (i + 1.15) * u > l && B.x + (i - 0.15) * u < l + w) tall = true; }
    RM.place(a, side, x, (tall ? Math.min(B.top, RM.xTop(b)) : RM.xTop(b)) - gap); return tall;
};
FX.shift = function (L, dx, dy) { var i, p; for (i = 0; i < L.length; i++) if (L[i]) { p = RM.P(L[i], "pos"); p.setValue([p.value[0] + dx, p.value[1] + (dy || 0)]); } };
FX.middle = function (g, L, cx, maxW) {                                               // связку — по центру кадра; шире рабочей зоны — уменьшаем всю целиком
    var b = FX.bounds(L), k, v; FX.shift(L, (cx || 0) - (b.x + b.r) / 2);
    if (b.w > (maxW || 920)) { k = (maxW || 920) / b.w; v = RM.P(g, "scale").value; RM.P(g, "scale").setValue([v[0] * k, v[1] * k]); }
    return b;
};
FX.outline = function (l, color, w) {                                                 // тонкая светлая обводка поверх градиента
    if (/^Inter/.test(RM.F.main.id)) return null;                                     // у замены буквы сложены из частей: обводка покажет швы внутри букв
    var d2 = l.duplicate(), D = d2.property("ADBE Text Properties").property("ADBE Text Document"), d = D.value, E = d2.property("ADBE Effect Parade"), i;
    d.applyFill = false; d.applyStroke = true; d.strokeColor = RM.hex(color || "#FFFFFF"); d.strokeWidth = w || 1; D.setValue(d);
    for (i = E.numProperties; i >= 1; i--) E.property(i).remove(); d2.name = l.name + " · контур"; d2.comment = l.comment; return d2;
};
FX.cap = function (t) { t = String(t); return RM.F.script ? t.charAt(0).toUpperCase() + t.substr(1) : t; };   // рукописное слово — с большой буквы, иначе «ч» читается как «r»
FX.accent = function (l, name) { var g = FX.GRAD[name] || (name ? [name, name] : null); if (g) RM.gradient(l, g[0], g[1], [-0.24, 0.8], [1.6, 0.8]); return l; };
// Тон ролика: плашки, стикеры и цветной фон одного оттенка (accent в reel.json). Красный — как на образце r07
FX.DEEP = {
    red: { plate: "#A80000", glow: "#FF1010", tag: "#6E0D1F", dark: "#3D0813", bg: "#450916" }, wine: { plate: "#8E1230", glow: "#E0305A", tag: "#6E0D1F", dark: "#3D0813", bg: "#450916" },
    orange: { plate: "#D94A00", glow: "#FF6A13", tag: "#B23F00", dark: "#3A1705", bg: "#4B1E06" }, coral: { plate: "#B8482A", glow: "#F07850", tag: "#8F3520", dark: "#38150C", bg: "#471B10" },
    green: { plate: "#0F6B45", glow: "#25C481", tag: "#14543A", dark: "#0A2A1E", bg: "#0D3527" }, blue: { plate: "#0A55C8", glow: "#2F8BFF", tag: "#0B3F92", dark: "#081E45", bg: "#0A2757" },
    light: { plate: "#8A6A3E", glow: "#F2D7A6", tag: "#6B5230", dark: "#2A2015", bg: "#33281B" }, peach: { plate: "#A8603C", glow: "#FFC4A0", tag: "#7E4529", dark: "#321C11", bg: "#3E2417" }
};
FX.tone = function (s) { return FX.DEEP[s.tone] || FX.DEEP[s.accent] || FX.DEEP.red; };
FX.sticker = function (g, text, x, y, at, s, rot) {                                   // стикер «#1» в тон ролика
    var p = RM.rect({ w: 40 + String(text).length * 13, h: 54, r: 9, color: FX.tone(s).tag, x: x, y: y, group: g, from: at, to: s.to, name: "стикер", shadow: "small" }), t, b;
    t = RM.text(text, { font: "Bold", size: 36, track: -40, color: "#FFFFFF", group: p, y: 13, from: at, to: s.to, shadow: false }); b = RM.box(t); RM.P(t, "pos").setValue([-(b.x + b.w / 2), 13]);
    RM.P(p, "rot").setValue(rot || 0); RM.press(p, "scale bounce", 0.36); return p;
};

// ═════════ СПОКОЙНЫЙ СТИЛЬ (образец r08) ═════════

// Рукописные буквы размашистые: у «Т, К, М» широкая перекладина, у «б, в» хвост вверх, у «р, у, з» — вниз. Мелкие строки их обходят, а не ложатся сверху.
// Замеры в долях кегля от начала буквы: [слева, справа, насколько далеко от строки]. NOTCH — заглавные, у которых справа сверху пусто
FX.NOTCH = { "\u0418": 0.74, "\u0423": 0.76, "\u0426": 0.74, "\u0427": 0.73, "\u0428": 0.74, "\u0429": 0.74, "U": 0.74, "Y": 0.76, "Q": 0.74 };
FX.UP = { "\u0431": [0.17, 0.6, 0.83], "\u0432": [0.23, 0.67, 0.83], "\u0434": [0.05, 0.41, 0.72], "b": [0.23, 0.39, 0.63], "d": [0.42, 0.56, 0.63], "f": [0.21, 0.36, 0.63], "h": [0.22, 0.35, 0.62], "k": [0.22, 0.37, 0.62], "l": [0.19, 0.34, 0.63], "t": [0.19, 0.32, 0.6] };
FX.DOWN = { "\u0440": [-0.15, 0.02, 0.27], "\u0443": [-0.17, 0.22, 0.32], "\u0437": [-0.2, 0.21, 0.31], "\u0444": [0.03, 0.2, 0.27], "\u0446": [0.08, 0.31, 0.21], "\u0449": [0.27, 0.49, 0.21], "\u0434": [-0.11, 0.28, 0.32],
    "g": [-0.11, 0.29, 0.32], "j": [-0.4, 0, 0.32], "p": [-0.15, 0.02, 0.27], "q": [0.09, 0.21, 0.29], "y": [-0.17, 0.22, 0.32], "z": [-0.19, 0.21, 0.31], "f": [-0.12, 0.1, 0.35],
    "\u0417": [0.04, 0.89, 0.4], "\u0423": [0.21, 1.12, 0.4], "\u0426": [0.36, 1.24, 0.4], "\u0429": [0.65, 1.53, 0.4], "Y": [0.21, 1.12, 0.4], "G": [0, 0.84, 0.38], "J": [0, 0.8, 0.38],
    "\u041A": [0.97, 1.45, 0.18], "K": [0.97, 1.45, 0.18], "L": [0.73, 0.87, 0.31], "Z": [0.42, 1, 0.21] };
FX.swash = function (b) {                                                             // где у слова размах: cap — правый край заглавной, up и down — хвосты [слева, справа, высота], от левого края слова
    var s = String(RM.doc(b).text), e = RM.size(b), B = RM.box(b), q = b.duplicate(), D = q.property("ADBE Text Properties").property("ADBE Text Document"), out = { cap: 0, up: [], down: [] }, i, ch, o, up = /^GreatVibes/.test(RM.F.script.ps);
    function box(t) { var d = D.value; d.text = t; D.setValue(d); return RM.box(q); }
    function add(L, v) { if (v) L.push([o + v[0] * e, o + v[1] * e, v[2] * e]); }
    ch = s.charAt(0); if (ch !== ch.toLowerCase()) out.cap = FX.NOTCH[ch] ? FX.NOTCH[ch] * e : box(ch).w;
    for (i = 0; i < s.length; i++) { ch = s.charAt(i); if (!FX.UP[ch] && !FX.DOWN[ch]) continue; o = (i ? B.r - box(s.substr(i)).r : 0) - B.x; if (ch !== "\u0434" || up) add(out.up, FX.UP[ch]); if (ch !== "\u0434" || !up) add(out.down, FX.DOWN[ch]); }   // «д» у этих двух шрифтов смотрит в разные стороны
    q.remove(); return out;
};
// ladder — лесенка: мелкая строка, рукописное слово, слово курсивом, тонкая строка
FX.ladder = function (s) {
    var w = FX.need(s, 3, "строка, рукописное слово, слово курсивом и (можно) тонкая строка"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1112, s.from - 1.2, s.to, { breathe: [103.5, 99.5] }), W, B, k, e, q, a, b, c, d, L, i, n, t, wa, wc, x, y, X, Y;
    b = RM.text(FX.cap(w[1]), { font: "script", size: 209, align: "left", group: g, maxW: 800 }); e = RM.size(b); k = e / (209 * RM.font("script").k); B = RM.box(b); W = B.w;
    a = RM.text(w[0], { font: "Regular", size: 60, track: 20, align: "left", group: g }); c = RM.text(w[2], { font: "MediumItalic", size: 81, track: -48, align: "left", group: g });
    q = RM.F.script ? FX.swash(b) : { cap: 0, up: [], down: [] }; wa = RM.box(a).w; wc = RM.box(c).w; x = Math.max(0.385 * W, q.cap + 0.1 * e); y = -115 * k; X = 0.58 * W; Y = 54 * k;
    if (x + wa > W + 0.3 * wa && x > 0.385 * W) { x = 0.3 * W; y = B.y - 16; }                       // слово короткое, а заглавная широкая: строка встаёт над ним
    for (i = 0; i < q.up.length; i++) { t = q.up[i]; if (t[0] < x + wa + 8 && t[1] > x - 8) y = Math.min(y, -t[2] - 14); }
    for (n = 0; n < 3; n++) for (i = 0; i < q.down.length; i++) { t = q.down[i]; if (t[0] < X + wc && t[1] > X - 6 && t[1] + 10 - X < 0.4 * e) X = Math.max(X, t[1] + 10); }
    for (i = 0; i < q.down.length; i++) { t = q.down[i]; if (t[0] < X + wc && t[1] > X) Y = Math.max(Y, t[2] + 47); }
    RM.place(b, "left", 0, 28); RM.place(a, "left", x, 28 + y); RM.place(c, "left", X, 28 + Y); L = [a, b, c];
    if (w[3]) { d = RM.text(w[3], { font: "Light", size: 46, track: -10, align: "left", group: g, opacity: 85 }); RM.place(d, "left", X + 21, 28 + Y + 65); L.push(d); }
    FX.middle(g, L, 0, 900);
    FX.on(b, "char left", h[1], 1.4, s); FX.on(a, "word up", h[0], 1.3, s, 0.6); FX.on(c, "word up", h[2], 1.3, s); if (d) FX.on(d, "word up", h[3], 1.15, s);
    return g;
};

// rule — три строки наступают друг на друга, последняя крупная с градиентом; сбоку меняется мелкое слово
FX.rule = function (s) {
    var w = FX.need(s, 3, "три слова: спокойное, главное, самое крупное"), h = FX.hits(s, 3), sm = s.small || [], sh = s.smallHits || [], g = RM.group("группа", s.x || 540, s.y || 1219, s.from - 1.2, s.to), a, b, c, L, o, i, t, k, end, B, X;
    a = RM.text(w[0], { font: "Semibold", size: 88, track: -50, color: "white", align: "left", group: g, shadow: "tight", y: -119 });
    b = RM.text(w[1], { font: "BoldItalic", size: 139, track: -55, color: "white", align: "left", group: g, shadow: "tight", y: -30, maxW: 820 });
    c = RM.text(w[2], { font: "BoldItalic", size: 177, track: -63, color: "white", align: "left", group: g, shadow: "tight", y: 59, maxW: 800 });
    RM.place(c, "left", 0); RM.place(a, "left", 82); RM.place(b, "left", 105); k = RM.size(c) / (177 * RM.font("BoldItalic").k); if (k < 1) RM.P(c, "pos").setValue([RM.P(c, "pos").value[0], 59 - 30 * (1 - k)]);
    L = [a, b, c]; B = FX.gbox(c); X = B.r + 2;
    for (i = 0; i < sm.length; i++) { t = RM.text(sm[i], { font: "Medium", size: 52, track: -20, color: "white", align: "left", group: g, shadow: "tight", y: 23 }); RM.place(t, "left", X); if (FX.gbox(t).r > Math.max(FX.gbox(b).r, B.r) + 60) RM.place(t, "right", Math.max(FX.gbox(b).r, B.r), 59 + 62); L.push(t); }
    FX.middle(g, L, 0, 930);
    FX.on(a, "word up", h[0], 1.15, s); FX.on(b, "word up", h[1], 1.64, s); FX.accent(c, s.accent || "green"); FX.on(c, "word up", h[2], 0.9, s); o = FX.outline(c, "#FFFFFF", 1);
    for (i = 0; i < sm.length; i++) {
        t = L[3 + i]; var at = typeof sh[i] === "number" ? sh[i] : h[1] - 0.1 + i * 1.05; end = i < sm.length - 1 ? (typeof sh[i + 1] === "number" ? sh[i + 1] : at + 1.05) - FX.LEAD + 0.4 : s.to;
        RM.trim(t, at - FX.LEAD, end); if (i < sm.length - 1) RM.press(t, "word left", Math.min(1, (end - at + FX.LEAD) * 0.62), "out"); RM.press(t, "word left", 1); RM.gate(t, s.from);
    }
    return g;
};

// number — крупная цифра и строка под ней, строки сменяют друг друга
FX.number = function (s) {
    var w = FX.need(s, 2, "число и строка под ним"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1222, s.from - 1.2, s.to), n, i, t, end, a;
    n = RM.text(w[0], { font: "Medium", size: 201, track: -60, group: g, maxW: 860 }); RM.place(n, "center", 0, 0); RM.gradient(n, "#FFFAF5", s.accent ? FX.GRAD[s.accent][1] : "#4D3300", [0.15, -0.1], [1.37, 4.03]); FX.on(n, "char up", h[0], 1.1, s, 0.6);
    for (i = 1; i < w.length; i++) {
        t = RM.text(w[i], { font: "Medium", size: 54, track: -30, group: g, maxW: 860 }); RM.place(t, "center", 0, 78); a = h[i] - FX.LEAD; end = i < w.length - 1 ? Math.max(a + 0.7, h[i + 1] - FX.LEAD + 0.17) : s.to;
        RM.trim(t, a, end); if (i < w.length - 1) RM.press(t, "word left", Math.min(1, (end - a) * 0.75), "out"); RM.press(t, "word left", i < w.length - 1 ? Math.min(1, (end - a) * 0.52) : 1); RM.gate(t, s.from);
    }
    return g;
};

// shout — одно слово во всю грудь, под ним мелкое вразрядку
FX.shout = function (s) {
    var w = FX.need(s, 1, "главное слово"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1222, s.from - 1.2, s.to), a, b; if (w[1] && h[1] < h[0]) h = [h[1], h[1] + 0.4];   // мелкое прозвучало раньше: главное всё равно встаёт первым
    a = RM.text(w[0], { font: "BoldItalic", size: 168, track: -55, group: g, maxW: 860 }); RM.place(a, "center", 0, 0); if (s.accent) FX.accent(a, s.accent); FX.on(a, "word up", h[0], 1.2, s);
    if (w[1]) { b = RM.spaces(RM.text(w[1], { font: "Medium", size: 68, track: 285, group: g, maxW: 760 }), 40); RM.place(b, "center", 0, 111); FX.on(b, "1by1", h[1], 0.6, s, 0.25); }
    RM.P(g, "rot").setValue(-1.4); return g;
};

// spaced — тихая строка вразрядку поверх живой вставки
FX.spaced = function (s) {
    var w = FX.need(s, 1, "короткая строка"), h = FX.hits(s, 1), g = RM.group("группа", s.x || 540, s.y || 985, s.from - 0.5, s.to), a = RM.text(w[0], { font: "Medium", size: s.size || 50, track: 260, group: g, maxW: 860 });
    RM.place(a, "center", 0, 0); FX.on(a, "1by1", Math.max(h[0], s.from), Math.min(1.2, (s.to - s.from) * 1.2), s, 0.5); return g;
};

// repeat — одно слово повторяется ступеньками, старые копии гаснут
FX.repeat = function (s) {
    var w = FX.need(s, 1, "слово"), h = s.hits && s.hits.length > 1 ? s.hits : [s.from, s.from + 0.24, s.from + 0.44, s.from + 0.67], g = RM.group("группа", s.x || 540, s.y || 1000, s.from - 0.2, s.to), i, l, n = h.length;
    for (i = 0; i < n; i++) {
        l = RM.text(w[0], { font: "Medium", size: 84, track: -48, group: g }); RM.place(l, "center", (i - (n - 1) / 2) * 46, (i - (n - 1) / 2) * 62); FX.hard(l, h[i], s.to);
        RM.P(l, "op").expression = "h = [" + h.join(", ") + "]; o = [100, 56, 39, 22, 12]; n = 0; for (i = 0; i < h.length; i++) if (time >= h[i] - 0.001) n = i; o[Math.max(0, Math.min(4, n - " + i + "))];";
    }
    return g;
};

// card — светлая карточка на весь кадр, тёмный текст
FX.card = function (s) {
    var w = FX.need(s, 1, "одна-три строки"), h = FX.hits(s, w.length), bg = RM.card(s.bg || "paper", s.from, s.to), g = RM.group("группа", 540, s.y || 960, s.from - 1.2, s.to), i, l, n = w.length;
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: "Semibold", size: s.size || 68, track: -30, color: s.color || "dark", group: g, shadow: false, maxW: 900 }); RM.place(l, "center", 0, 24 + (i - (n - 1) / 2) * 84); FX.on(l, "word up", h[i], 1.2, s, i ? 0.5 : 0.62); }
    return g;
};

// widget — белая карточка-виджет: счётчик растёт, столбики поднимаются, карточка мягко наклоняется
FX.widget = function (s) {
    var w = FX.need(s, 1, "заголовок над карточкой"), v = s.value || 20, unit = s.unit === undefined ? " \u0447" : s.unit, n = Math.min(24, Math.max(5, s.bars || v)), a = s.from, bg, g, c, t, i, ex, step, bw, y0 = 1000, root, gr, vv, r, f, L = [], grow;
    bg = RM.card(s.bg || "paper", a, s.to); g = RM.group("группа 3D", 540, y0, a, s.to, { "float": false, scale: 1.16 });
    c = RM.rect({ w: 700, h: 470, r: 62, color: "#FFFFFF", group: g, from: a, to: s.to, name: "карточка", shadow: "soft" }); L.push(c);
    r = RM.rect({ w: 62, h: 62, r: 15, color: s.iconBg || "#00005B", x: -270, y: -165, group: g, from: a, to: s.to, name: "иконка" }); L.push(r);
    t = RM.text(s.icon || "Ae", { font: "Semibold", size: 32, track: -20, color: s.iconColor || "#9999FF", group: g, shadow: false, from: a, to: s.to, name: "иконка буквы" }); RM.place(t, "center", -270, -154); L.push(t);
    t = RM.text(s.title || "After Effects", { font: "Semibold", size: 40, track: -20, color: "ink", align: "left", group: g, shadow: false, from: a, to: s.to, name: "название" }); RM.place(t, "left", -222, -151); L.push(t);
    t = RM.text(s.period || "\u0437\u0430 \u043C\u0435\u0441\u044F\u0446", { font: "Regular", size: 32, track: -10, color: "grey", align: "right", group: g, shadow: false, from: a, to: s.to, name: "период" }); RM.place(t, "right", 302, -153); L.push(t);
    t = RM.text(v + unit, { font: "Semibold", size: 104, track: -40, color: "ink", align: "left", group: g, shadow: false, from: a, to: s.to, name: "счётчик" }); RM.place(t, "left", -300, -30); L.push(t);
    step = 612 / n; bw = Math.min(40, step * 0.62); grow = Math.min(0.034, (s.to - a - 0.7) / n);
    t.property("ADBE Text Properties").property("ADBE Text Document").expression = "v = Math.round(linear(time, " + (a + 0.15).toFixed(3) + ", " + (a + Math.max(0.8, grow * n + 0.15)).toFixed(3) + ", 0, " + v + ")); v + \"" + String(unit).replace(/"/g, "") + "\";";
    r = RM.comp.layers.addShape(); RM.mark(r, "столбики"); r.setParentWithJump(g); RM.P(r, "pos").setValue([0, 0]); RM.P(r, "scale").setValue([100, 100]); RM.trim(r, a, s.to); L.push(r); root = r.property("ADBE Root Vectors Group");
    for (i = 0; i < n; i++) {
        gr = root.addProperty("ADBE Vector Group"); gr.name = String(i + 1); vv = gr.property("ADBE Vectors Group"); f = vv.addProperty("ADBE Vector Shape - Rect"); f.property("ADBE Vector Rect Roundness").setValue(6);
        ex = "h = ease(time, " + (a + 0.25 + i * grow).toFixed(3) + ", " + (a + 0.6 + i * grow).toFixed(3) + ", 0.01, 120); ";
        f.property("ADBE Vector Rect Size").expression = ex + "[" + bw.toFixed(1) + ", h];"; f.property("ADBE Vector Rect Position").expression = ex + "[" + (-306 + step * (i + 0.5)).toFixed(1) + ", 150 - h / 2];";
        f = vv.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(RM.hex(s.barColor || "blue"));
    }
    t = RM.text(s.foot || "", { font: "Regular", size: 28, track: -8, color: "grey", align: "left", group: g, shadow: false, from: a, to: s.to, name: "подпись" }); if (s.foot) { RM.place(t, "left", -300, 200); L.push(t); } else t.remove();
    t = RM.text(w[0], { font: "Semibold", size: 68, track: -35, color: s.color || "dark", group: g, shadow: false, name: "заголовок", maxW: 860 }); RM.place(t, "center", 0, -290); FX.on(t, "word up", FX.hits(s, 1)[0], 1.1, s, 0.3); L.push(t);
    RM.tilt(g, L, [-28, 27, 9], a, Math.min(s.to, a + 1.25));
    RM.rise3(g, a, 120, 0.5); return g;
};

// subs — субтитры: 1–3 слова на экране, стоят ровно, меняются на слове. words — куски, hits — их начало
FX.subs = function (s) {
    var w = FX.need(s, 1, "куски субтитров"), h = FX.hits(s, w.length), i, l, out = [], y = s.y || (s.insert ? 985 : 1062);
    for (i = 0; i < w.length; i++) {
        if (!w[i]) continue; l = RM.text(w[i], { font: "Semibold", size: s.size || 58, track: -40, color: s.color || "cream", shadow: s.color ? false : "soft", maxW: 900, name: "суб " + w[i] }); RM.P(l, "pos").setValue(RM.pt(s.x || 540, y));
        FX.hard(l, Math.max(s.from, h[i]), i < w.length - 1 ? h[i + 1] : s.to); out.push(l);
    }
    return out;
};

// around — слова вокруг человека (до 11), в центре число или ничего
FX.around = function (s) {
    var w = FX.need(s, 3, "от трёх до одиннадцати коротких слов"), h = FX.hits({ from: s.from, to: s.from + Math.min(2, (s.to - s.from) * 0.6), hits: s.hits }, w.length), i, l, n, p,
        P = [[94, 263, "left", "char up"], [540, 263, "center", "char down"], [986, 263, "right", "char right"], [94, 503, "left", "char down"], [986, 503, "right", "1by1"], [94, 743, "left", "char up"], [986, 743, "right", "word up"], [94, 1223, "left", "char left"], [986, 1223, "right", "word left"], [94, 1423, "left", "word down"], [986, 1423, "right", "word right"]],
        O = { 3: [0, 1, 2], 4: [0, 2, 5, 6], 5: [0, 1, 2, 5, 6], 6: [0, 2, 3, 4, 7, 8], 7: [0, 1, 2, 3, 4, 7, 8], 8: [0, 2, 3, 4, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8], 10: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10], 11: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }[Math.min(11, w.length)], g = RM.group("группа", 540, 960, s.from - 1.2, s.to), hold = s.to - s.from;
    for (i = 0; i < Math.min(11, w.length); i++) {
        p = P[O[i]]; l = RM.text(w[i], { font: "Medium", size: 34, color: "#FFFFFF", align: p[2], group: g, shadow: "small", maxW: 330 }); RM.place(l, p[2], p[0] - 540, p[1] - 960 + 12);
        RM.trim(l, h[i] - 0.4, s.to); if (hold > 2.6) RM.press(l, p[3], 1.2, "out"); RM.press(l, p[3], Math.min(2, hold * 0.5)); RM.gate(l, s.from);
    }
    if (s.number) { n = RM.text(s.number, { font: "Semibold", size: 198, track: -60, color: "cream", group: g, maxW: 620 }); RM.place(n, "center", 0, 110); (s.accent ? FX.live : FX.accent)(n, s.accent || "orange"); RM.trim(n, (s.numberHit || s.from + 0.4) - FX.LEAD, s.to); RM.press(n, "char left", 1.1); RM.gate(n, s.from); }
    return g;
};

// plate — плашка с рамкой выделения, как объект в монтажной программе. kind: bad (красная), good (зелёная), blue, white
FX.plate = function (s) {
    var w = FX.need(s, 1, "текст плашки"), h = FX.hits(s, w.length), C = { bad: ["#6B0A1C", "#FCFCFC"], good: ["#1F6B53", "#FCFCFC"], blue: ["#0A84FF", "#FFFFFF"], white: ["#FFFFFF", "#1C1C1E"] }[s.kind || "bad"], g = RM.group("группа 3D", s.x || 540, s.y || 1420, s.from - 1.2, s.to), t, b, p, f, i, hx, hy, W, H = 148, L, at = Math.max(s.from, h[0] - 0.4);
    t = RM.text(w[0], { font: "Medium", size: 76, track: -45, color: C[1], group: g, shadow: false, maxW: 800 }); RM.place(t, "center", 0, 27); b = RM.box(t); W = b.w + 100;
    p = RM.rect({ w: W, h: H, r: 26, color: C[0], group: g, from: at, to: s.to, name: "плашка", shadow: "soft" }); p.moveAfter(t); L = [t, p]; RM.trim(t, at + 0.1, s.to); RM.press(t, "word up", 0.9);
    if (s.frame !== false && (s.kind || "bad") !== "white") {
        f = RM.rect({ w: W + 64, h: H + 62, stroke: "#FFFFFF", strokeW: 3, group: g, from: Math.max(at + 0.35, s.from), to: s.to, name: "рамка выделения" });
        for (hx = -1; hx <= 1; hx++) for (hy = -1; hy <= 1; hy++) if (hx || hy) RM.addRect(f, 19, 19, 3, "#FFFFFF", hx * (W + 64) / 2, hy * (H + 62) / 2);
        L.push(f);
    }
    if (s.tilt !== false && (s.kind || "bad") !== "white") RM.tilt(g, L, [0, -8, -1.2]);
    if ((s.kind || "bad") === "white") RM.fade(p, p.inPoint, 0.3); else RM.press(p, "scale bounce", 0.3); return g;
};

// cta — призыв: две строки, между ними можно оставить место под предмет (gap)
FX.cta = function (s) {
    var w = FX.need(s, 1, "призыв"), h = FX.hits(s, w.length), gap = s.gap || 0, g = RM.group("группа", s.x || 540, s.y || (gap ? 1216 : 1100), s.from - 1.2, s.to), i, l, n = w.length;
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: "Semibold", size: 68, track: -36, group: g, maxW: 900 }); RM.place(l, "center", 0, 22 + (i - (n - 1) / 2) * (gap || 86)); FX.on(l, "word up", h[i], 1.3, s); }
    return g;
};

// ═════════ ДИНАМИЧНЫЙ СТИЛЬ (образцы r07 и r05) ═════════

// hook — первый кадр: огромное слово, две мелкие строки курсивом и красная светящаяся плашка
FX.hook = function (s) {
    var w = FX.need(s, 2, "мелкая строка, огромное слово, (можно) вторая мелкая и слово для плашки"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1130, s.from - 1.2, s.to, { breathe: [106, 98] }), a, b, c, p, t, B, k, D, x, L;
    b = RM.text(w[1], { font: "BoldItalic", size: 240, track: -62, color: "#FFFFFF", group: g, shadow: "dyn" }); D = RM.box(b).w; if (D > 820 || D < 640) RM.setSize(b, RM.size(b) * Math.min(1.25, 820 / D)); RM.place(b, "center", 0, 44); B = FX.gbox(b);
    a = RM.text(w[0], { font: "MediumItalic", size: 74, track: -60, color: "#FFFFFF", align: "left", group: g, shadow: "dyn", maxW: 640 }); FX.sit(a, b, "left", B.x + 0.19 * (B.r - B.x), 16);
    if (w[2]) { c = RM.text(w[2], { font: "MediumItalic", size: 74, track: -60, color: "#FFFFFF", align: "right", group: g, shadow: "dyn", maxW: 640 }); RM.place(c, "right", B.r - 45, 44 + 64); }
    FX.on(b, "word up", h[1], 1.9, s, 0.55); FX.on(a, "word up", h[0], 2.0, s, 0.7); if (c) FX.on(c, "word up", h[2], 2.1, s, 0.6);
    if (w[3]) {
        t = RM.text(String(w[3]).toUpperCase(), { font: "MediumItalic", size: 44, track: -50, color: "#FFFFFF", group: g, shadow: false }); D = RM.box(t).w;
        p = RM.rect({ w: D + 74, h: 76, r: 3, color: FX.tone(s).plate, x: 0, y: 252, group: g, from: Math.max(h[3] - 0.12, s.from), to: s.to, name: "плашка" }); RM.glow(p, FX.tone(s).glow, 85); RM.P(p, "rot").setValue(-1);
        t.setParentWithJump(p); RM.P(t, "pos").setValue([0, 0]); RM.place(t, "center", 0, 15); t.moveBefore(p); RM.trim(t, p.inPoint, s.to); RM.press(p, "scale bounce", 0.36);
    }
    return g;
};

// pills — цветные плашки падают стопкой на каждое слово (до 6)
FX.pills = function (s) {
    var w = FX.need(s, 2, "от двух до шести слов"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1150, s.from - 0.5, s.to, { breathe: [98.5, 102] }), i, p, t, W, q, n = Math.min(6, w.length), L = [],
        S = [["#F799A3", "#54081A", -14, 4, -4.4], ["#3370F2", "#081A54", 92, 84, 2.9], ["#1AA8EB", "#05304A", -156, 114, -7.8], ["#FA7A38", "#5C1F05", -34, -69, 2.9], ["#F04724", "#570A03", 176, -112, 13.8], ["#F5B324", "#543605", -64, -146, -11]], Z = [2, 0, 1, 4, 3, 5], M = [[FX.acc(s), FX.ink(FX.acc(s))], ["#FFFFFF", "#1C1C1E"], ["#1C1C1E", "#FFFFFF"]];
    for (i = 0; i < n; i++) {
        q = S[i]; if (s.mono) { q[0] = M[i % 3][0]; q[1] = M[i % 3][1]; } t = RM.text(w[i], { font: "Medium", size: 78, track: -30, color: q[1], group: g, shadow: false, maxW: 560 }); W = RM.box(t).w;
        p = RM.rect({ w: W + 124, h: 94, r: 26, color: q[0], x: q[2], y: q[3], group: g, from: Math.max(s.from, h[i] - 0.05), to: s.to, name: "плашка " + w[i], shadow: "small" }); RM.P(p, "rot").setValue(q[4]);
        t.setParentWithJump(p); RM.P(t, "pos").setValue([0, 0]); RM.P(t, "rot").setValue(0); RM.place(t, "center", 0, 27); RM.trim(t, p.inPoint, s.to); RM.press(p, "scale bounce", 0.4); L[i] = [t, p];
    }
    for (i = Z.length - 1; i >= 0; i--) if (L[Z[i]]) { L[Z[i]][1].moveToBeginning(); L[Z[i]][0].moveToBeginning(); }
    return g;
};

// brackets — слово в квадратных скобках, номер-стикер и две строки, последнее слово жирное
FX.brackets = function (s) {
    var w = FX.need(s, 2, "слово и одна-две строки"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1080, s.from - 1.2, s.to), a = RM.span(RM.text("[" + w[0] + "]", { font: "LightItalic", size: 128, track: -60, color: "#FFFFFF", align: "left", group: g, shadow: "dyn", maxW: 800 }), 1, w[0].length + 1, "Bold"), L = [a], i, k, x, t, parts, lastBold, list = [], b;
    RM.place(a, "left", 0, -40);
    for (i = 1; i < w.length; i++) {
        parts = String(w[i]).split(" "); lastBold = i === w.length - 1 && s.bold !== false ? parts.pop() : null; x = 8;
        if (parts.length) { t = RM.text(parts.join(" "), { font: "Regular", size: 45, track: -30, color: "#FFFFFF", align: "left", group: g, shadow: "small" }); RM.place(t, "left", x, 40 + (i - 1) * 56); x = FX.gbox(t).r + 11; L.push(t); list.push([t, h[i]]); }
        if (lastBold) { t = RM.text(lastBold, { font: "Bold", size: 45, track: -30, color: "#FFFFFF", align: "left", group: g, shadow: "small" }); RM.place(t, "left", x, 40 + (i - 1) * 56); L.push(t); list.push([t, h[i] + 0.35]); }
    }
    FX.middle(g, L, 0, 900); b = FX.gbox(a); FX.on(a, "char up", h[0], 1.05, s); for (i = 0; i < list.length; i++) FX.on(list[i][0], "word up", list[i][1], 1.3, s, 0.45);
    if (s.num) FX.sticker(g, "#" + s.num, b.x + (b.r - b.x) * 0.45, -20, Math.max(s.from, h[0] - 0.1), s, -6); return g;
};

// stairs — три слова ступеньками вниз справа налево, появляются жёстко на слове
FX.stairs = function (s) {
    var w = FX.need(s, 2, "два-три слова"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1100, s.from - 0.2, s.to, { breathe: [99, 103] }), i, l, n = Math.min(3, w.length), L = [], b, k = 1;
    for (i = 0; i < n; i++) { l = RM.text(w[i], { font: "BoldItalic", size: 148, track: -55, color: "#FFFFFF", group: g, shadow: "dyn", maxW: 560 }); RM.place(l, "center", ((n - 1) / 2 - i) * 196, 50 + (i - (n - 1) / 2) * 168); FX.hard(l, Math.max(s.from, h[i]), s.to); L.push(l); }
    FX.middle(g, L, 0, 940); return g;
};

// double — два слова на тёмных плашках друг под другом, стикер-номер и мелкая строка
FX.double = function (s) {
    var w = FX.need(s, 2, "два слова и (можно) мелкая строка"), h = FX.hits(s, w.length), g = RM.group("группа", s.x || 540, s.y || 1070, s.from - 1.2, s.to), i, t, b, p, L = [], P = [], all = [];
    for (i = 0; i < 2; i++) { t = RM.text(w[i], { font: "Medium", size: 113, track: -58, color: "#FFFFFF", align: "left", group: g, shadow: false, maxW: 780 }); RM.place(t, "left", 0, -52 + i * 106); L.push(t); }
    if (w[2]) { t = RM.text(w[2], { font: "Regular", size: 40, track: -30, color: "#FFFFFF", align: "left", group: g, shadow: "small", maxW: 780 }); RM.place(t, "left", 0, 130); L.push(t); }
    FX.middle(g, L, s.num ? 28 : 0, 860);
    for (i = 0; i < 2; i++) { b = FX.gbox(L[i]); p = RM.rect({ w: b.w + 28, h: 104, color: FX.tone(s).dark, opacity: 86, x: (b.x + b.r) / 2 + 2, y: RM.P(L[i], "pos").value[1] - 37, group: g, from: Math.max(s.from, h[i] - 0.45), to: s.to, name: "плашка " + (i + 1) }); p.moveAfter(L[0]); P.push(p); }
    for (i = 0; i < 2; i++) { FX.on(L[i], i ? "char left" : "char up", h[i], i ? 1.6 : 0.9, s, 0.27); RM.press(P[i], "scale bounce", 0.33); }
    if (L[2]) FX.on(L[2], "word up", h[2], 0.8, s, 0.4); if (s.num) FX.sticker(g, "#" + s.num, FX.gbox(L[0]).x - 54, 0, Math.max(s.from, h[0] - 0.25), s, 7);
    return g;
};

// pair — мелкое слово курсивом сидит на крупном, рядом стикер-номер
FX.pair = function (s) {
    var w = FX.need(s, 2, "мелкое слово и крупное"), h = FX.hits(s, 2), g = RM.group("группа", s.x || 540, s.y || 1050, s.from - 1.2, s.to), a, b, B, L;
    b = RM.text(w[1], { font: "BoldItalic", size: 178, track: -55, color: "#FFFFFF", group: g, shadow: "dyn", maxW: 800 }); RM.place(b, "center", 0, 52); B = FX.gbox(b);
    a = RM.text(w[0], { font: "BoldItalic", size: 80, track: -58, color: "#FFFFFF", align: "right", group: g, shadow: "dyn", maxW: 520 }); FX.sit(a, b, "right", B.r - 32, 24); L = [a, b]; FX.middle(g, L, s.num ? 16 : 0, 860); if (s.accent) FX.accent(b, s.accent); B = FX.gbox(b);
    FX.on(b, "word left", h[1], 1.9, s); FX.on(a, "char down", h[0], 1.3, s); if (s.num) FX.sticker(g, "#" + s.num, B.x - 6, 0, Math.max(s.from, h[0] - 0.15), s, 6); return g;
};

// phrase — фраза собирается на цветном фоне: новое слово жирное, прошлые обычные
FX.phrase = function (s) {
    var w = FX.need(s, 2, "куски фразы по порядку"), h = FX.hits(s, w.length), bg = RM.card(s.bg || FX.tone(s).bg, s.from, s.to), g = RM.group("группа", 540, s.y || 970, s.from - 0.1, s.to, { breathe: [106, 122], "float": false }), i, a, b, wa, wb, x, gap = 14, end;
    for (i = 0; i < w.length; i++) {
        end = i < w.length - 1 ? h[i + 1] : s.to; b = RM.text(w[i], { font: "Bold", size: 50, track: -30, color: s.color || "#FFFFFF", align: "left", group: g, shadow: false }); wb = RM.box(b).w; wa = 0; a = null;
        if (i) { a = RM.text(w.slice(0, i).join(" "), { font: "Regular", size: 50, track: -30, color: s.color || "#FFFFFF", align: "left", group: g, shadow: false }); wa = RM.box(a).w + gap; }
        x = -(wa + wb) / 2; if (a) { RM.place(a, "left", x, 0); FX.hard(a, i ? h[i] : s.from, end); } RM.place(b, "left", x + wa, 0); FX.hard(b, i ? h[i] : s.from, end);
        if (wa + wb > 800) RM.P(g, "scale").setValue([100 * RM.K * 800 / (wa + wb), 100 * RM.K * 800 / (wa + wb)]);
    }
    return g;
};

// giant — огромное жирное слово и тонкая строка над правым краем
FX.giant = function (s) {
    var w = FX.need(s, 2, "тонкая строка и огромное слово"), h = FX.hits(s, 2), g = RM.group("группа", s.x || 540, s.y || 1100, s.from - 1.2, s.to, { breathe: [98.5, 102] }), a, b, B, D;
    b = RM.text(w[1], { font: "Bold", size: 261, track: -92, color: "#FFFFFF", group: g, shadow: false }); D = RM.box(b).w; if (D > 800) RM.setSize(b, RM.size(b) * 800 / D); RM.place(b, "center", 0, 52); if (s.accent) FX.accent(b, s.accent); B = FX.gbox(b);
    a = RM.text(w[0], { font: "Light", size: 45, track: 16, color: "#FFFFFF", align: "right", group: g, shadow: "strong", maxW: 700 }); FX.sit(a, b, "right", B.r - 32, 28);
    FX.on(b, "word left", h[1], 0.65, s, 0.3); FX.on(a, "char down", h[0], 2.1, s, 0.4); return g;
};

// ═════════ КАРТОЧКИ (минимализм): слово, фон и жёсткая склейка ═════════
FX.PAIRS = [["#101A1A", "#E0C6B5"], ["#EEEAE2", "#1A3837"], ["#1E413C", "#F1F0EC"], ["#F3F5FB", "#1A3734"]];   // фон и текст — только парой
FX.pairOf = function (s, i) { return s.bg ? [s.bg, s.color || "#F1F0EC"] : FX.PAIRS[((s.pair || 0) + (i || 0)) % 4]; };
FX.optical = function (l) { var b = RM.box(l), p = RM.P(l, "pos"); p.setValue([p.value[0], -(b.y + b.h / 2)]); return l; };

// lockup — связка: мелкая строка, рукописное слово, мелкая строка
FX.lockup = function (s) {
    var w = FX.need(s, 2, "мелкая строка, одно короткое слово и (можно) ещё мелкая строка"), h = FX.hits(s, w.length), c = FX.pairOf(s.bg || s.pair !== undefined ? s : { pair: 1 }), g, a, b, d, B;
    RM.card(c[0], s.from, s.to); g = RM.group("группа", 540, s.y || 960, s.from - 1.2, s.to, { "float": false });
    b = RM.text(s.plain ? w[1] : FX.cap(w[1]), { font: s.plain ? "BoldItalic" : "script", size: s.plain ? 178 : 265, track: s.plain ? -55 : 0, color: c[1], group: g, shadow: false, maxW: 800 }); RM.place(b, "center", 0, 0); FX.optical(b); B = FX.gbox(b);
    a = RM.text(w[0], { font: "Bold", size: 50, track: -20, color: c[1], group: g, shadow: false, maxW: 760 }); RM.place(a, "center", 0, B.top - 24);
    FX.on(b, "char left", h[1], 1.3, s, 0.5); FX.on(a, "word up", h[0], 0.9, s, 0.45);
    if (w[2]) { d = RM.text(w[2], { font: "Bold", size: 50, track: -20, color: c[1], group: g, shadow: false, maxW: 760 }); RM.place(d, "center", 0, B.bottom + 52); FX.on(d, "word up", h[2], 1, s, 0.45); }
    return g;
};

// poster — карточка-постер: мелкая строка и огромное слово, много воздуха
FX.poster = function (s) {
    var w = FX.need(s, 2, "мелкая строка и главное слово"), h = FX.hits(s, w.length), c = FX.pairOf(s), g, a, b, d, B;
    RM.card(c[0], s.from, s.to); g = RM.group("группа", 540, 960, s.from - 1.2, s.to, { "float": false });
    b = RM.text(w[1], { font: "Bold", size: 240, track: -60, color: c[1], group: g, shadow: false, maxW: 880 }); RM.place(b, "center", 0, 0); FX.optical(b); B = FX.gbox(b);
    a = RM.text(w[0], { font: "Medium", size: 62, track: -25, color: c[1], align: "left", group: g, shadow: false, maxW: 860 }); FX.sit(a, b, "left", B.x + 6, 46); FX.on(b, "word up", h[1], 1.2, s, 0.4); FX.on(a, "word up", h[0], 0.9, s, 0.45);
    if (w[2]) { d = RM.text(w[2], { font: "Regular", size: 46, track: -10, color: c[1], align: "right", group: g, shadow: false, opacity: 70, maxW: 860 }); RM.place(d, "right", B.r - 4, B.bottom + 74); FX.on(d, "word up", h[2], 0.9, s, 0.45); }
    return g;
};

// offer — метка в скобках и столбик строк: список, условия, оффер
FX.offer = function (s) {
    var w = FX.need(s, 2, "метка и одна-четыре строки"), h = FX.hits(s, w.length), c = FX.pairOf(s), g, i, l, n = w.length - 1, y0 = -(n * 84 + 96) / 2;
    RM.card(c[0], s.from, s.to); g = RM.group("группа", 540, 960, s.from - 1.2, s.to, { "float": false });
    l = RM.text("[" + String(w[0]).toUpperCase() + "]", { font: "Semibold", size: 46, track: 10, color: c[1], group: g, shadow: false, maxW: 800 }); RM.place(l, "center", 0, y0 + 40); FX.on(l, "1by1", h[0], 0.7, s, 0.4);
    for (i = 1; i <= n; i++) { l = RM.text(w[i], { font: "Bold", size: 72, track: -35, color: c[1], group: g, shadow: false, maxW: 880 }); RM.place(l, "center", 0, y0 + 80 + i * 84); FX.on(l, "word up", h[i], 1, s, 0.45); }
    return g;
};

// price — белая плашка на светлом фоне: подпись и цифра (деньги, рост, результат)
FX.price = function (s) {
    var w = FX.need(s, 2, "подпись и число"), h = FX.hits(s, 2), c = FX.pairOf(s.bg || s.pair !== undefined ? s : { pair: 1 }), g, p, a, b, W;
    RM.card(c[0], s.from, s.to); g = RM.group("группа", 540, 960, s.from - 1.2, s.to, { "float": false });
    b = RM.text(w[1], { font: "Bold", size: 132, track: -45, color: "#1A3837", group: g, shadow: false, maxW: 760 }); W = Math.max(720, RM.box(b).w + 170);
    a = RM.text(String(w[0]).toUpperCase(), { font: "Semibold", size: 34, track: 10, color: "#A9B0A8", group: g, shadow: false, maxW: W - 90 }); RM.place(a, "center", 0, -62); RM.place(b, "center", 0, 82);
    p = RM.rect({ w: W, h: 330, r: 40, color: "#FFFFFF", group: g, from: s.from, to: s.to, name: "плашка", shadow: "soft" }); p.moveAfter(b); a.moveBefore(b);
    FX.on(a, "word up", h[0], 0.9, s, 0.5); FX.on(b, "char up", h[1], 1, s, 0.5); return g;
};

// photo — слово и под ним маленькая карточка с фото или видео на светлом фоне
FX.photo = function (s) {
    var w = FX.need(s, 1, "слово над карточкой"), h = FX.hits(s, 1), c = FX.pairOf(s.bg || s.pair !== undefined ? s : { pair: 1 }), g, a, m, p; if (!s.file) RM.err("сцена " + s.id + " (photo): укажи file, путь к фото или видео");
    RM.card(c[0], s.from, s.to); g = RM.group("группа", 540, 1000, s.from - 1.2, s.to, { "float": false });
    p = RM.rect({ w: 756, h: 426, r: 26, color: "#1C1C1E", group: g, from: s.from, to: s.to, name: "тень карточки", shadow: "soft" }); m = RM.media(s.file, { w: 760, h: 430, r: 28, group: g, from: s.from, to: s.to, start: s.start || 0, focus: s.focus, name: "вставка" });
    a = RM.text(w[0], { font: "Bold", size: 78, track: -35, color: c[1], group: g, shadow: false, maxW: 880 }); RM.place(a, "center", 0, -276); FX.on(a, "word up", h[0], 1, s, 0.45); return g;
};

// ═════════ ВСТАВКА НА ВЕСЬ КАДР (в любом стиле) ═════════
// insert — живое видео или фото из файла; words[0] можно дать тихой строкой вразрядку
FX.insert = function (s) {
    if (!s.file) RM.err("сцена " + s.id + " (insert): укажи file, путь к видео или фото"); var m = RM.media(s.file, { from: s.from, to: s.to, start: s.start || 0, focus: s.focus, name: "вставка" }); if (s.words && s.words[0]) FX.spaced(s); return m;
};
