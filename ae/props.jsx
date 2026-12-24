// props.jsx — предметы и свет комнаты для роликов. Нужны base.jsx (M) и reels.jsx (T).
// Размеры в px кадра 1080x1920. У каждого ролика свой акцент: T.ACC = [r, g, b] в common.jsx ролика.
T.ACC = [0.20, 0.47, 0.41];
T.mix = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };

// ---------- свет комнаты: красим всё, кроме человека. rows = [[t, стопы, [r, g, b] в стопах, насыщенность 0..1], …] ----------
T.room = function (t0, t1, rows, ease) {
    var c = T.comp, l = c.layers.addSolid([1, 1, 1], "room", c.width, c.height, 1), i, n, ch, k;
    l.adjustmentLayer = true; T._done(l, "dim", "\u0441\u0432\u0435\u0442 \u043a\u043e\u043c\u043d\u0430\u0442\u044b " + t0.toFixed(1), t0, t1);
    i = M.fx(l, "ADBE HUE SATURATION"); k = [];
    // у Hue/Saturation общий ползунок анимируется только целиком, поэтому насыщенность снимаем через Tint
    l.property("ADBE Effect Parade").property(i).remove();
    i = M.fx(l, "ADBE Tint"); for (n = 0; n < rows.length; n++) k.push([rows[n][0], (1 - rows[n][3]) * 100]); T.keys(M.fxp(l, i, "ADBE Tint-0003"), k, ease || [60, 40]);
    i = M.fx(l, "ADBE Exposure2"); M.fxp(l, i, "ADBE Exposure2-0001").setValue(2);
    for (ch = 0; ch < 3; ch++) {
        k = []; for (n = 0; n < rows.length; n++) k.push([rows[n][0], rows[n][1] + rows[n][2][ch]]);
        T.keys(M.fxp(l, i, "ADBE Exposure2-00" + ["08", "13", "18"][ch]), k, ease || [60, 40]);
    }
    return l;
};
// размыть только комнату, человек резкий: keys = [[t, px], …]
T.roomBlur = function (t0, t1, keys, ease) {
    var c = T.comp, l = c.layers.addSolid([1, 1, 1], "room blur", c.width, c.height, 1), i, k = [], n;
    l.adjustmentLayer = true; T._done(l, "dim", "\u0440\u0430\u0437\u043c\u044b\u0442\u0438\u0435 \u043a\u043e\u043c\u043d\u0430\u0442\u044b " + t0.toFixed(1), t0, t1);
    i = M.fx(l, "ADBE Gaussian Blur 2"); M.fxp(l, i, "ADBE Gaussian Blur 2-0003").setValue(1);
    for (n = 0; n < keys.length; n++) k.push([keys[n][0], T.px(keys[n][1])]);
    T.keys(M.fxp(l, i, "ADBE Gaussian Blur 2-0001"), k, ease || [60, 40]);
    return l;
};

// ---------- фигуры ----------
// контур по точкам. o: group, x, y (куда поставить), closed, stroke, sw, fill, al, trim [[t, % конца], …], trimEase, cap, sh, to, tin/tout (касательные)
T.path = function (name, pts, t0, t1, o) {
    o = o || {};
    var l = T.comp.layers.addShape(), v, s = new Shape(), i, p, V = [], A = [], B = [];
    T._done(l, o.group || "txt", name, t0, t1);
    v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    for (i = 0; i < pts.length; i++) { V.push([T.px(pts[i][0]), T.px(pts[i][1])]); if (o.tin) { A.push([T.px(o.tin[i][0]), T.px(o.tin[i][1])]); B.push([T.px(o.tout[i][0]), T.px(o.tout[i][1])]); } }
    s.vertices = V; if (o.tin) { s.inTangents = A; s.outTangents = B; } s.closed = !!o.closed;
    v.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(s);
    T._paint(l, v, o, t0);
    M.tr(l, "ADBE Position").setValue([T.px(o.x || 0), T.px(o.y || 0)]);
    if (o.to) T.stick(l, o.to, o.x || 0, o.y || 0);
    if (o.sh) T.shadow(l, o.sh);
    return l;
};
T.oval = function (name, x, y, w, h, t0, t1, o) {
    o = o || {};
    var l = T.comp.layers.addShape(), v;
    T._done(l, o.group || "txt", name, t0, t1);
    v = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    v.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([T.px(w), T.px(h)]);
    T._paint(l, v, o, t0);
    M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y)]);
    if (o.to) T.stick(l, o.to, x, y);
    if (o.sh) T.shadow(l, o.sh);
    if (o.anim) T.plug(l, o.anim, o.dur || 0.45, o.mode);
    return l;
};
T._paint = function (l, v, o, t0) {
    var p;
    if (o.trim) { p = v.addProperty("ADBE Vector Filter - Trim"); T.keys(p.property("ADBE Vector Trim End"), o.trim, o.trimEase || [60, 60]); }
    if (o.stroke) {
        p = v.addProperty("ADBE Vector Graphic - Stroke");
        p.property("ADBE Vector Stroke Color").setValue(o.stroke); p.property("ADBE Vector Stroke Width").setValue(T.px(o.sw || 4));
        p.property("ADBE Vector Stroke Line Cap").setValue(o.cap || 2); p.property("ADBE Vector Stroke Line Join").setValue(2);
        if (o.dash) { p.property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Dash 1").setValue(T.px(o.dash)); p.property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Gap 1").setValue(T.px(o.gap || o.dash)); }
    }
    if (o.fill) { p = v.addProperty("ADBE Vector Graphic - Fill"); p.property("ADBE Vector Fill Color").setValue(o.fill); }
    if (o.al !== undefined) M.tr(l, "ADBE Opacity").setValue(o.al * 100);
};
// карточка с мягким светом: a - цвет в центре света, b - по краям; cx, cy - где свет, r - радиус (px)
T.glowCard = function (name, a, b, t0, t1, o) {
    o = o || {};
    var l = T.card(name, b, t0, t1), i = M.fx(l, "ADBE Ramp");
    M.fxp(l, i, "ADBE Ramp-0001").setValue([T.px(o.cx === undefined ? 540 : o.cx), T.px(o.cy === undefined ? 760 : o.cy)]);
    M.fxp(l, i, "ADBE Ramp-0002").setValue(a);
    M.fxp(l, i, "ADBE Ramp-0003").setValue([T.px(o.cx === undefined ? 540 : o.cx), T.px((o.cy === undefined ? 760 : o.cy) + (o.r || 1100))]);
    M.fxp(l, i, "ADBE Ramp-0004").setValue(b); M.fxp(l, i, "ADBE Ramp-0005").setValue(2); M.fxp(l, i, "ADBE Ramp-0006").setValue(20);
    return l;
};
// кнопка с масштабом ставит слой в 100 %: возвращаем его размер s
T._size = function (l, s) { var q = M.tr(l, "ADBE Scale"), k, v, d, z; if (!q.numKeys || Math.abs(q.keyValue(q.numKeys)[0] - s) < 0.5) return l; z = s / q.keyValue(q.numKeys)[0]; for (k = 1; k <= q.numKeys; k++) { v = q.keyValue(k); for (d = 0; d < v.length; d++) v[d] *= z; q.setValueAtKey(k, v); } return l; };
// картинка: x, y - центр, w - ширина в px кадра
T.pic = function (name, item, t0, t1, x, y, w, o) {
    o = o || {};
    var l = T.comp.layers.add(item), s = T.px(w) / item.width * 100;
    T._done(l, o.group || "txt", name, t0, t1); if (l.hasAudio) l.audioEnabled = false;
    if (o.src !== undefined) { l.startTime = T.q(t0) - o.src; l.inPoint = T.q(t0); l.outPoint = T.q(t1); }
    M.tr(l, "ADBE Scale").setValue([s, s]); M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y)]);
    if (o.rot) M.tr(l, "ADBE Rotate Z").setValue(o.rot);
    if (o.to) T.stick(l, o.to, x, y);
    if (o.sh) T.shadow(l, o.sh);
    if (o.anim) { T.plug(l, o.anim, o.dur || 0.5, o.mode); T._size(l, s); }
    return l;
};
// вложенная сцена как предмет: центр в (x, y), ширина w. o.from/to/end - углы X, Y, Z: прилёт из глубины, как у панели скрипта
T.place = function (P, group, name, t0, t1, x, y, w, o) {
    o = o || {};
    var l = T.comp.layers.add(P), s = T.px(w) / P.width * 100, i, N = ["ADBE Rotate X", "ADBE Rotate Y", "ADBE Rotate Z"], a = o.dur || 0.5, z = o.grow || 1.05;
    l.startTime = o.local ? T.q(t0) : 0; if (l.hasAudio) l.audioEnabled = false;
    T._done(l, group, name, t0, t1);
    if (o.from) {
        l.threeDLayer = true; l.motionBlur = true;
        M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y), 0]);
        T.keys(M.tr(l, "ADBE Scale"), [[t0, [s * 0.45, s * 0.45, s * 0.45]], [t0 + a * 0.85, [s, s, s]], [t1, [s * z, s * z, s * z]]], [[85, 20], [85, 20], [60, 20]]);
        for (i = 0; i < 3; i++) T.keys(M.tr(l, N[i]), [[t0, o.from[i]], [t0 + a, o.at[i]], [t1, (o.end || o.at)[i]]], [[85, 15], [85, 20], [50, 20]]);
        T.keys(M.tr(l, "ADBE Opacity"), [[t0, 0], [t0 + 0.12, 100]], [30, 30]);
    } else {
        M.tr(l, "ADBE Position").setValue([T.px(x), T.px(y)]); M.tr(l, "ADBE Scale").setValue([s, s]);
        if (o.rot) M.tr(l, "ADBE Rotate Z").setValue(o.rot);
        if (o.to) T.stick(l, o.to, x, y);
        if (o.anim) { T.plug(l, o.anim, o.dur || 0.5, o.mode); T._size(l, s); }
    }
    if (o.sh !== false) T.shadow(l, o.sh || { op: 150, dist: 40, soft: 110 });
    return l;
};

// ---------- окно Mac: рисуем внутри текущей композиции, содержимое добавляет fn ----------
T.macWin = function (x0, y0, x1, y1, title, t0, t1, o) {
    o = o || {};
    var i, D = [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]], bg = o.bg || [0.13, 0.13, 0.15], g = o.group || "txt", r = o.r || 26, h = o.bar || 62;
    T.pill("окно " + title, x0, y0, x1, y1, r, bg, 1, t0, t1, { group: g, stroke: o.stroke || [1, 1, 1], sw: 2, sal: 0.16, sh: false });
    for (i = 0; i < 3; i++) T.oval("точка " + (i + 1), x0 + 36 + i * 32, y0 + h / 2, 20, 20, t0, t1, { group: g, fill: D[i] });
    T.text(title, t0, t1, { group: g, font: T.F.sb, size: o.ts || 26, tr: -10, x: (x0 + x1) / 2, y: y0 + h / 2 + 9, color: o.tc || [0.8, 0.8, 0.82], sh: false });
};
// посадить слой на другой слой-фигуру (центр фигуры = 0, 0): едет, растёт и крутится вместе с ним
T.on = function (l, base, dx, dy) { l.setParentWithJump(base); M.tr(l, "ADBE Position").setValue([T.px(dx), T.px(dy)]); return l; };
// кнопка-пилюля с текстом: центр (x, y)
T.btn = function (name, str, x, y, w, h, fill, tc, t0, t1, o) {
    o = o || {};
    var a = T.pill(name, x - w / 2, y - h / 2, x + w / 2, y + h / 2, o.r === undefined ? h / 2 : o.r, fill, o.al === undefined ? 1 : o.al, t0, t1, { group: o.group, stroke: o.stroke, sw: o.sw, sal: o.sal, sh: o.sh, anim: o.anim === null ? null : (o.anim || "scale_bounce"), dur: o.dur || 0.45, to: o.to }), b;
    if (str) { b = T.text(str, t0, t1, { group: o.group, font: o.font || T.F.sb, size: o.size || h * 0.46, tr: -20, x: x, y: y, color: tc, sh: false, name: name + " текст" }); T.on(b, a, 0, (o.size || h * 0.46) * 0.35); }
    return [a, b];
};

// ---------- график скорости: сетка, кривая, точка бежит по ней ----------
// (x0, y0) - левый нижний угол, w, h; k = [x1, y1, x2, y2] - ручки Безье как в CSS; a, b - время пробега
T.curve = function (name, x0, y0, w, h, k, a, b, t0, t1, o) {
    o = o || {};
    var out = {}, i, col = o.color || T.C.white, P = [[x0, y0], [x0 + w, y0 - h]], ts = [], vs = [], n, u, t, x, y, f, g = o.group || "txt";
    if (o.grid !== false) {
        for (i = 0; i <= 4; i++) {
            T.path(name + " сетка г" + i, [[x0, y0 - h * i / 4], [x0 + w, y0 - h * i / 4]], t0, t1, { group: g, stroke: col, sw: 2, al: i ? 0.12 : 0.4 });
            T.path(name + " сетка в" + i, [[x0 + w * i / 4, y0], [x0 + w * i / 4, y0 - h]], t0, t1, { group: g, stroke: col, sw: 2, al: i ? 0.12 : 0.4 });
        }
    }
    // точка: идёт по кривой, время линейное, поэтому видно и разгон, и торможение
    f = T.comp.frameDuration;
    function bz(p1, p2, u) { return 3 * (1 - u) * (1 - u) * u * p1 + 3 * (1 - u) * u * u * p2 + u * u * u; }
    out.at = function (q) { var lo = 0, hi = 1, m, z; if (q <= 0) return 0; if (q >= 1) return 1; for (z = 0; z < 24; z++) { m = (lo + hi) / 2; if (bz(k[0], k[2], m) < q) lo = m; else hi = m; } return bz(k[1], k[3], lo); };
    // линия ровно догоняет точку: длина пути по шагам
    var N = 160, L = [0], px = 0, py = 0, TR = [];
    for (i = 1; i <= N; i++) { x = i / N; y = out.at(x); L.push(L[i - 1] + Math.sqrt(Math.pow((x - px) * w, 2) + Math.pow((y - py) * h, 2))); px = x; py = y; }
    for (t = a; t <= b + 1e-6; t += f) { u = (t - a) / (b - a); x = Math.min(1, Math.max(0, u)); y = out.at(x); ts.push(T.q(t)); vs.push([T.px(x0 + w * x), T.px(y0 - h * y)]); TR.push(L[Math.round(x * N)] / L[N] * 100); }
    out.line = T.path(name + " линия", P, t0, t1, { group: g, stroke: o.line || T.ACC, sw: o.sw || 9, tin: [[0, 0], [(k[2] - 1) * w, (1 - k[3]) * h]], tout: [[k[0] * w, -k[1] * h], [0, 0]], trim: [[a, 0], [b, 100]] });
    var tm = out.line.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
    while (tm.numKeys) tm.removeKey(1);
    tm.setValuesAtTimes(ts, TR);
    if (o.dot !== false) {
        out.dot = T.oval(name + " точка", x0, y0, o.ds || 30, o.ds || 30, t0, t1, { group: g, fill: col });
        M.tr(out.dot, "ADBE Position").setValuesAtTimes(ts, vs);
    }
    out.ts = ts;
    return out;
};
// двигать слой по той же кривой: prop - позиция, A, B - точки в px кадра
T.ride = function (l, cv, A, B, a, b) {
    var ts = cv.ts, vs = [], i, y, P = M.tr(l, "ADBE Position");
    for (i = 0; i < ts.length; i++) { y = cv.at((ts[i] - a) / (b - a)); vs.push([T.px(A[0] + (B[0] - A[0]) * y), T.px(A[1] + (B[1] - A[1]) * y)]); }
    P.setValuesAtTimes(ts, vs); l.motionBlur = true;
    return l;
};

// ---------- число, которое бежит: формат делает выражение в самом тексте ----------
T.count = function (name, from, to, a, b, t0, t1, o) {
    var l = T.text(String(to), t0, t1, o), q = l.property("ADBE Text Properties").property("ADBE Text Document"), d = q.value, s = "var a=" + a + ",b=" + b + ",f=" + from + ",g=" + to + ";var p=time<=a?0:(time>=b?1:(time-a)/(b-a));p=1-Math.pow(1-p,3);var v=Math.round(f+(g-f)*p)+'';var r='';for(var i=0;i<v.length;i++){if(i&&(v.length-i)%3==0)r+=' ';r+=v.charAt(i);}r+=" + (o.unit ? "'" + o.unit + "'" : "''") + ";";
    // o.trs = [после 0 6 8 9, после остальных]: у Templegarten круглые цифры шире своего места и слипаются
    s += o.trs ? "var S=style.setText(r);for(var j=0;j<r.length;j++)S=S.setTracking('0689'.indexOf(r.charAt(j))>=0?" + o.trs[0] + ":" + o.trs[1] + ",j,1);S;" : "r;";
    if (o.it) { d.fauxItalic = true; q.setValue(d); }
    q.expression = s;
    l.name = "TM " + (o.group || "txt") + " \u00b7 " + name;
    return l;
};

// ---------- телефон: содержимое (вложенная сцена 9:19.5) под рамкой ----------
// P - композиция экрана 900x1900; возвращает композицию телефона 1000x2000
T.phone = function (name, P, t0, t1) {
    return T.inside(name, function (p) {
        var fr = M.importFile(MAT + "рамка телефона.png"), s = 0.92, l, W = 1945 * s / 2, H = 4210 * s / 2;
        // рамка 2449x4899, экран x 266..2211, y 387..4597; ширина рамки в кадре телефона = 2449 * s / 2 px
        l = p.layers.add(P); l.startTime = 0; T._done(l, "txt", "экран", t0, t1);
        M.tr(l, "ADBE Scale").setValue([(W + 14) * T.k / P.width * 100, (W + 14) * T.k / P.width * 100]); M.tr(l, "ADBE Position").setValue([p.width / 2, p.height / 2]);
        var k = P.width / (W + 14); T.round(l, 0, 0, P.width, P.height, 118 * k);
        T.pic("рамка", fr, t0, t1, 540 + (2449 / 2 - 1238.5) * s / 2, 1000 + (4899 / 2 - 2492) * s / 2, 2449 * s / 2, {});
    }, 1080, 2000);
};

// панель в кадр под углом, из глубины
T.tilt = function (P, t0, t1, x, y, w, o) {
    o = o || {};
    return T.place(P, o.group || "txt", o.name || "\u043f\u0430\u043d\u0435\u043b\u044c", t0, t1, x, y, w * 2300 / 1980, { local: true, from: o.from || [62, -55, -24], at: o.at || [30, 26, -9], end: o.end || [22, 14, -5], dur: o.dur || 0.5, grow: o.grow });
};
// курсор мыши: остриё стоит ровно в (x, y)
T.cursor = function (name, t0, t1, h, o) {
    o = o || {};
    var l = T.path(name, [[0, 0], [0, 62], [14, 49], [24, 72], [34, 68], [24, 45], [44, 45]], t0, t1, { group: o.group, closed: true, stroke: [1, 1, 1], sw: 6 * 74 / h * h / 74, fill: [0.05, 0.05, 0.06] });
    M.tr(l, "ADBE Scale").setValue([h / 74 * 100, h / 74 * 100]);
    T.shadow(l, { op: 120, soft: 24 });
    return l;
};
// путь курсора и нажатия: way = [[t, x, y], …], clicks = [t, …]
T.move = function (l, way, clicks, h) {
    var i, k = [], s = h / 74 * 100, S = [];
    for (i = 0; i < way.length; i++) k.push([way[i][0], [T.px(way[i][1]), T.px(way[i][2])]]);
    T.keys(M.tr(l, "ADBE Position"), k, [85, 20]);
    for (i = 0; i < clicks.length; i++) { S.push([clicks[i] - 0.07, [s, s]]); S.push([clicks[i], [s * 0.8, s * 0.8]]); S.push([clicks[i] + 0.12, [s, s]]); }
    if (S.length) T.keys(M.tr(l, "ADBE Scale"), S, [50, 50]);
    return l;
};
// рамка выделения слоя, как в After Effects: 8 точек
T.select = function (name, x0, y0, x1, y1, t0, t1, o) {
    o = o || {}; var i, j, g = o.group || "txt", col = o.color || T.C.white, d = o.d || 14;
    T.path(name, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], t0, t1, { group: g, closed: true, stroke: col, sw: 3, to: o.to });
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) if (i !== 1 || j !== 1) T.pill(name + " точка " + i + j, (x0 + (x1 - x0) * i / 2) - d / 2, (y0 + (y1 - y0) * j / 2) - d / 2, (x0 + (x1 - x0) * i / 2) + d / 2, (y0 + (y1 - y0) * j / 2) + d / 2, 2, col, 1, t0, t1, { group: g, sh: false, to: o.to });
};
