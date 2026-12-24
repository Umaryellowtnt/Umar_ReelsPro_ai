// reels.jsx — приёмы монтажа говорящей головы (T.*). Нужны base.jsx (M) и adapter.jsx (A).
// Все размеры и координаты — в пикселях кадра 1080×1920, внутри умножаются на T.k = comp.width / 1080.
// Числа и зачем они такие: СТАНДАРТ.md и режимы/.
var T = {};
T._c = function (r, g, b) { return [r / 255, g / 255, b / 255]; };
T.C = { cream: T._c(250, 235, 215), green: T._c(34, 62, 56), white: T._c(252, 252, 252), dark: T._c(46, 65, 60),
        peach: T._c(253, 222, 196), black: [0, 0, 0] };
T.F = { m: "SFProDisplay-Medium", mi: "SFProDisplay-MediumItalic", sb: "SFProDisplay-Semibold", l: "SFProDisplay-Light",
        b: "SFProDisplay-Bold", bi: "SFProDisplay-BoldItalic", gv: "GoodVibesPro", sg: "GoodVibesPro" };
T.PRE = "TM ";                       // префикс слоёв: «TM txt · …», «TM cam · …»
// порядок групп в таймлайне сверху вниз. me — вырезанный человек; ниже него всё, что живёт за спиной: dep — слова и предметы, dim — свет фона; mat — маски
T.ORDER = ["sign", "cam", "txt", "bars", "card", "brl", "shd", "fix", "me", "dep", "dim", "mat"];

T.init = function (comp) { T.comp = T.main = comp; T.k = comp.width / 1080; M.PREFIX = ""; T.index(); return T; };
T.px = function (v) { return v * T.k; };
T.q = function (t) { return M.q(T.comp, t); };
T.nm = function (l, group, name) { l.name = T.PRE + group + " \u00b7 " + name; return l; };
T.tag = function (l, scene) { l.comment = (l.comment ? l.comment + " " : "") + "[scene:" + scene + "]"; return l; };
T.scene = "";
T._done = function (l, group, name, t0, t1) {
    T.nm(l, group, name);
    if (t0 !== undefined) { l.inPoint = T.q(t0); l.outPoint = T.q(t1); }
    if (T.scene) T.tag(l, T.scene);
    if (!T.flat) T.put(l, group);           // во вложенной композиции порядок обычный: новый слой сверху
    return l;
};
// убрать только свои слои одной сцены (чужие и ручные слои не трогаем)
T.clear = function (scene) {
    var c = T.comp, n = 0;
    for (var i = c.numLayers; i >= 1; i--) {
        var l = c.layer(i);
        if (l.name.indexOf(T.PRE) === 0 && l.comment.indexOf("[scene:" + scene + "]") >= 0) { l.locked = false; l.remove(); n++; }
    }
    // копии свечения NAS Pro без своего слова: иначе остаются от прошлой сборки и двоят буквы
    for (var g = T.comp.numLayers; g >= 1; g--) {
        var q = T.comp.layer(g), k, own = false; if (q.comment !== "NasPro Glow") continue;
        for (k = 1; k <= T.comp.numLayers; k++) if (T.comp.layer(k).name + " Glow" === q.name) own = true;
        if (!own) q.remove();
    }
    if (n) T.index();
    return n;
};
// место слоя в таймлайне: сразу ставим в свою группу одним перемещением (сортировать всё в конце — минуты на 4K-компе)
T.rank = function (l) { for (var g = 0; g < T.ORDER.length; g++) if (l.name.indexOf(T.PRE + T.ORDER[g] + " ") === 0) return g; return -1; };
T.index = function () {              // верхний слой каждой группы + низ (первый не наш слой)
    T.top = []; T.floor = null;
    for (var i = 1; i <= T.comp.numLayers; i++) {
        var l = T.comp.layer(i), g = l.name.indexOf(T.PRE) === 0 ? T.rank(l) : -1;
        if (g >= 0) { if (!T.top[g]) T.top[g] = l; } else if (!T.floor && !(l instanceof TextLayer)) T.floor = l;   // пустой текст от случайного клика низом не считаем
    }
};
T.sort = function () {               // вернуть, сколько слоёв переставили; если порядок верный — ничего не трогает
    var c = T.comp, own = [], ok = true, last = -1, i, g, r;
    for (i = 1; i <= c.numLayers; i++) {
        r = c.layer(i).name.indexOf(T.PRE) === 0 ? T.rank(c.layer(i)) : -1;
        if (r < 0) continue;
        if (r < last) ok = false;
        last = r; own.push([r, c.layer(i)]);
    }
    if (ok) return 0;
    T.index();
    for (g = 0; g < T.ORDER.length; g++) for (i = 0; i < own.length; i++) if (own[i][0] === g) own[i][1].moveBefore(T.floor);
    T.index();
    return own.length;
};
T.put = function (l, group) {
    var g = T.rank(l), i, t = null;
    for (i = g; i < T.ORDER.length && !t; i++) t = T.top[i];
    if (!t) t = T.floor;
    if (t && t !== l) l.moveBefore(t);
    T.top[g] = l;
    return l;
};

// слой, который живёт весь ролик, - вниз своей группы: после пересборки одной основы он не должен закрыть надписи других сцен
T.under = function (l) {
    var g = T.rank(l), i, z = null;
    for (i = 1; i <= T.comp.numLayers; i++) if (T.comp.layer(i) !== l && T.comp.layer(i).name.indexOf(T.PRE) === 0 && T.rank(T.comp.layer(i)) === g) z = T.comp.layer(i);
    if (z && z.index > l.index) { l.moveAfter(z); T.index(); }
    return l;
};

// ---------- текст ----------
// x, y — точка базовой линии (слева / центр / справа по o.an), как в раскадровке
T.text = function (str, t0, t1, o) {
    var l = T.comp.layers.addText(str), p = l.property("ADBE Text Properties").property("ADBE Text Document"), d = p.value;
    try { d.resetCharStyle(); d.resetParagraphStyle(); } catch (e) {}
    d.font = o.font || T.F.m; d.fontSize = T.px(o.size); d.tracking = o.tr !== undefined ? o.tr : -45;
    d.applyFill = true; d.fillColor = o.color || T.C.cream; d.applyStroke = !!o.bold;
    if (o.bold) { d.strokeColor = o.color || T.C.cream; d.strokeWidth = T.px(o.bold); d.strokeOverFill = true; }   // чуть утолстить тонкий шрифт
    d.justification = o.an === "l" ? ParagraphJustification.LEFT_JUSTIFY : (o.an === "r" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY); // скобки нужны: ExtendScript читает a?b:c?d:e как (a?b:c)?d:e
    p.setValue(d);
    if (str.indexOf(" ") >= 0 && d.tracking < 0) T.spaces(p, str, o.sp === undefined ? 45 : o.sp);
    if (o.kern) T.kern(p, str, o.kern);
    T._done(l, o.group || "txt", o.name || str, t0, t1);
    if (o.al !== undefined) M.tr(l, "ADBE Opacity").setValue(o.al * 100);
    M.tr(l, "ADBE Position").setValue([T.px(o.x === undefined ? 540 : o.x), T.px(o.y)]);
    if (o.to) T.stick(l, o.to, o.x === undefined ? 540 : o.x, o.y);
    if (o.sh !== false) T.shadow(l, o.sh || {});
    if (o.anim) T.plug(l, o.anim, o.dur || 0.9, o.mode);
    return l;
};
// отрицательный трекинг съедает пробелы («тытратишь»): у пробела и буквы перед ним трекинг свой
T.spaces = function (p, str, tr) {
    var d = p.value, i;
    for (i = 0; i < str.length; i++) if (str.charAt(i) === " ") { d.characterRange(i, i + 1).tracking = tr; if (i) d.characterRange(i - 1, i).tracking = 0; }
    p.setValue(d);
};
// o.kern = ["з", -110]: у Templegarten перед «з» дыра («зака зывают»), подтянуть букву перед ней
T.kern = function (p, str, k) {
    var d = p.value, i;
    for (i = 1; i < str.length; i++) if (str.charAt(i) === k[0] && str.charAt(i - 1) !== " ") d.characterRange(i - 1, i).tracking = k[1];
    p.setValue(d);
};
T.shadow = function (l, o) {
    var i = M.fx(l, "ADBE Drop Shadow");
    M.fxp(l, i, "ADBE Drop Shadow-0002").setValue(o.op !== undefined ? o.op : 38);    // 15 % из 255: лёгкая. Плотную не ставить
    M.fxp(l, i, "ADBE Drop Shadow-0004").setValue(T.px(o.dist === undefined ? 4 : o.dist));
    M.fxp(l, i, "ADBE Drop Shadow-0005").setValue(T.px(o.soft || 70));
    return l;
};
// Кнопки двигают буквы на фиксированные пиксели для кадра 1080. В 4K тот же ход и размытие вдвое слабее, поэтому множим на T.k.
// Уже подогнанный аниматор (ход больше 100) пропускаем
T.fit4k = function (l, re) {
    var A = l.property("ADBE Text Properties").property("ADBE Text Animators"), i, q, p, v;
    if (T.k === 1) return;
    for (i = 1; i <= A.numProperties; i++) {
        if (!re.test(A.property(i).name)) continue;
        q = A.property(i).property("ADBE Text Animator Properties");
        try {   // у one_by_one и flicker хода и размытия нет: свойства скрыты, подгонять нечего
            p = q.property("ADBE Text Position 3D"); v = p.value; if (Math.abs(v[0]) + Math.abs(v[1]) > 100.5) continue; p.setValue([v[0] * T.k, v[1] * T.k, 0]);
            p = q.property("ADBE Text Blur"); v = p.value; p.setValue([v[0] * T.k, v[1] * T.k]);
        } catch (e) { if (!/hidden/.test(String(e))) throw e; }
    }
};
// Фраза с кнопкой плагина: старт за полсекунды до слова, анимация 1-2 с.
// o.cut - склейка: слой стартует раньше неё, но виден только с неё, поэтому на первом кадре сцены слово уже в движении. o.nas - кнопка NAS Pro
T.say = function (str, word, t1, o) {
    var t0 = o.from === undefined ? word - 0.5 : o.from, a = o.anim || "word_up", d = o.dur || 1.2, l, p, v; o.anim = null;
    l = T.text(str, t0, t1, o);
    if (o.nas) T.NAS.push([l, o.nas, d]); else T.plug(l, a, d, "in");
    if (o.out) T.plug(l, o.out, o.outDur || 0.6, "out");
    if (o.cut !== undefined && o.cut > t0) {
        p = M.tr(l, "ADBE Opacity"); v = p.value; p.setValueAtTime(T.q(t0), 0); p.setValueAtTime(T.q(o.cut), v);
        p.setInterpolationTypeAtKey(1, KeyframeInterpolationType.HOLD); p.setInterpolationTypeAtKey(2, KeyframeInterpolationType.HOLD);
    }
    return l;
};
// анимация текста и плашек. Чем именно — решает adapter.jsx: плагин человека, а если его нет, родной аниматор After Effects
T.plug = function (l, preset, dur, mode) {
    var c = T.comp, s = c.selectedLayers, i, how;
    for (i = 0; i < s.length; i++) s[i].selected = false;
    l.selected = true;
    how = A.play(l, preset, dur, mode || "in", T.k);
    l.selected = false;
    if (how !== "native") T.fit4k(l, /Reels_(In|Out)$/);
    return l;
};
// субтитры: одно-два слова, одно место, жёсткая смена, без анимации. w = [[t0, t1, "слово"], …]
T.subs = function (w, o) {
    o = o || {};
    var out = [];
    for (var i = 0; i < w.length; i++)
        out.push(T.text(w[i][2], w[i][0], w[i][1], { font: T.F.sb, size: o.size || 58, tr: -40, x: o.x || 540, y: o.y || 1062, name: "\u0441\u0443\u0431 " + w[i][2], color: o.color, to: o.to, sh: o.sh }));
    return out;
};

// ---------- нули ----------
T.base = {};                         // id нуля → его точка покоя
T.stick = function (l, nul, x, y) {  // посадить слой на нуль так, чтобы в покое он стоял ровно в (x, y)
    var b = T.base[nul.id];
    l.setParentWithJump(nul);
    M.tr(l, "ADBE Position").setValue([T.px(x - b[0]), T.px(y - b[1])]);
    return l;
};
T.nul = function (name, x, y, t0, t1) {
    var l = T.comp.layers.addNull(T.comp.duration);
    M.tr(l, "ADBE Anchor Point").setValue([0, 0]);
    M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y)]);
    T._done(l, "txt", name, t0, t1);
    T.base[l.id] = [x, y];
    return l;
};
// лёгкое плавание (амплитуда в px кадра 1080)
T.flt = function (l, a) {
    a = T.px(a || 3);
    M.tr(l, "ADBE Position").expression = "value+[Math.sin(time*1.6)*" + a + ",Math.cos(time*1.25)*" + a + "]";
    return l;
};
// нуль едет за трекингом: trk = [[t, x, y], …] в px кадра 1080, k — доля движения (1 = приклеен намертво)
T.follow = function (name, trk, x, y, k, t0, t1, ref) {
    var l = T.nul(name, x, y, t0, t1), p = M.tr(l, "ADBE Position"), ts = [], vs = [], r = trk[0], i;
    if (ref === undefined) ref = t0;
    for (i = 0; i < trk.length; i++) if (Math.abs(trk[i][0] - ref) < Math.abs(r[0] - ref)) r = trk[i];
    for (i = 0; i < trk.length; i++) {
        ts.push(T.q(trk[i][0]));
        vs.push([T.px(x + (trk[i][1] - r[1]) * k), T.px(y + (trk[i][2] - r[2]) * k)]);
    }
    p.setValuesAtTimes(ts, vs);
    return l;
};

// ---------- камера: корректирующий слой с эффектом Transform ----------
// keys = [[t, масштаб %], …], ease = [[вход, выход] на ключ] либо одно [вход, выход]; cx, cy — точка зума в долях кадра
T.cam = function (name, t0, t1, keys, ease, o) {
    o = o || {};
    var c = T.comp, l = c.layers.addSolid([1, 1, 1], name, c.width, c.height, 1);
    l.adjustmentLayer = true;
    T._done(l, "cam", name, t0, t1);
    var i = M.fx(l, "ADBE Geometry2"), a = [c.width * (o.cx || 0.5), c.height * (o.cy || 0.42)];
    M.fxp(l, i, "ADBE Geometry2-0001").setValue(a);
    M.fxp(l, i, "ADBE Geometry2-0002").setValue(a);
    M.fxp(l, i, "ADBE Geometry2-0011").setValue(1);                    // Uniform Scale
    T.keys(M.fxp(l, i, "ADBE Geometry2-0003"), keys, ease);
    if (o.blur) {
        var b = M.fx(l, "ADBE Gaussian Blur 2");
        M.fxp(l, b, "ADBE Gaussian Blur 2-0003").setValue(1);          // повторять края
        var bk = [];
        for (var n = 0; n < o.blur.length; n++) bk.push([o.blur[n][0], T.px(o.blur[n][1])]);
        T.keys(M.fxp(l, b, "ADBE Gaussian Blur 2-0001"), bk, o.bease || [100, 0.1]);
    }
    return l;
};
T.keys = function (prop, keys, ease) {
    var n = keys.length, i, d, dims, z = [];
    for (i = 0; i < n; i++) prop.setValueAtTime(T.q(keys[i][0]), keys[i][1]);
    dims = 1;
    var spatial = prop.propertyValueType === PropertyValueType.TwoD_SPATIAL || prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL;
    if (spatial) for (d = 0; d < prop.keyValue(1).length; d++) z.push(0);      // у позиции слоя 3 числа, у точки эффекта 2
    if (!spatial && prop.keyValue(1) instanceof Array) dims = prop.keyValue(1).length;
    for (i = 1; i <= prop.numKeys; i++) {
        var e = ease[0] instanceof Array ? ease[i - 1] : ease, a = [], b = [];
        for (d = 0; d < dims; d++) { a.push(new KeyframeEase(0, Math.min(100, Math.max(0.1, e[0])))); b.push(new KeyframeEase(0, Math.min(100, Math.max(0.1, e[1])))); }
        prop.setTemporalEaseAtKey(i, a, b);
        if (spatial) prop.setSpatialTangentsAtKey(i, z, z);                    // путь прямой, без петель
    }
    return prop;
};
// 1) открытие ролика: из размытия и крупности в резкость. 170 → 100 % за 1.6 с, изинг 25/75, резко к 1.0 с
T.open = function (t1, o) {
    o = o || {};
    return T.cam("\u043e\u0442\u043a\u0440\u044b\u0442\u0438\u0435", 0, t1, [[0, o.from || 170], [o.dur || 1.6, 100]], [[75, 25], [75, 25]], { cy: o.cy, cx: o.cx, blur: [[0, o.blur || 70], [o.sharp || 1.0, 0]] });
};
// 2) возврат к лицу после склейки: начинаем ближе и сразу на полной скорости, мягко садимся
T.settle = function (name, t0, t1, from, dur, o) {
    return T.cam(name, t0, t1, [[t0, from], [t0 + dur, 100]], [[75, 0.1], [75, 0.1]], o);
};
// 3) возврат + медленный наезд перед главной мыслью
T.push = function (name, t0, t1, from, dur, to, o) {
    return T.cam(name, t0, t1, [[t0, from], [t0 + dur, 100], [t1, to]], [[75, 0.1], [75, 30], [60, 30]], o);
};

// ---------- карточки, вставки ----------
T.card = function (name, color, t0, t1) {
    var c = T.comp;
    return T._done(c.layers.addSolid(color, name, c.width, c.height, 1), "card", name, t0, t1);
};
T.clip = function (name, item, t0, t1, o) {
    o = o || {};
    var c = T.comp, l = c.layers.add(item);
    l.startTime = T.q(t0) - (o.src || 0);
    if (o.speed) { l.stretch = 100 / o.speed; l.startTime = T.q(t0) - (o.src || 0) / o.speed; }
    T._done(l, "brl", name, t0, t1);
    var s = Math.max(c.width / item.width, c.height / item.height);
    if (o.w) s = T.px(o.w) / item.width;
    s *= 100 * (o.zoom || 1);
    M.tr(l, "ADBE Scale").setValue([s, s]);
    M.tr(l, "ADBE Position").setValue([T.px(o.x === undefined ? 540 : o.x), T.px(o.y === undefined ? 960 : o.y)]);
    if (l.hasAudio) l.audioEnabled = false;
    return l;
};
// плашка со скруглением: центр слоя = центр плашки, поэтому scale_bounce плагина растёт из середины
T.pill = function (name, x0, y0, x1, y1, r, fill, al, t0, t1, o) {
    o = o || {};
    var c = T.comp, l = c.layers.addShape(), g, v, p;
    T._done(l, o.group || "txt", name, t0, t1);
    g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
    v = g.property("ADBE Vectors Group");
    p = v.addProperty("ADBE Vector Shape - Rect");
    p.property("ADBE Vector Rect Size").setValue([T.px(x1 - x0), T.px(y1 - y0)]);
    p.property("ADBE Vector Rect Roundness").setValue(T.px(r));
    if (o.stroke) {
        p = v.addProperty("ADBE Vector Graphic - Stroke");
        p.property("ADBE Vector Stroke Color").setValue(o.stroke);
        p.property("ADBE Vector Stroke Width").setValue(T.px(o.sw || 3));
        p.property("ADBE Vector Stroke Opacity").setValue((o.sal === undefined ? 0.85 : o.sal) * 100);
    }
    p = v.addProperty("ADBE Vector Graphic - Fill");
    p.property("ADBE Vector Fill Color").setValue(fill);
    p.property("ADBE Vector Fill Opacity").setValue(al * 100);
    M.tr(l, "ADBE Position").setValue([T.px((x0 + x1) / 2), T.px((y0 + y1) / 2)]);
    if (o.to) T.stick(l, o.to, (x0 + x1) / 2, (y0 + y1) / 2);
    if (o.sh !== false) T.shadow(l, o.sh || {});
    if (o.anim) T.plug(l, o.anim, o.dur || 0.43, o.mode);
    return l;
};
T.item = function (id) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).id === id) return app.project.item(i); throw new Error("нет элемента проекта " + id); };
// яркость врезки в стопах + насыщенность (1 = как есть): подгоняем чужой кадр под цвет ролика
T.bright = function (l, stops, sat) {
    var i = M.fx(l, "ADBE Exposure2");
    M.fxp(l, i, "ADBE Exposure2-0003").setValue(stops);
    if (sat !== undefined && sat !== 1) { i = M.fx(l, "ADBE HUE SATURATION"); M.fxp(l, i, "ADBE HUE SATURATION-0005").setValue((sat - 1) * 100); }
    return l;
};
// вспышка-переход: сплошной тёплый цвет встаёт резко и тает, из него проявляется следующий кадр
T.flash = function (name, color, t0, dur) {
    var l = T.card(name, color, t0, t0 + dur + 0.07);
    T.keys(M.tr(l, "ADBE Opacity"), [[t0, 100], [t0 + dur, 0]], [70, 30]);
    return l;
};
// чёрные полосы: окно открывается за 2.1 с, быстро вначале и мягко в конце. h0, h1 — высота окна в долях кадра
T.bars = function (t0, t1, h0, h1) {
    var c = T.comp, out = [], s, l;
    for (s = -1; s <= 1; s += 2) {
        l = c.layers.addSolid([0, 0, 0], "bar", c.width, c.height, 1);
        T._done(l, "bars", s < 0 ? "\u043f\u043e\u043b\u043e\u0441\u0430 \u0432\u0435\u0440\u0445" : "\u043f\u043e\u043b\u043e\u0441\u0430 \u043d\u0438\u0437", t0, t1);
        var y = function (h) { return c.height / 2 + s * (h * c.height / 2 + c.height / 2); };
        T.keys(M.tr(l, "ADBE Position"), [[t0, [c.width / 2, y(h0)]], [Math.min(t1, t0 + 2.1), [c.width / 2, y(h1)]]], [75, 5]);
        out.push(l);
    }
    return out;
};
// мягкое затемнение низа под подпись
T.shade = function (t0, t1, k) {
    var c = T.comp, l = c.layers.addSolid([1, 1, 1], "shade", c.width, c.height, 1);
    T._done(l, "shd", "\u043d\u0438\u0437", t0, t1);
    l.blendingMode = BlendingMode.MULTIPLY;
    var i = M.fx(l, "ADBE Ramp");
    M.fxp(l, i, "ADBE Ramp-0001").setValue([c.width / 2, c.height * 0.60]);
    M.fxp(l, i, "ADBE Ramp-0002").setValue([1, 1, 1]);
    M.fxp(l, i, "ADBE Ramp-0003").setValue([c.width / 2, c.height * 1.0]);
    var v = 1 - (k === undefined ? 0.55 : k);
    M.fxp(l, i, "ADBE Ramp-0004").setValue([v, v, v]);
    return l;
};
// подпись-автограф, ТОЛЬКО если человек попросил: стоит вне камеры и карточек, весь ролик на одном месте
T.sign = function (str, t0, t1, o) {
    o = o || {};
    return T.text(str, t0, t1, { group: "sign", font: T.F.sg, size: o.size || 72, tr: 0, y: 1764, al: o.al || 0.9, sh: false, color: o.color, bold: 1.1 });
};
// цвет: тени ближе к чёрному, свет тише — самым ярким в кадре остаётся текст
T.grade = function (t0, t1, o) {
    o = o || {};
    var c = T.comp, l = c.layers.addSolid([1, 1, 1], "grade", c.width, c.height, 1);
    l.adjustmentLayer = true;
    T._done(l, "shd", "\u0446\u0432\u0435\u0442", t0, t1);
    var i = M.fx(l, "ADBE Easy Levels2");
    M.fxp(l, i, "ADBE Easy Levels2-0003").setValue(o.black === undefined ? 0.02 : o.black);
    M.fxp(l, i, "ADBE Easy Levels2-0005").setValue(o.gamma || 0.88);
    M.fxp(l, i, "ADBE Easy Levels2-0007").setValue(o.white || 0.95);
    return l;
};
// ================= динамика =================
// ---------- глубина: человек вырезан, слова и предметы стоят у него за спиной ----------
T.find = function (name) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i) instanceof CompItem && app.project.item(i).name === name) return app.project.item(i); return null; };
// в общем проекте у каждого ролика свои вложенные композиции и своя папка: T.SET = "ролик 1" (поле set в reel.json)
T.SET = "";
T.N = function (name) { return (T.SET || "TM") + " \u00b7 " + name; };
T.bin = function () { return M.folder(T.SET ? T.SET + " \u00b7 \u0434\u0435\u0442\u0430\u043b\u0438" : "TM \u00b7 \u0441\u0446\u0435\u043d\u044b"); };
// вложенная композиция «человек»: ролик + маска (белое = человек). Делается один раз, берётся в любую сцену
T.person = function (mask) {
    var nm = T.N("\u0447\u0435\u043b\u043e\u0432\u0435\u043a"), p = T.find(nm), c = T.main, l, m, i;
    if (p) return p;
    p = app.project.items.addComp(nm, c.width, c.height, 1, c.duration, c.frameRate); p.frameDuration = c.frameDuration; p.parentFolder = T.bin();
    l = p.layers.add(c.layer(c.numLayers).source); if (l.hasAudio) l.audioEnabled = false; l.name = "\u0440\u043e\u043b\u0438\u043a";
    m = p.layers.add(mask); m.name = "\u043c\u0430\u0441\u043a\u0430";
    M.tr(m, "ADBE Scale").setValue([100 * c.width / mask.width, 100 * c.height / mask.height]);
    i = M.fx(m, "ADBE Easy Levels2"); M.fxp(m, i, "ADBE Easy Levels2-0003").setValue(0.22); M.fxp(m, i, "ADBE Easy Levels2-0004").setValue(0.92);   // край чуть внутрь: без каймы от фона
    l.setTrackMatte(m, TrackMatteType.LUMA);
    return p;
};
// цвет футболки: один Change to Color, меняем только Hue, поэтому белая надпись остаётся белой. from - цвет ткани пипеткой, 0..1
// красное полезло на стол или растения: уменьшить hue или уточнить from. Масок и Channel Mixer не добавлять
T.shirt = function (l, from, to, hue, soft) {
    var i = M.fx(l, "ADBE Change To Color"), a, v = [[1, from || [0.055, 0.145, 0.161]], [2, to || [1, 0, 0]], [3, 1], [6, hue || 0.32], [7, 1], [8, 1], [10, soft === undefined ? 0.05 : soft]];
    for (a = 0; a < v.length; a++) l.property("ADBE Effect Parade").property(i).property(v[a][0]).setValue(v[a][1]);
    return l;
};
T.me = function (t0, t1) { var l = T.comp.layers.add(T.PERSON); l.startTime = 0; return T._done(l, "me", "\u0447\u0435\u043b\u043e\u0432\u0435\u043a", t0, t1); };
// свет только на фоне: keys = [[t, стопы, [r, g, b]], …], третье число — добавка в стопах на канал (ночь: [-0.9, -0.45, 0.25]).
// o.box = [x0, y0, x1, y1, растушёвка] — где работает; o.keep = такой же прямоугольник, который не трогаем (лампа)
T.dim = function (name, t0, t1, keys, ease, o) {
    o = o || {};
    var c = T.comp, l = c.layers.addSolid([1, 1, 1], name, c.width, c.height, 1), i, n, ch, k, add;
    l.adjustmentLayer = true;
    T._done(l, "dim", name, t0, t1);
    if (o.box) T.maskBox(l, o.box); if (o.keep) T.maskBox(l, o.keep, MaskMode.SUBTRACT);
    i = M.fx(l, "ADBE Exposure2"); M.fxp(l, i, "ADBE Exposure2-0001").setValue(2);
    for (ch = 0; ch < 3; ch++) {
        k = [];
        for (n = 0; n < keys.length; n++) { add = keys[n][2] || o.rgb || [0, 0, 0]; k.push([keys[n][0], keys[n][1] + add[ch]]); }
        T.keys(M.fxp(l, i, "ADBE Exposure2-00" + ["08", "13", "18"][ch]), k, ease || [70, 30]);
    }
    return l;
};
// значения скачком: rows = [[t, …], …], n — номер столбца (в px)
T.hold = function (prop, rows, n, round) {
    for (var i = 0; i < rows.length; i++) { var v = T.px(rows[i][n]); prop.setValueAtTime(T.q(rows[i][0]), round ? Math.round(v) : v); }
    for (i = 1; i <= prop.numKeys; i++) prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.HOLD);
    return prop;
};
T.maskBox = function (l, b, mode) {
    var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), s = new Shape(), f = T.px(b[4] || 0);
    s.vertices = [[T.px(b[0]), T.px(b[1])], [T.px(b[2]), T.px(b[1])], [T.px(b[2]), T.px(b[3])], [T.px(b[0]), T.px(b[3])]]; s.closed = true;
    m.property("ADBE Mask Shape").setValue(s); m.property("ADBE Mask Feather").setValue([f, f]);
    if (mode) m.maskMode = mode;
    return m;
};
// ---------- переход рывком: до склейки кадр разгоняется в сторону, после прилетает с другой и тормозит ----------
T.whip = function (tCut, o) {
    o = o || {};
    var c = T.comp, a = o.out || 0.3, b = o.into || 0.5, dx = (o.dx === undefined ? 700 : o.dx), dy = o.dy || 0, cx = c.width / 2, cy = c.height / 2, n, l, i, P, B;
    for (n = 0; n < 2; n++) {
        if (n && o.only === "out" || !n && o.only === "in") continue;
        l = c.layers.addSolid([1, 1, 1], "whip", c.width, c.height, 1); l.adjustmentLayer = true;
        T._done(l, "cam", n ? "\u0440\u044b\u0432\u043e\u043a \u0432\u0445\u043e\u0434" : "\u0440\u044b\u0432\u043e\u043a \u0432\u044b\u0445\u043e\u0434", n ? tCut : tCut - a, n ? tCut + b : tCut);
        i = M.fx(l, "ADBE Tile");                                               // зеркальные края: при сдвиге нет чёрных дыр
        M.fxp(l, i, "ADBE Tile-0004").setValue(320); M.fxp(l, i, "ADBE Tile-0005").setValue(320); M.fxp(l, i, "ADBE Tile-0006").setValue(1);
        i = M.fx(l, "ADBE Geometry2");
        M.fxp(l, i, "ADBE Geometry2-0001").setValue([cx, cy]); M.fxp(l, i, "ADBE Geometry2-0002").setValue([cx, cy]);
        M.fxp(l, i, "ADBE Geometry2-0009").setValue(0); M.fxp(l, i, "ADBE Geometry2-0010").setValue(200);   // свой затвор: размытие движения есть всегда
        P = M.fxp(l, i, "ADBE Geometry2-0002");
        if (n) T.keys(P, [[tCut, [cx - T.px(dx), cy - T.px(dy)]], [tCut + b, [cx, cy]]], [[90, 0.1], [90, 0.1]]);
        else T.keys(P, [[tCut - a, [cx, cy]], [tCut, [cx + T.px(dx), cy + T.px(dy)]]], [[0.1, 85], [0.1, 85]]);
    }
};

// ---------- вложенная сцена: та же длина и то же время, внутри работают все функции T ----------
T.inside = function (name, fn, w, h) {
    var old = { comp: T.comp, k: T.k, flat: T.flat, scene: T.scene, top: T.top, floor: T.floor }, p, i, m = T.main;
    name = T.N(name);
    for (i = app.project.numItems; i >= 1; i--) if (app.project.item(i) instanceof CompItem && app.project.item(i).name === name) app.project.item(i).remove();
    p = app.project.items.addComp(name, Math.round((w || 1080) * T.k), Math.round((h || 1920) * T.k), 1, m.duration, m.frameRate);
    p.frameDuration = m.frameDuration; p.parentFolder = T.bin(); p.motionBlur = true; p.shutterAngle = 180; p.shutterPhase = -90;
    T.comp = p; T.flat = true; T.scene = "";
    try { fn(p); } finally { for (i in old) T[i] = old[i]; }
    return p;
};
// вложенную сцену — в ролик
T.use = function (comp, group, name, t0, t1) { var l = T.comp.layers.add(comp); l.startTime = 0; return T._done(l, group, name, t0, t1); };
// скруглить слой маской: x0, y0, w, h, r — в пикселях самого слоя
T.round = function (l, x0, y0, w, h, r) {
    var k = r * 0.5523, s = new Shape(), i, v, m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    v = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
    for (i = 0; i < 8; i++) v[i] = [v[i][0] + x0, v[i][1] + y0];
    s.vertices = v;
    s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
    s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]];
    s.closed = true;
    m.property("ADBE Mask Shape").setValue(s);
    return l;
};
T.d3 = function (l, x, y, z) { l.threeDLayer = true; l.motionBlur = true; M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y), T.px(z || 0)]); return l; };
// камера на цепочке нулей: каждый нуль — одно движение. rig.add("наезд", "ADBE Position", ключи в px от центра, изинг)
T.rig = function (t0, t1, zoom) {
    var c = T.comp, z = T.px(zoom || 1500), cx = c.width / 2, cy = c.height / 2, cam = c.layers.addCamera("TM cam", [cx, cy]), rig = { cam: cam, top: null };
    cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
    cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(z);
    M.tr(cam, "ADBE Position").setValue([cx, cy, -z]);
    cam.inPoint = T.q(t0); cam.outPoint = T.q(t1);
    rig.add = function (name, prop, keys, e) {
        var n = c.layers.addNull(c.duration), last = rig.top || cam, p, k = [], i, v;
        n.threeDLayer = true; n.name = "TM cam \u00b7 " + name;
        M.tr(n, "ADBE Anchor Point").setValue([0, 0, 0]); M.tr(n, "ADBE Position").setValue([cx, cy, 0]);
        last.setParentWithJump(n);                                              // числа ребёнка остались от композиции: переводим их к центру нового нуля
        p = M.tr(last, "ADBE Position");
        if (!p.numKeys) p.setValue(last === cam ? [0, 0, -z] : [0, 0, 0]);
        for (i = 1; i <= p.numKeys; i++) { v = p.keyValue(i); p.setValueAtKey(i, [v[0] - cx, v[1] - cy, v[2]]); }
        p = M.tr(n, prop);
        for (i = 0; i < keys.length; i++) { v = keys[i][1]; if (prop === "ADBE Position") v = [cx + T.px(v[0]), cy + T.px(v[1]), T.px(v[2])]; k.push([keys[i][0], v]); }
        T.keys(p, k, e || [90, 10]);
        n.inPoint = T.q(t0); n.outPoint = T.q(t1);
        rig.top = n;
        return n;
    };
    return rig;
};
// круг от нажатия
T.click = function (name, x, y, r, t0, o) {
    o = o || {};
    var l = T.comp.layers.addShape(), v, e, s, d = o.dur || 0.45;
    T._done(l, o.group || "txt", name, t0, t0 + d);
    v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    e = v.addProperty("ADBE Vector Shape - Ellipse");
    s = v.addProperty("ADBE Vector Graphic - Stroke");
    s.property("ADBE Vector Stroke Color").setValue(o.color || T.C.cream);
    e = v.property(1); s = v.property(2);                                       // после добавления соседа старая ссылка недействительна
    T.keys(e.property("ADBE Vector Ellipse Size"), [[t0, [T.px(r * 0.5), T.px(r * 0.5)]], [t0 + d, [T.px(r * 2), T.px(r * 2)]]], [85, 5]);
    T.keys(s.property("ADBE Vector Stroke Width"), [[t0, T.px(o.sw || 9)], [t0 + d, 0.1]], [60, 20]);
    M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y)]);
    if (o.to) T.stick(l, o.to, x, y);
    return l;
};

// ================= текст кнопками плагинов, тайминг человека =================
// Слой стартует за ~0.45 с до слова и проявляется 1-2 с: анимация плавная и к слову уже читается.
T.F.tg = "Templegarten";
T.LEAD = 0.45;
T.lead = function (word, from) { return Math.max(from === undefined ? 0 : from, word - T.LEAD); };
// ударное слово: Templegarten с наклоном, крупно. o.word - время слова, o.from - начало сцены, o.nas - кнопка NAS Pro вместо Reels Pro
T.hit = function (str, word, t1, o) {
    o.font = o.font || T.F.tg; o.color = o.color || T.C.white;
    if (o.tr === undefined) o.tr = /[0-9]/.test(str) ? 45 : -30;       // цифры в этом шрифте слипаются
    var anim = o.anim, l; o.anim = null;
    l = T.text(str, T.lead(word, o.from), t1, o);
    if (o.font === T.F.tg && o.it !== false) { var p = l.property("ADBE Text Properties").property("ADBE Text Document"), d = p.value; d.fauxItalic = true; p.setValue(d); }
    if (o.nas) T.NAS.push([l, o.nas, o.dur || 1.2]); else T.plug(l, anim || "character_up", o.dur || 1.4, o.mode);
    return l;
};
// мелкая строка рядом: 48-60 px
T.low = function (str, word, t1, o) { o.font = o.font || T.F.mi; o.size = o.size || 56; o.tr = o.tr === undefined ? -20 : o.tr; o.anim = o.anim || "word_up"; o.dur = o.dur || 1.0; return T.hit(str, word, t1, o); };
T.NAS = [];
// пресет панели NAS Pro по имени (UpGlow, LeftGlow, UpBounce, FlickerGlow…): числа из файла плагина, своя только длина
T.nasFile = function () { return new File("~/Documents/Naspro_v3_Data/text_presets_stock_v1.json"); };
T.nasPreset = function (name, dur) {
    var f = T.nasFile(), d, i, s = null, o, m; f.encoding = "UTF-8"; f.open("r"); d = eval("(" + f.read() + ")"); f.close();
    for (i = 0; i < d.presets.length; i++) if (d.presets[i].name === name) s = d.presets[i].s;
    if (!s) return "ERR:no preset " + name;
    m = { smooth: 0, fade: 1, flicker: 2 }[s.otype]; o = { up: [0, s.amt], down: [0, -s.amt], left: [s.amt, 0], right: [-s.amt, 0] }[s.dir]; if (m) o = [0, 0];
    return ntApply(o[0], o[1], s.base === "char" ? 1 : 3, m === 0 && s.bounce, dur || s.dur, true, false, s.blur, s.bDelay, s.bFreq, s.bDecay, m, s.eHi, s.eLo,
        m ? 100 : s.sclX, m ? 100 : s.sclY, m ? 0 : s.rot, true, s.blurAmt, s.bType, m ? 0 : s.skew, m ? 0 : s.track);
};
// У отскока прозрачность качается вместе с движением, и цифра после появления сереет на 8 кадров.
// Разводим кнопку на две копии: движение остаётся как есть, прозрачность после первого прихода стоит на 100 %
T.solidBounce = function (l) {
    var A = l.property("ADBE Text Properties").property("ADBE Text Animators"), n = A.numProperties, a, b, e, x;
    function pr(k, m) { return A.property(k).property("ADBE Text Animator Properties").property(m); }
    A.property(n).duplicate();
    pr(n, "ADBE Text Opacity").setValue(100);
    pr(n + 1, "ADBE Text Position 3D").setValue([0, 0, 0]);
    A.property(n + 1).name = A.property(n).name + " (прозрачность)";
    x = A.property(n + 1).property("ADBE Text Selectors").property(1).property("ADBE Text Expressible Amount");
    e = x.expression; b = e.replace("100 * (osc / damp);", "myTime > 0.25 / freq ? 0 : 100 * (osc / damp);");
    if (b === e) throw new Error("solidBounce: выражение кнопки изменилась (" + l.name + ")");
    x.expression = b;
};
T.pressNas = function () {
    var i, j, r, q, s;
    for (i = 0; i < T.NAS.length; i++) {
        q = T.NAS[i];
        if (typeof ntApply !== "function" || !T.nasFile().exists) { T.plug(q[0], /left/i.test(q[1]) ? "character_left" : "character_up", q[2], "in"); continue; }   // панели NAS Pro нет
        s = T.comp.selectedLayers; for (j = 0; j < s.length; j++) s[j].selected = false;
        q[0].selected = true;
        r = q[1] === "type" || q[1] === "typeglow" ? ntTypewriter(1, q[2], true, false, true) : T.nasPreset(q[1].replace(/ clean$/, ""), q[2]);   // «UpGlow clean» = та же кнопка без свечения
        if (String(r).indexOf("OK") === 0 && /glow$/i.test(q[1])) ntGlowReveal(2, "#FFE3C0", true);
        if (String(r).indexOf("OK") === 0 && /bounce$/i.test(q[1])) { try { T.solidBounce(q[0]); } catch (x) { M.log(String(x.message)); } }   // другая версия панели: выражение может отличаться
        q[0].selected = false; T.fit4k(q[0], /^NasPro/);
        if (String(r).indexOf("OK") !== 0) throw new Error("NAS Pro: " + r + " (" + q[0].name + ")");
    }
    T.NAS = [];
};

// ================= вход и предметы, снятые с готовых роликов =================
// Вход: зум 190 → 111, размытие 70 → 0, линза 169 → 500 за 1.03 с, поверх медленный отъезд 100 → 90.2 с 0.57 до 3.04 с.
// 111 % x 90.2 % = 100 %: край кадра не открывается. o.k = 1.03 — длительность, o.cy — точка зума
T.entry = function (t1, o) {
    o = o || {}; var c = T.comp, d = o.k || 1.034, i, n, p, e = [[17, 0.1], [100, 17]], a = [c.width * (o.cx || 0.5), c.height * (o.cy || 0.42)], l = c.layers.addSolid([1, 1, 1], "entry", c.width, c.height, 1);
    l.adjustmentLayer = true; T._done(l, "cam", "вход: зум, размытие, линза", 0, t1);
    i = M.fx(l, "ADBE Gaussian Blur 2"); M.fxp(l, i, "ADBE Gaussian Blur 2-0003").setValue(1); T.keys(M.fxp(l, i, "ADBE Gaussian Blur 2-0001"), [[0, T.px(70)], [d, 0]], e);
    for (n = 0; n < 2; n++) {
        i = M.fx(l, "ADBE Geometry2"); M.fxp(l, i, "ADBE Geometry2-0001").setValue(a); M.fxp(l, i, "ADBE Geometry2-0002").setValue(a); M.fxp(l, i, "ADBE Geometry2-0011").setValue(1);
        p = M.fxp(l, i, "ADBE Geometry2-0003"); if (n) T.keys(p, [[0.567, 100], [3.036, 90.2]], [17, 17]); else T.keys(p, [[0, 190], [d, 111]], e);
    }
    try { i = M.fx(l, "CC Lens"); T.keys(M.fxp(l, i, "CC Lens-0002"), [[0, 169], [d, 500]], e); } catch (x) { M.log("CC Lens нет: вход без линзы"); }
    return l;
};
// Часы за спиной: круг, 12 делений, 2 стрелки. turns — обороты минутной за сцену, o.trk — трекинг головы. Нужен T.PERSON (вырезанный человек)
T.clock = function (name, t0, t1, x, y, r, turns, o) {
    o = o || {};
    var c = T.comp, i, l, g, v, p, q, R = T.px(r), n = o.trk ? T.follow(name, o.trk, x, y, 1, t0, t1, t0) : T.nul(name, x, y, t0, t1);
    function shape(nm, al) { var a = c.layers.addShape(); T._done(a, "dep", name + " " + nm, t0, t1); T.stick(a, n, x, y); M.tr(a, "ADBE Opacity").setValue(al); return a; }
    function stroke(vv, w) { var z = vv.addProperty("ADBE Vector Graphic - Stroke"); z.property("ADBE Vector Stroke Color").setValue(T.C.cream); z.property("ADBE Vector Stroke Width").setValue(T.px(w)); z.property("ADBE Vector Stroke Line Cap").setValue(2); }
    function line(vv, a, b) { var h = new Shape(); h.vertices = [a, b]; h.closed = false; vv.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(h); }
    l = shape("циферблат", 62);
    v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    p = v.addProperty("ADBE Vector Shape - Ellipse"); p.property("ADBE Vector Ellipse Size").setValue([2 * R, 2 * R]); stroke(v, 5);
    v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    for (i = 0; i < 12; i++) { q = i * Math.PI / 6; p = i % 3 ? 0.92 : 0.86; line(v, [Math.sin(q) * R * p, -Math.cos(q) * R * p], [Math.sin(q) * R * 0.97, -Math.cos(q) * R * 0.97]); }
    stroke(v, 8);
    for (i = 0; i < 2; i++) {
        l = shape(i ? "минутная" : "часовая", 92); l.motionBlur = true;
        v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
        line(v, [0, 0], [0, -R * (i ? 0.84 : 0.62)]); stroke(v, i ? 9 : 15);
        q = turns * 360 * (i ? 1 : 1 / 12);
        T.keys(M.tr(l, "ADBE Rotate Z"), [[t0, i ? 0 : 300], [t1, (i ? 0 : 300) + q]], [40, 0.1]);
    }
    return n;
};
// Предмет на груди под углом 13° с лёгким плаванием. P — композиция (панель плагина, виджет, окно), w — ширина в кадре
T.chest = function (name, P, t0, t1, x, y, w, o) {
    o = o || {}; var N = T.inside(name, function (p) {
        var a = p.layers.add(P), z = p.layers.addNull(p.duration), s = T.px(w) / P.width * 100; a.startTime = o.src === undefined ? T.q(t0) : T.q(t0) - o.src; a.threeDLayer = true; a.motionBlur = true; z.threeDLayer = true; z.name = "положение";
        M.tr(z, "ADBE Anchor Point").setValue([0, 0, 0]); a.parent = z; M.tr(z, "ADBE Position").setValue([T.px(x), T.px(y), 0]); M.tr(z, "ADBE Orientation").setValue(o.at || [0, 13.2, 359]);
        M.tr(a, "ADBE Position").setValue([0, 0, 0]); M.tr(a, "ADBE Scale").setValue([s, s, s]);
        M.tr(a, "ADBE Position").expression = "value + [Math.sin(time*1.3)*" + T.px(4) + ", Math.cos(time*1.7)*" + T.px(5) + ", 0]";
    }), l = T.use(N, "txt", name, t0, t1);
    T.shadow(l, { op: 90, dist: 14, soft: 60 }); return l;
};
// Плашка со словом: режим «динамика». Выскакивает из нуля с наклоном 20° и садится за 0.33–0.40 с
T.plate = function (str, word, t1, o) {
    var W = o.w || str.length * o.size * 0.56 + o.size * 0.7, H = o.h || o.size * 1.22, t0 = Math.max(o.from || 0, word - 0.12), g = { group: o.group || "txt", to: o.to }, n = T.nul("плашка " + str, o.x, o.y, t0, t1), p, s, r;
    if (o.to) T.stick(n, o.to, o.x, o.y);
    p = T.text(str, t0, t1, { group: g.group, font: o.font || T.F.m, size: o.size, tr: o.tr === undefined ? -40 : o.tr, color: o.color || T.C.white, x: 0, y: 0, sh: false });
    s = T.pill("подложка " + str, -W / 2, -H / 2, W / 2, H / 2, o.r === undefined ? 10 : o.r, o.fill || [0.243, 0, 0.082], 1, t0, t1, { group: g.group, sh: o.sh }); s.moveAfter(p); T.index();
    r = [[s, 0], [p, o.size * 0.34]]; for (var i = 0; i < 2; i++) { r[i][0].setParentWithJump(n); M.tr(r[i][0], "ADBE Position").setValue([0, T.px(r[i][1])]); }
    T.keys(M.tr(n, "ADBE Scale"), [[t0, [0, 0]], [t0 + 0.2, [108, 108]], [t0 + 0.4, [100, 100]]], [[70, 10], [60, 40], [80, 10]]);
    T.keys(M.tr(n, "ADBE Rotate Z"), [[t0, (o.a || 0) + 20], [t0 + 0.4, o.a || 0]], [80, 10]);
    return n;
};
