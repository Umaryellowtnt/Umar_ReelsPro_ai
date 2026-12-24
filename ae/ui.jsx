// ui.jsx — интерфейс вместо рисованных предметов: iOS, macOS, мессенджер, стекло (U.*). Нужны base.jsx, reels.jsx, props.jsx.
// Правило: на экране может быть только то, что человек видит в телефоне или в After Effects. Ящиков, весов, монет, человечков нет.
var U = { DIR: MAT + "иконки/", R: "SFProDisplay-Regular" };
U.C = { blue: [0.04, 0.52, 1], rp: [0.106, 0.247, 0.941], gray: [0.56, 0.56, 0.58], dark: [0.11, 0.11, 0.118], dark2: [0.17, 0.17, 0.18], light: [0.93, 0.93, 0.945], ink: [0.07, 0.07, 0.08],
        green: [0.19, 0.82, 0.35], red: [1, 0.27, 0.23], white: [1, 1, 1], tgb: [0.055, 0.086, 0.129], tgh: [0.09, 0.129, 0.169], tgm: [0.094, 0.145, 0.2], tga: [0.37, 0.71, 0.97], tgs: [0.44, 0.52, 0.6] };
// вложенная сцена, которая нужна нескольким сценам: собирается один раз
// светлая тема: U.lt = true в common.jsx ролика
U.lt = false; U.bg = function () { return U.lt ? [1, 1, 1] : [0, 0, 0]; }; U.fg = function () { return U.lt ? U.C.ink : U.C.white; };
U.once = function (name, fn, w, h) { return T.find(T.N(name)) || T.inside(name, fn, w, h); };
U.t = function (str, x, y, size, col, o) { o = o || {}; return T.text(str, o.t0 || 0, o.t1 || T.comp.duration, { group: o.group, font: o.font || U.R, size: size, tr: o.tr === undefined ? -8 : o.tr, sp: 0, an: o.an || "l", x: x, y: y, color: col, sh: false, name: o.name, al: o.al }); };
U.len = function (str, size) { var i, w = 0, ch; for (i = 0; i < str.length; i++) { ch = str.charAt(i); w += /[ .,:!|il1'()]/.test(ch) ? 0.27 : (/[шщжмюфыШЩЖМЮФЫmwMW@]/.test(ch) ? 0.80 : (/[А-ЯA-Z]/.test(ch) ? 0.68 : 0.525)); } return w * size; };
U.ramp = function (l, a, b, x0, y0, x1, y1, radial) { var i = M.fx(l, "ADBE Ramp"); M.fxp(l, i, "ADBE Ramp-0001").setValue([T.px(x0), T.px(y0)]); M.fxp(l, i, "ADBE Ramp-0002").setValue(a); M.fxp(l, i, "ADBE Ramp-0003").setValue([T.px(x1), T.px(y1)]); M.fxp(l, i, "ADBE Ramp-0004").setValue(b); if (radial) M.fxp(l, i, "ADBE Ramp-0005").setValue(2); M.fxp(l, i, "ADBE Ramp-0006").setValue(12); return l; };
U.pic = function (file) { return M.importFile(U.DIR + file); };

// ---------- иконка программы 240x240: own (свой логотип), tg, ae, pr, dv, msg, rem ----------
U.icon = function (kind) {
    return U.once("иконка " + kind, function (p) {
        var z = p.duration, l, i, a, A = { ae: ["Ae", [0, 0, 0.357], [0.6, 0.6, 1]], pr: ["Pr", [0.165, 0, 0.24], [0.89, 0.55, 1]], ps: ["Ps", [0, 0.12, 0.21], [0.19, 0.66, 1]] }[kind];
        if (A) { T.pill("фон", 0, 0, 240, 240, 54, A[1], 1, 0, z, { sh: false }); U.t(A[0], 120, 158, 118, A[2], { an: "c", font: T.F.sb, tr: -20 }); }
        if (kind === "own") { l = File(U.DIR + "знак.png").exists ? T.pic("знак", U.pic("знак.png"), 0, z, 120, 120, 240) : T.pill("фон", 0, 0, 240, 240, 54, U.C.rp, 1, 0, z, { sh: false }); if (/знак/.test(l.name)) T.round(l, 0, 0, l.source.width, l.source.height, l.source.width * 0.225); }   // свой логотип: материалы/иконки/знак.png, квадрат
        if (kind === "tg") { l = T.pill("фон", 0, 0, 240, 240, 54, U.C.white, 1, 0, z, { sh: false }); U.ramp(l, [0.17, 0.67, 0.93], [0.13, 0.55, 0.86], 120, 0, 120, 240); T.path("самолёт", [[44, 118], [190, 58], [166, 184], [122, 152], [100, 172], [96, 138], [158, 82], [80, 131]], 0, z, { closed: true, fill: U.C.white, x: 0, y: 4 }); }
        if (kind === "msg") { l = T.pill("фон", 0, 0, 240, 240, 54, U.C.white, 1, 0, z, { sh: false }); U.ramp(l, [0.36, 0.93, 0.42], [0.10, 0.75, 0.22], 120, 0, 120, 240); T.oval("облако", 120, 112, 160, 130, 0, z, { fill: U.C.white }); T.path("хвост", [[70, 146], [58, 192], [112, 172]], 0, z, { closed: true, fill: U.C.white }); }
        if (kind === "rem") { T.pill("фон", 0, 0, 240, 240, 54, U.C.white, 1, 0, z, { sh: false }); for (i = 0; i < 3; i++) { a = [U.C.blue, U.C.red, [1, 0.62, 0.04]][i]; T.oval("точка " + i, 56, 68 + i * 52, 26, 26, 0, z, { fill: a }); T.path("линия " + i, [[88, 68 + i * 52], [200, 68 + i * 52]], 0, z, { stroke: [0.82, 0.82, 0.84], sw: 5 }); } }
        if (kind === "dv") { l = T.pill("фон", 0, 0, 240, 240, 54, U.C.white, 1, 0, z, { sh: false }); U.ramp(l, [0.23, 0.26, 0.30], [0.07, 0.08, 0.10], 120, 0, 120, 240); for (i = 0; i < 3; i++) { a = (-90 + i * 120) * Math.PI / 180; T.oval("лепесток " + i, 120 + Math.cos(a) * 40, 124 + Math.sin(a) * 40, 68, 68, 0, z, { fill: [[0.27, 0.68, 0.95], [0.93, 0.36, 0.36], [0.67, 0.86, 0.33]][i] }); } }
    }, 240, 240);
};
U.ico = function (kind, x, y, s, t0, t1, o) { o = o || {}; var l = T.place(U.icon(kind), o.group || "txt", "иконка " + kind, t0 || 0, t1 || T.comp.duration, x, y, s, { sh: false, anim: o.anim, dur: o.dur }); if (o.circle) T.round(l, 12 * T.k, 12 * T.k, 216 * T.k, 216 * T.k, 108 * T.k); return l; };

// ---------- поставить карточку интерфейса в кадр ----------
// o.r - скругление (px карточки), o.blur - матовое стекло под ней, o.how: up | pop | none, o.out - время ухода, o.tilt = [X, Y, Z] лёгкий наклон с доводкой
U.put = function (P, name, t0, t1, x, y, w, o) {
    o = o || {}; var g = o.group || "txt", l, b = null, s = T.px(w) / P.width * 100, d = o.dur || 0.6, how = o.how || "up", L, i, q, S = [], Q = [], O = [], E, z = o.grow || 1.0;
    if (o.blur) { b = T.pill(name + " стекло", x - w / 2, y - w * P.height / P.width / 2, x + w / 2, y + w * P.height / P.width / 2, (o.r || 50) * w * T.k / P.width, [1, 1, 1], 1, t0, t1, { group: g, sh: false }); b.adjustmentLayer = true; i = M.fx(b, "ADBE Gaussian Blur 2"); M.fxp(b, i, "ADBE Gaussian Blur 2-0001").setValue(T.px(o.blur)); M.fxp(b, i, "ADBE Gaussian Blur 2-0003").setValue(1); }
    l = T.comp.layers.add(P); l.startTime = 0; if (l.hasAudio) l.audioEnabled = false; T._done(l, g, name, t0, t1); l.motionBlur = true;
    if (o.r) T.round(l, 0, 0, P.width, P.height, T.px(o.r));
    if (o.sh !== false) T.shadow(l, o.sh || { op: 95, dist: 16, soft: 70 });
    L = [[l, s]]; if (b) L.push([b, 100]);
    for (i = 0; i < L.length; i++) {
        q = L[i][1]; S = []; Q = []; O = [];
        if (how === "up") { Q = [[t0, [T.px(x), T.px(y + (o.from || 170))]], [t0 + d * 0.62, [T.px(x), T.px(y - 7)]], [t0 + d, [T.px(x), T.px(y)]]]; S = [[t0, [q * 0.90, q * 0.90]], [t0 + d * 0.62, [q * 1.006, q * 1.006]], [t0 + d, [q, q]], [t1 - 0.02, [q * z, q * z]]]; E = [[50, 5], [85, 40], [60, 20], [30, 20]]; }
        else if (how === "pop") { S = [[t0, [q * 0.5, q * 0.5]], [t0 + d * 0.55, [q * 1.04, q * 1.04]], [t0 + d, [q, q]], [t1 - 0.02, [q * z, q * z]]]; E = [[50, 5], [85, 40], [60, 20], [30, 20]]; }
        M.tr(L[i][0], "ADBE Position").setValue([T.px(x), T.px(y)]);
        if (Q.length) T.keys(M.tr(L[i][0], "ADBE Position"), Q, [[50, 5], [85, 40], [60, 20]]);
        if (S.length) T.keys(M.tr(L[i][0], "ADBE Scale"), S, E); else M.tr(L[i][0], "ADBE Scale").setValue([q, q]);
        if (how !== "none") O = [[t0, 0], [t0 + 0.14, 100]];
        if (o.out) { O.push([o.out, 100]); O.push([o.out + 0.16, 0]); }
        if (O.length) T.keys(M.tr(L[i][0], "ADBE Opacity"), O, [30, 30]);
    }
    return l;
};
// стеклянная капсула с иконкой и подписью: comp по ширине текста, высота 190
U.cap = function (name, kind, title, sub, o) {
    o = o || {}; var W = o.w || Math.round(Math.max(U.len(title, 62), sub ? U.len(sub, 40) : 0) + (kind ? 238 : 110));
    return T.inside("капсула " + name, function () {
        T.pill("подложка", 2, 2, W - 2, 188, 62, o.fill || U.C.dark, o.al === undefined ? 0.58 : o.al, 0, T.comp.duration, { stroke: U.C.white, sw: 2.5, sal: 0.26, sh: false });
        if (kind) U.ico(kind, 105, 95, 128);
        U.t(title, kind ? 194 : W / 2, sub ? 88 : 117, 62, o.tc || U.C.white, { font: T.F.sb, an: kind ? "l" : "c" }); if (sub) U.t(sub, kind ? 196 : W / 2, 142, 40, o.sc || [0.78, 0.78, 0.8], { an: kind ? "l" : "c" });
    }, W, 190);
};
// уведомление iOS 1000x210: иконка, заголовок, строка, время
U.notif = function (name, kind, title, text, when, o) {
    o = o || {}; var dk = !o.lt;
    return T.inside("уведомление " + name, function () {
        T.pill("подложка", 2, 2, 998, 208, 58, dk ? [0.14, 0.14, 0.155] : [0.95, 0.95, 0.965], dk ? 0.72 : 0.92, 0, T.comp.duration, { stroke: U.C.white, sw: 2, sal: dk ? 0.16 : 0.5, sh: false });
        U.ico(kind, 108, 105, 128); U.t(title, 200, 92, 46, dk ? U.C.white : U.C.ink, { font: T.F.sb }); U.t(text, 200, 150, 44, dk ? [0.86, 0.86, 0.88] : [0.2, 0.2, 0.22]); U.t(when || "сейчас", 956, 90, 36, U.C.gray, { an: "r" });
    }, 1000, 210);
};
// ---------- пузырь переписки: рисуем в текущей композиции. side: "r" - мой, "l" - чужой. y - верх; возвращает { l, h, w } ----------
U.bub = function (name, str, side, y, t0, t1, o) {
    o = o || {}; var S = str.split("\r"), z = o.size || 50, lh = z * 1.22, w = 0, h = S.length * lh + z * 0.86, i, a, X, KID = [], col = o.fill || (side === "r" ? U.C.blue : (U.lt ? [0.914, 0.914, 0.925] : [0.17, 0.17, 0.185])), tc = o.tc || (side === "r" ? U.C.white : U.fg()), tl, k;
    for (i = 0; i < S.length; i++) w = Math.max(w, U.len(S[i], z)); w = o.w || Math.max(w + z * 1.35, 120); X = side === "r" ? (o.xr || 1000) - w : (o.xl || 80);
    k = side === "r" ? 1 : -1;
    tl = T.path(name + " хвост", [[-34 * k, -40], [2 * k, -40], [20 * k, 0], [-34 * k, -4]], t0, t1, { closed: true, fill: col, x: 0, y: 0, group: o.group, tin: [[0, 0], [0, 0], [-14 * k, 0], [20 * k, 4]], tout: [[0, 0], [0, 22], [-20 * k, 2], [0, 0]] });
    a = T.pill(name, X, y, X + w, y + h, Math.min(h / 2, z * 0.95), col, 1, t0, t1, { group: o.group, sh: o.sh === undefined ? false : o.sh });
    T.on(tl, a, k * w / 2, h / 2); KID = [a, tl];
    for (i = 0; i < S.length; i++) { X = T.text(S[i], o.tt || t0, t1, { group: o.group, font: o.font || T.F.m, size: z, tr: -12, sp: 0, an: "l", x: 0, y: 0, color: tc, sh: false, name: name + " текст " + (i + 1) }); T.on(X, a, -w / 2 + z * 0.62, -h / 2 + z * 0.43 + lh * (i + 0.78)); KID.push(X); }
    // вылет как в iMessage: из угла с хвостом, без наклона
    if (o.anim !== null) { var d = o.dur || 0.42, X0 = side === "r" ? (o.xr || 1000) - w / 2 : (o.xl || 80) + w / 2, Y0 = y + h / 2; T.keys(M.tr(a, "ADBE Scale"), [[t0, [55, 55]], [t0 + d * 0.6, [102.5, 102.5]], [t0 + d, [100, 100]]], [[60, 10], [80, 35], [60, 20]]); T.keys(M.tr(a, "ADBE Position"), [[t0, [T.px(X0 + k * w * 0.225), T.px(Y0 + h * 0.225 + 30)]], [t0 + d * 0.6, [T.px(X0 - k * w * 0.0125), T.px(Y0 - h * 0.0125)]], [t0 + d, [T.px(X0), T.px(Y0)]]], [[60, 10], [80, 35], [60, 20]]); for (i = 0; i < KID.length; i++) T.keys(M.tr(KID[i], "ADBE Opacity"), [[t0, 0], [t0 + 0.1, 100]], [30, 30]); a.motionBlur = true; }
    return { l: a, h: h, w: w };
};
// «печатает»: три точки в пузыре
U.dots = function (name, y, t0, t1, o) {
    o = o || {}; var z = (o.size || 50) / 50, b = U.bub(name, " ", "l", y, t0, t1, { w: 170 * z, size: o.size || 50, xl: o.xl, group: o.group, fill: o.fill, sh: o.sh }), i, d;
    for (i = 0; i < 3; i++) { d = T.oval(name + " точка " + i, 0, 0, 22 * z, 22 * z, t0 + 0.1, t1, { fill: [0.65, 0.65, 0.68], group: o.group }); T.on(d, b.l, (-40 + i * 40) * z, 0); M.tr(d, "ADBE Opacity").expression = "50+50*Math.sin((time-" + t0 + ")*8-" + i * 0.9 + ")"; }
    return b;
};
// колёсико загрузки iOS
U.spin = function (name, x, y, r, t0, t1, col, o) { o = o || {}; var n = T.nul(name, x, y, t0, t1), i, a, l; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; l = T.path(name + " " + i, [[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r]], t0, t1, { stroke: col || U.C.white, sw: r * 0.2, group: o.group }); M.tr(l, "ADBE Opacity").expression = "f=(time*1.1-" + i / 8 + ")%1;100-78*((f+1)%1)"; } return n; };

// ---------- Telegram: закрытый канал. rows = [[вид, время, …]]: ["post", t, видео, "подпись"], ["row", t, иконка, "заголовок", "строка"] ----------
U.channel = function (name, rows, o) {
    o = o || {}; var W = 940, H = o.h || 1240;
    return T.inside("канал " + name, function (p) {
        var z = p.duration, i, r, y = 196, l, t, n, g; T.pill("фон", 0, 0, W, H, 0, U.C.tgb, 1, 0, z, { sh: false });
        for (i = 0; i < rows.length; i++) {
            r = rows[i]; t = r[1];
            if (r[0] === "post") { n = T.inside("канал " + name + " пост " + i, function () { T.pill("пузырь", 0, 0, 640, 560, 40, U.C.tgm, 1, 0, z, { sh: false }); l = T.inside("канал " + name + " видео " + i, function () { T.pic("видео", r[2], t, z, 314, r[6] || 240, 628, { src: r[5] || 0 }); }, 628, 452); g = T.place(l, "txt", "видео", 0, z, 320, 232, 628, { sh: false }); T.round(g, 0, 0, l.width, l.height, T.px(34)); U.t(r[3], 28, 520, 42, U.C.white); }, 640, 560); l = U.put(n, "пост " + i, t, z, 28 + 320, y + 280, 640, { sh: false, from: 80 }); y += 584; }
            if (r[0] === "row") { n = T.inside("канал " + name + " строка " + i, function () { T.pill("пузырь", 0, 0, 800, 156, 40, U.C.tgm, 1, 0, z, { sh: false }); if (r[2]) U.ico(r[2], 88, 78, 104); else { T.oval("круг", 88, 78, 104, 104, 0, z, { fill: U.C.tga }); T.path("плей", [[-14, -22], [24, 0], [-14, 22]], 0, z, { closed: true, fill: U.C.white, stroke: U.C.white, sw: 6, x: 88, y: 78 }); } U.t(r[3], 164, 72, 46, U.C.white, { font: T.F.sb }); U.t(r[4], 164, 122, 36, U.C.tgs); }, 800, 156); U.put(n, "строка " + i, t, z, 28 + 400, y + 78, 800, { sh: false, from: 80 }); y += 178; }
        }
        T.pill("шапка", 0, 0, W, 166, 0, U.C.tgh, 1, 0, z, { sh: false }); T.path("назад", [[22, -26], [-6, 0], [22, 26]], 0, z, { stroke: U.C.tga, sw: 7, x: 42, y: 84 });
        U.ico("own", 142, 84, 128, 0, z, { circle: true }); U.t("Reels Pro", 226, 78, 50, U.C.white, { font: T.F.sb });
        // замок рядом с названием, как у закрытого канала в Telegram
        T.pill("замок", 452, 50, 484, 76, 6, U.C.tgs, 1, 0, z, { sh: false }); T.path("дужка", [[-9, 0], [-9, -10], [0, -19], [9, -10], [9, 0]], 0, z, { stroke: U.C.tgs, sw: 5, x: 468, y: 51, tin: [[0, 0], [0, 0], [-8, 0], [0, -8], [0, 0]], tout: [[0, 0], [0, -8], [8, 0], [0, 0], [0, 0]] });
        U.t("закрытый канал", 226, 130, 38, U.C.tgs); for (i = 0; i < 3; i++) T.oval("меню " + i, 888, 64 + i * 20, 9, 9, 0, z, { fill: U.C.tgs });
        if (o.foot !== false) { T.pill("низ", 0, H - 118, W, H, 0, U.C.tgh, 1, 0, z, { sh: false }); U.t(o.foot || "ОТКРЫТЬ КАНАЛ", W / 2, H - 46, 42, U.C.tga, { an: "c", font: T.F.m }); }
    }, W, H);
};
// светлая «студия»: как экран Apple, мягкая тень к краям
U.studio = function (name, t0, t1, o) { o = o || {}; return T.glowCard(name, o.a || [0.965, 0.965, 0.972], o.b || [0.86, 0.865, 0.885], t0, t1, { cx: 540, cy: o.cy || 860, r: 1250 }); };
// ---------- экран блокировки: часы бегут. clock = [[t, минуты с полуночи], …] ----------
U.lock = function (name, t0, t1, clock, o) {
    o = o || {}; var l, d, s = "var m=0;", i, g;
    if (o.wall) { l = T.clip(name + " обои", M.importFile(o.wall), t0, t1, { src: o.src || 0, zoom: 1 }); M.tr(l, "ADBE Rotate Z").setValue(o.wrot || 0); M.tr(l, "ADBE Scale").setValue([o.ws || 100, o.ws || 100]); M.tr(l, "ADBE Position").setValue([T.px(o.wx || 540), T.px(o.wy || 960)]); T.nm(l, "card", name + " обои"); T.put(l, "card"); if (o.wb !== undefined) T.bright(l, o.wb, 1); }
    else T.card(name + " фон", o.bg || [0.03, 0.03, 0.035], t0, t1);
    T.text(o.day || "\u043f\u043e\u043d\u0435\u0434\u0435\u043b\u044c\u043d\u0438\u043a", t0, t1, { font: T.F.sb, size: 58, tr: -10, sp: 0, x: 540, y: o.y ? o.y - 230 : 400, color: U.C.white, al: 0.85, sh: false, name: name + " день" });
    d = T.text("9:41", t0, t1, { font: T.F.sb, size: 300, tr: -20, x: 540, y: o.y || 650, color: U.C.white, al: 0.94, sh: false, name: name + " часы" });
    s = "var K=" + JSON2(clock) + ",m=K[0][1];for(var i=1;i<K.length;i++)if(time>=K[i-1][0])m=ease(time,K[i-1][0],K[i][0],K[i-1][1],K[i][1]);m=Math.floor(m)%1440;var h=Math.floor(m/60),n=m%60;h+':'+(n<10?'0':'')+n;";
    d.property("ADBE Text Properties").property("ADBE Text Document").expression = s;
    T.pill(name + " полоска", 370, 1872, 710, 1884, 6, U.C.white, 0.9, t0, t1, { sh: false });
    return d;
};
function JSON2(a) { if (a instanceof Array) { var o = [], i; for (i = 0; i < a.length; i++) o.push(JSON2(a[i])); return "[" + o.join(",") + "]"; } return typeof a === "string" ? "'" + a + "'" : String(a); }
// ---------- переписка на весь экран: шапка с кружком и именем ----------
U.chat = function (name, who, t0, t1, o) {
    o = o || {}; var l; T.card(name + " фон", o.bg || U.bg(), t0, t1);
    T.path(name + " назад", [[24, -30], [-6, 0], [24, 30]], t0, t1, { stroke: U.C.blue, sw: 9, x: 74, y: 262 });
    l = T.oval(name + " кружок", 540, 236, 136, 136, t0, t1, { fill: U.C.white }); U.ramp(l, o.a || [0.66, 0.69, 0.76], o.b || [0.44, 0.47, 0.55], 540, 168, 540, 304);
    T.text(who.charAt(0), t0, t1, { font: T.F.sb, size: 70, tr: 0, x: 540, y: 261, color: U.C.white, sh: false, name: name + " буква" });
    T.text(who, t0, t1, { font: T.F.m, size: 42, tr: -10, sp: 0, x: 540, y: 360, color: U.fg(), sh: false, name: name + " имя" });
    return l;
};
U.small = function (str, t0, t1, x, y, o) { o = o || {}; return T.text(str, t0, t1, { font: T.F.m, size: o.size || 34, tr: -5, sp: 0, an: o.an || "c", x: x, y: y, color: o.color || U.C.gray, sh: false, anim: o.anim, dur: o.dur }); };
// ---------- настоящая запись After Effects, камера ходит по экрану. K = [[t, px, py, масштаб %], …] в точках записи 3450x2128 ----------
U.ae = function (name, t0, t1, src, K, ease, o) {
    o = o || {}; var l = T.clip(name, T.item(686), t0, t1, { src: src, speed: o.speed }), P = [], S = [], i, s, p; T.bright(l, o.ev === undefined ? 0 : o.ev, o.sat || 0.95);
    for (i = 0; i < K.length; i++) { s = K[i][3]; P.push([K[i][0], [T.px(540 - (K[i][1] - 1725) * s / 100), T.px((o.cy || 960) - (K[i][2] - 1064) * s / 100)]]); S.push([K[i][0], [s * T.k, s * T.k]]); }
    T.keys(M.tr(l, "ADBE Position"), P, ease || [70, 40]); T.keys(M.tr(l, "ADBE Scale"), S, ease || [70, 40]); l.motionBlur = true; return l;
};
// номер шага: стеклянный кружок с цифрой
U.step = function (n, t0, t1, x, y, o) { o = o || {}; var P = U.once("шаг " + n, function () { T.oval("круг", 120, 120, 232, 232, 0, T.comp.duration, { fill: U.C.dark, al: 0.5 }); T.oval("край", 120, 120, 232, 232, 0, T.comp.duration, { stroke: U.C.white, sw: 3, al: 0.35 }); U.t(n, 120, 164, 128, U.C.white, { an: "c", font: T.F.sb }); }, 240, 240); return U.put(P, "шаг " + n, t0, t1, x, y, o.w || 210, { how: "pop", blur: 26, r: 120, dur: 0.5, out: o.out, grow: 1.02 }); };
// ---------- окно iOS «Да / Нет»: hi = [[t, 0 - левая | 1 - правая], …] подсветка кнопок ----------
U.alert = function (name, title, text, L, R, hi) {
    return T.inside("окно " + name, function () {
        var z = T.comp.duration, i, l, F = U.lt ? [0.96, 0.96, 0.97] : [0.15, 0.15, 0.165], s = U.lt ? [0.72, 0.72, 0.75] : [0.35, 0.35, 0.38]; T.pill("подложка", 0, 0, 820, 440, 76, F, 0.94, 0, z, { sh: false });
        U.t(title, 410, 118, 56, U.fg(), { an: "c", font: T.F.sb }); U.t(text, 410, 200, 46, U.lt ? [0.25, 0.25, 0.28] : [0.8, 0.8, 0.83], { an: "c" });
        for (i = 0; i < 2; i++) T.pill("кнопка " + i, 34 + i * 384, 286, 402 + i * 384, 406, 60, U.lt ? [0.88, 0.88, 0.90] : [0.27, 0.27, 0.29], 1, 0, z, { sh: false });
        for (i = 0; i < hi.length; i++) { l = T.pill("нажата " + i, 34 + hi[i][1] * 384, 286, 402 + hi[i][1] * 384, 406, 60, U.C.blue, 1, hi[i][0], i + 1 < hi.length ? hi[i + 1][0] : z, { sh: false }); T.keys(M.tr(l, "ADBE Scale"), [[hi[i][0], [94, 94]], [hi[i][0] + 0.2, [100, 100]]], [[40, 20], [80, 20]]); }
        for (i = 0; i < 2; i++) { l = U.t(i ? R : L, 218 + i * 384, 364, 50, U.fg(), { an: "c", font: T.F.sb }); l.property("ADBE Text Properties").property("ADBE Text Document").expression = "var H=" + JSON2(hi) + ",a=-1;for(var j=0;j<H.length;j++)if(time>=H[j][0])a=H[j][1];style.setFillColor(a==" + i + "?[1,1,1]:" + JSON2(U.fg()) + ");"; }
    }, 820, 440);
};
// ---------- список чатов: rows = [[имя, строка, время, цвет кружка], …]; gone = [[номер, t], …] - строка гаснет ----------
U.list = function (name, title, rows, t0, t1, gone, o) {
    o = o || {}; var i, j, l, y, P, a, H = 226, C = [[[0.98, 0.62, 0.35], [0.94, 0.38, 0.33]], [[0.45, 0.72, 0.98], [0.25, 0.48, 0.92]], [[0.62, 0.86, 0.50], [0.28, 0.70, 0.42]], [[0.78, 0.60, 0.98], [0.52, 0.38, 0.90]], [[0.99, 0.55, 0.70], [0.88, 0.30, 0.52]]];
    T.card(name + " фон", U.bg(), t0, t1); T.text(title, t0, t1, { font: T.F.b, size: 96, tr: -10, an: "l", x: 70, y: 330, color: U.fg(), sh: false, name: name + " заголовок" });
    for (i = 0; i < rows.length; i++) {
        P = T.inside(name + " строка " + (i + 1), function () { var z = T.comp.duration, g = C[i % 5]; l = T.oval("кружок", 135, 113, 150, 150, 0, z, { fill: U.C.white }); U.ramp(l, g[0], g[1], 135, 38, 135, 188); U.t(rows[i][0].charAt(0), 135, 138, 72, U.C.white, { an: "c", font: T.F.sb }); U.t(rows[i][0], 244, 98, 54, U.fg(), { font: T.F.sb }); U.t(rows[i][1], 244, 164, 46, U.C.gray); U.t(rows[i][2], 1010, 96, 40, U.C.gray, { an: "r" }); T.path("черта", [[244, 224], [1080, 224]], 0, z, { stroke: U.lt ? [0.88, 0.88, 0.90] : [0.2, 0.2, 0.21], sw: 2 }); }, 1080, H);
        y = 440 + i * H + H / 2; l = U.put(P, name + " ряд " + (i + 1), t0 + (o.st || 0.05) * i, t1, 540, y, 1080, { sh: false, from: 90, dur: 0.5 });
        for (j = 0; j < gone.length; j++) if (gone[j][0] === i) { a = M.tr(l, "ADBE Opacity"); a.setValueAtTime(T.q(gone[j][1]), 100); a.setValueAtTime(T.q(gone[j][1] + 0.3), 16); }
    }
};
// ---------- три карточки на выбор, как в настройках Apple: sel = [[t, номер], …] ----------
U.plans = function (name, rows, t0, t1, sel, y0, o) {
    o = o || {}; var i, j, l, H = o.h || 250, G = 34, P, col = o.col || U.C.blue;
    for (i = 0; i < rows.length; i++) {
        P = T.inside(name + " пакет " + (i + 1), function () {
            var z = T.comp.duration, on, off, k, a = [], p; T.pill("карточка", 3, 3, 917, H - 3, 58, U.lt ? U.C.white : U.C.dark2, 1, 0, z, { sh: false });
            U.t(rows[i][0], 62, H / 2 - 8, 60, U.fg(), { font: T.F.sb }); U.t(rows[i][1], 62, H / 2 + 58, 44, U.C.gray); T.oval("кружок", 838, H / 2, 74, 74, 0, z, { stroke: [0.74, 0.74, 0.77], sw: 5 });
            for (k = 0; k < sel.length; k++) if (sel[k][1] === i) { on = sel[k][0]; off = k + 1 < sel.length ? sel[k + 1][0] : z; T.pill("рамка " + k, 6, 6, 914, H - 6, 55, U.C.white, 0, on, off, { stroke: col, sw: 9, sal: 1, sh: false }); l = T.oval("выбран " + k, 838, H / 2, 78, 78, on, off, { fill: col }); T.keys(M.tr(l, "ADBE Scale"), [[on, [40, 40]], [on + 0.16, [108, 108]], [on + 0.26, [100, 100]]], [[60, 20], [80, 30], [60, 20]]); T.path("галочка " + k, [[-17, 1], [-5, 14], [19, -13]], on, off, { stroke: U.C.white, sw: 8, x: 838, y: H / 2 }); }
        }, 920, H);
        l = U.put(P, name + " карта " + (i + 1), t0 + 0.09 * i, t1, 540, y0 + i * (H + G) + H / 2, 920, { sh: { op: 40, dist: 14, soft: 60 }, from: 240, dur: 0.6 });
    }
};
// ---------- приглашение в закрытый канал Telegram: лист снизу, press - когда нажали ----------
U.invite = function (name, press, o) {
    o = o || {}; var W = 940, H = 900;
    return T.inside("приглашение " + name, function () {
        var z = T.comp.duration, l, D = !U.lt; T.pill("лист", 0, 0, W, H, 76, D ? U.C.tgh : U.C.white, 1, 0, z, { sh: false }); T.pill("ручка", W / 2 - 50, 24, W / 2 + 50, 34, 5, [0.6, 0.6, 0.64], 0.6, 0, z, { sh: false });
        U.ico("own", W / 2, 236, 330, 0, z, { circle: true }); U.t(o.title || "Название", W / 2, 494, 86, D ? U.C.white : U.C.ink, { an: "c", font: T.F.b }); U.t(o.sub || "закрытый канал", W / 2, 566, 48, U.C.tgs, { an: "c" }); if (o.sub2) U.t(o.sub2, W / 2, 640, 44, D ? [0.85, 0.87, 0.9] : [0.2, 0.2, 0.23], { an: "c" });
        l = T.pill("кнопка", 50, 704, W - 50, 836, 40, [0.20, 0.61, 0.94], 1, 0, z, { sh: false }); if (press) T.keys(M.tr(l, "ADBE Scale"), [[press - 0.1, [100, 100]], [press, [95, 95]], [press + 0.2, [100, 100]]], [50, 50]);
        U.t(o.btn || "Вступить в канал", W / 2, 788, 54, U.C.white, { an: "c", font: T.F.sb });
    }, W, H);
};
// поле ввода: steps = [[t начала, t конца, "текст", печатать | стирать], …]
U.field = function (name, steps, send, o) {
    o = o || {}; var W = o.w || 940; return T.inside("поле " + name, function () {
        var z = T.comp.duration, q, l; T.pill("поле", 2, 2, W - 2, 148, 74, U.lt ? U.C.white : U.C.dark, U.lt ? 0.92 : 0.55, 0, z, { stroke: U.lt ? [0.8, 0.8, 0.82] : U.C.white, sw: 3, sal: 0.35, sh: false });
        q = U.t(steps[0][2], 56, 95, o.size || 56, U.fg()); q.property("ADBE Text Properties").property("ADBE Text Document").expression = "var A=" + JSON2(steps) + ",s='',b=true;for(var i=0;i<A.length;i++)if(time>=A[i][0]){var n=A[i][2].length,p=Math.min(1,(time-A[i][0])/(A[i][1]-A[i][0]));s=A[i][2].substr(0,Math.round(A[i][3]?n*p:n*(1-p)));b=p<1;}" + (send ? "if(time>=" + (send + 0.1) + ")s='';" : "") + "s+(b||Math.floor(time*2.2)%2==0?'|':'');";
        l = T.oval("отправить", W - 78, 75, 112, 112, 0, z, { fill: U.C.blue }); if (send) T.keys(M.tr(l, "ADBE Scale"), [[send - 0.08, [100, 100]], [send, [84, 84]], [send + 0.14, [100, 100]]], [50, 50]);
        T.path("стрелка", [[0, 26], [0, -26]], 0, z, { stroke: U.C.white, sw: 9, x: W - 78, y: 75 }); T.path("стрелка 2", [[-22, -4], [0, -27], [22, -4]], 0, z, { stroke: U.C.white, sw: 9, x: W - 78, y: 75 });
    }, W, 150);
};
// видео в пузыре переписки: возвращает композицию w x h со скруглением
U.vid = function (name, item, src, t, w, h, o) { o = o || {}; return T.inside("видео " + name, function () { var l = T.pic("ролик", item, t, T.comp.duration, w / 2, o.cy || h / 2, w * (o.z || 1), { src: src }); if (o.ev) T.bright(l, o.ev, 1); T.pill("край", 1.5, 1.5, w - 1.5, h - 1.5, o.r || 60, U.C.white, 0, 0, T.comp.duration, { stroke: U.C.gray, sw: 3, sal: 0.25, sh: false }); }, w, h); };
// ---------- неделя: 7 кружков, как в календаре. on = [t для дня 1, …, t для дня 7] (0 - уже горит, null - не горит) ----------
U.week = function (name, title, on, o) {
    o = o || {}; return T.inside("неделя " + name, function () {
        var z = T.comp.duration, i, x, l, N = ["\u043f\u043d", "\u0432\u0442", "\u0441\u0440", "\u0447\u0442", "\u043f\u0442", "\u0441\u0431", "\u0432\u0441"], col = o.col || U.C.blue;
        T.pill("подложка", 2, 2, 978, 318, 70, U.lt ? U.C.white : U.C.dark, U.lt ? 0.9 : 0.6, 0, z, { stroke: U.C.white, sw: 2.5, sal: 0.22, sh: false });
        U.t(title, 58, 92, 50, U.fg(), { font: T.F.sb });
        for (i = 0; i < 7; i++) {
            x = 104 + i * 128.7; U.t(N[i], x, 158, 34, U.C.gray, { an: "c" }); T.oval("пусто " + (i + 1), x, 232, 96, 96, 0, z, { fill: U.C.gray, al: 0.22 });
            if (on[i] !== null && on[i] !== undefined) { l = T.oval("день " + (i + 1), x, 232, 98, 98, on[i], z, { fill: col }); if (on[i]) T.keys(M.tr(l, "ADBE Scale"), [[on[i], [40, 40]], [on[i] + 0.16, [110, 110]], [on[i] + 0.28, [100, 100]]], [[60, 20], [80, 30], [60, 20]]); }
            U.t(String(i + 1), x, 248, 46, U.fg(), { an: "c", font: T.F.sb });
        }
    }, 980, 320);
};
// ---------- установка программ, как в App Store: rows = [[иконка, имя, строка, t нажатия, t готово], …] ----------
U.apps = function (name, rows, t0, t1, y0, o) {
    o = o || {}; var i, P, l, r;
    for (i = 0; i < rows.length; i++) {
        r = rows[i]; P = T.inside(name + " строка " + (i + 1), function () {
            var z = T.comp.duration, q; T.pill("карточка", 0, 0, 940, 250, 58, U.lt ? U.C.white : U.C.dark2, 1, 0, z, { sh: false }); U.ico(r[0], 136, 125, 164, 0, z); U.t(r[1], 252, 118, 56, U.fg(), { font: T.F.sb }); U.t(r[2], 252, 178, 40, U.C.gray);
            T.pill("кнопка", 664, 84, 896, 166, 41, U.lt ? [0.92, 0.92, 0.94] : [0.28, 0.28, 0.30], 1, 0, r[3], { sh: false }); U.t("Скачать", 780, 140, 42, U.C.blue, { an: "c", font: T.F.sb, t1: r[3] });
            T.oval("кольцо фон", 780, 125, 84, 84, r[3], r[4], { stroke: U.C.gray, sw: 7, al: 0.3 }); l = T.oval("кольцо", 780, 125, 84, 84, r[3], r[4], { stroke: U.C.blue, sw: 8, trim: [[r[3], 0], [r[4], 100]], trimEase: [20, 40] }); T.pill("стоп", 768, 113, 792, 137, 5, U.C.blue, 1, r[3], r[4], { sh: false });
            q = T.pill("открыть", 664, 84, 896, 166, 41, U.C.blue, 1, r[4], z, { sh: false }); T.keys(M.tr(q, "ADBE Scale"), [[r[4], [80, 80]], [r[4] + 0.18, [104, 104]], [r[4] + 0.3, [100, 100]]], [[60, 20], [80, 30], [60, 20]]); U.t("Открыть", 780, 140, 42, U.C.white, { an: "c", font: T.F.sb, t0: r[4] });
        }, 940, 250);
        U.put(P, name + " ряд " + (i + 1), t0 + 0.1 * i, t1, 540, y0 + 125 + i * 280, 940, { sh: { op: 40, dist: 14, soft: 60 }, from: 240, dur: 0.6 });
    }
};
// ---------- поиск со списком, который растёт: rows = [[t, строка], …]; typ = [от, до] печать ----------
U.search = function (name, query, typ, rows, t0, t1, y0, o) {
    o = o || {}; var H = 150 + 40 + rows.length * 150, P = T.inside(name + " поле", function () {
        var z = T.comp.duration, q; T.pill("поле", 2, 2, 938, 148, 60, U.lt ? U.C.white : U.C.dark2, 1, 0, z, { stroke: U.C.gray, sw: 2, sal: 0.25, sh: false }); T.oval("лупа", 74, 70, 44, 44, 0, z, { stroke: U.C.gray, sw: 7 }); T.path("ручка", [[0, 0], [20, 20]], 0, z, { stroke: U.C.gray, sw: 7, x: 90, y: 87 });
        q = U.t(query, 136, 96, 60, U.fg()); q.property("ADBE Text Properties").property("ADBE Text Document").expression = "var n=Math.round(linear(time," + typ[0] + "," + typ[1] + ",0," + query.length + "));value.substr(0,n)+(time<" + typ[1] + "||Math.floor(time*2.2)%2==0?'|':'');";
    }, 940, 150), i, R;
    U.put(P, name, t0, t1, 540, y0 + 75, 940, { sh: { op: 40, dist: 14, soft: 60 }, dur: 0.55 });
    for (i = 0; i < rows.length; i++) { R = T.inside(name + " итог " + (i + 1), function () { var z = T.comp.duration; T.pill("ряд", 0, 0, 940, 164, 50, U.lt ? U.C.white : U.C.dark2, 1, 0, z, { sh: false }); U.ico(rows[i][2] || "rp", 96, 82, 104, 0, z); U.t(rows[i][1], 176, 100, 52, U.fg(), { font: T.F.m }); T.path("стрелка", [[-10, -20], [10, 0], [-10, 20]], 0, z, { stroke: U.C.gray, sw: 7, x: 880, y: 82 }); }, 940, 164); U.put(R, name + " итог " + (i + 1), rows[i][0], t1, 540, y0 + 190 + 82 + i * 186, 940, { sh: { op: 30, dist: 10, soft: 46 }, from: 90, dur: 0.45 }); }
};
// ---------- профиль с роликами: сетка заполняется; best = [t, откуда] - сильнейший ролик едет на первое место ----------
U.grid = function (name, t0, t1, step, best, o) {
    o = o || {}; return T.inside(name, function (p) {
        var W = 432, H = 768, at = M.importFile(o.atlas), z = T.comp.duration, i, l, n, w = 340, h = 452, g = 10, x, y, s = w / W * 100 * T.k, K = o.pick || [1, 12, 5, 9, 14, 3, 6, 17, 10], P, v = [], j;
        function pos(k) { return [T.px(20 + w / 2 + (k % 3) * (w + g)), T.px(430 + h / 2 + Math.floor(k / 3) * (h + g))]; }
        T.pill("фон", 0, 0, 1080, 1920, 0, U.bg(), 1, 0, z, { sh: false }); T.pic("аватар", M.importFile(o.face), 0, z, 180, 220, 230, { src: 0 }); l = p.layer(1); T.round(l, 420, 560, 1320, 1320, 660); M.tr(l, "ADBE Anchor Point").setValue([1080, 1220]); M.tr(l, "ADBE Scale").setValue([230 / 1320 * T.k * 100, 230 / 1320 * T.k * 100]);
        U.t(o.nick || "nickname", 340, 200, 60, U.fg(), { font: T.F.sb }); U.t(o.sub || "портфолио", 340, 266, 46, U.C.gray);
        for (i = K.length - 1; i >= 0; i--) {
            n = K[i]; l = p.layers.add(at); l.startTime = T.q(t0); l.audioEnabled = false; T._done(l, "txt", "ролик " + (i + 1), t0 + step * i, z); l.timeRemapEnabled = true; l.property("ADBE Time Remapping").expression = "(time-" + t0 + ")%3"; l.outPoint = z;
            T.round(l, (n % 4) * W, Math.floor(n / 4) * H + 97, W, 574, 16); M.tr(l, "ADBE Anchor Point").setValue([(n % 4 + 0.5) * W, (Math.floor(n / 4) + 0.5) * H]); M.tr(l, "ADBE Position").setValue(pos(i));
            T.keys(M.tr(l, "ADBE Scale"), [[t0 + step * i, [s * 0.7, s * 0.7]], [t0 + step * i + 0.3, [s, s]]], [[60, 10], [85, 30]]); T.keys(M.tr(l, "ADBE Opacity"), [[t0 + step * i, 0], [t0 + step * i + 0.12, 100]], [30, 30]); v[i] = l;
        }
        if (best) {   // как перетаскивание иконки в iOS: приподнялся, поехал, остальные сдвинулись
            for (j = 0; j < best[1]; j++) T.keys(M.tr(v[j], "ADBE Position"), [[best[0] + 0.18 + j * 0.02, pos(j)], [best[0] + 0.62 + j * 0.02, pos(j + 1)]], [80, 30]);
            l = v[best[1]]; l.moveToBeginning(); T.shadow(l, { op: 130, dist: 20, soft: 60 }); x = M.tr(l, "ADBE Position"); T.keys(x, [[best[0], pos(best[1])], [best[0] + 0.6, pos(0)]], [80, 30]); y = M.tr(l, "ADBE Scale"); y.setValueAtTime(T.q(best[0] - 0.15), [s, s]); y.setValueAtTime(T.q(best[0]), [s * 1.14, s * 1.14]); y.setValueAtTime(T.q(best[0] + 0.55), [s * 1.14, s * 1.14]); y.setValueAtTime(T.q(best[0] + 0.72), [s, s]);
        }
    });
};
// ---------- лента роликов: крупная карточка в центре, соседи по бокам, перелистывание. clips = [[файл, с какой секунды], …], go = [t листания, …] ----------
U.reels = function (name, clips, t0, t1, go, o) {
    o = o || {}; var w = o.w || 720, h = w * 16 / 9, step = w * 0.92 + 44, P = T.inside(name, function () {
        var i, l; for (i = 0; i < clips.length; i++) { l = T.inside(name + " карточка " + i, function () { T.pic("ролик", M.importFile(clips[i][0]), t0, t1, w / 2, h / 2, w, { src: clips[i][1] }); }, w, h); l = T.place(l, "txt", "карточка " + i, t0, t1, i * step + w / 2 + 40, h / 2 + 60, w, { sh: { op: 110, dist: 24, soft: 80 } }); T.round(l, 0, 0, l.source.width, l.source.height, T.px(64)); M.tr(l, "ADBE Scale").expression = "var x=" + (i * step) + "-" + JSON2(go) + ".length*0;var s=100,k=0,G=" + JSON2(go) + ";for(var i=0;i<G.length;i++)k+=ease(time,G[i],G[i]+0.45,0,1);var d=Math.min(1,Math.abs(k-" + i + "));s=100-9*d;[s,s];"; }
    }, clips.length * step + 200, h + 120), l = T.comp.layers.add(P), y = o.y || 930, K = [], i; l.startTime = 0; T._done(l, o.group || "txt", name, t0, t1); l.motionBlur = true;
    M.tr(l, "ADBE Anchor Point").setValue([T.px(w / 2 + 40), T.px(h / 2 + 60)]); K.push([t0, [T.px(540 + (o.enter || 500)), T.px(y)]]); K.push([t0 + 0.5, [T.px(540), T.px(y)]]);
    for (i = 0; i < go.length; i++) { K.push([Math.max(go[i], t0 + 0.52), [T.px(540 - i * step), T.px(y)]]); K.push([go[i] + 0.45, [T.px(540 - (i + 1) * step), T.px(y)]]); }
    T.keys(M.tr(l, "ADBE Position"), K, [80, 30]); return l;
};
// ---------- настройки с переключателями: rows = [[t появления, "имя", t включения], …] ----------
U.toggles = function (name, rows, t1, x, y0, w, o) {
    o = o || {}; var i, P, r, H = o.h || 132, on = o.on || U.C.green;
    for (i = 0; i < rows.length; i++) { r = rows[i]; P = T.inside(name + " ряд " + (i + 1), function () { var z = T.comp.duration, k, b; T.pill("ряд", 0, 0, w, H, o.r || 44, U.lt ? U.C.white : U.C.dark2, 1, 0, z, { sh: false }); U.t(r[1], 46, H / 2 + 19, o.size || 54, U.fg(), { font: T.F.m }); T.pill("дорожка", w - 176, H / 2 - 41, w - 38, H / 2 + 41, 41, U.C.gray, 0.45, 0, z, { sh: false }); b = T.pill("вкл", w - 176, H / 2 - 41, w - 38, H / 2 + 41, 41, on, 1, r[2], z, { sh: false }); T.keys(M.tr(b, "ADBE Opacity"), [[r[2], 0], [r[2] + 0.16, 100]], [40, 40]); k = T.oval("ручка", w - 135, H / 2, 70, 70, 0, z, { fill: U.C.white }); T.shadow(k, { op: 60, dist: 4, soft: 12 }); T.keys(M.tr(k, "ADBE Position"), [[r[2], [T.px(w - 135), T.px(H / 2)]], [r[2] + 0.2, [T.px(w - 79), T.px(H / 2)]]], [75, 30]); }, w, H); U.put(P, name + " " + (i + 1), r[0], t1, x, y0 + i * (H + 18) + H / 2, w, { sh: false, from: 100, dur: 0.45 }); }
};
// ---------- «Экранное время»: две полосы. rows = [[имя, цвет, [[t, доля 0..1], …]], …] ----------
U.usage = function (name, title, rows, o) {
    o = o || {}; var W = 940, H = 190 + rows.length * 190; return T.inside("экранное время " + name, function () {
        var z = T.comp.duration, i, l, k, j; T.pill("подложка", 0, 0, W, H, 70, U.lt ? U.C.white : U.C.dark2, 0.94, 0, z, { sh: false }); U.t(title, 60, 108, 58, U.fg(), { font: T.F.sb });
        for (i = 0; i < rows.length; i++) { U.t(rows[i][0], 60, 222 + i * 190, 48, U.lt ? [0.3, 0.3, 0.33] : [0.82, 0.82, 0.85]); T.pill("дорожка " + i, 60, 250 + i * 190, W - 60, 306 + i * 190, 28, U.C.gray, 0.2, 0, z, { sh: false }); l = T.pill("полоса " + i, 60, 250 + i * 190, W - 60, 306 + i * 190, 28, rows[i][1], 1, 0, z, { sh: false }); k = []; for (j = 0; j < rows[i][2].length; j++) k.push([rows[i][2][j][0], [T.px((W - 120) * rows[i][2][j][1]), T.px(56)]]); j = l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Rect"); T.keys(j.property("ADBE Vector Rect Size"), k, [60, 40]); j.property("ADBE Vector Rect Position").expression = "[(content(1).content(1).size[0]-" + T.px(W - 120) + ")/2,0]"; }
    }, W, H);
};
// ---------- окно Finder: файлы разъезжаются по папкам. a - начало, b - конец разбора ----------
U.finder = function (name, title, files, dirs, a, step, o) {
    o = o || {}; var W = 940, H = 1010, R = 104; return T.inside("папки " + name, function () {
        var z = T.comp.duration, i, y, l, t, tx, col = U.lt ? [0.97, 0.97, 0.98] : [0.12, 0.12, 0.13]; T.pill("окно", 0, 0, W, H, 40, col, 1, 0, z, { sh: false }); T.pill("шапка", 0, 0, W, 104, 40, U.lt ? [0.92, 0.92, 0.93] : [0.17, 0.17, 0.18], 1, 0, z, { sh: false });
        for (i = 0; i < 3; i++) T.oval("точка " + i, 54 + i * 46, 52, 28, 28, 0, z, { fill: [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]][i] }); U.t(title, W / 2, 68, 44, U.fg(), { an: "c", font: T.F.sb });
        for (i = 0; i < files.length; i++) { y = 150 + i * R; t = a + i * step; l = T.pill("файл " + i, 40, y, 104, y + 72, 12, files[i][1], 1, 0, t + 0.3, { sh: false }); tx = U.t(files[i][0], 134, y + 52, 44, U.fg(), { t1: t + 0.3 }); T.keys(M.tr(l, "ADBE Opacity"), [[t, 100], [t + 0.24, 0]], [40, 40]); T.keys(M.tr(tx, "ADBE Opacity"), [[t, 100], [t + 0.24, 0]], [40, 40]); T.keys(M.tr(l, "ADBE Position"), [[t, [T.px(72), T.px(y + 36)]], [t + 0.28, [T.px(500), T.px(y + 36)]]], [70, 20]); T.keys(M.tr(tx, "ADBE Position"), [[t, [T.px(134), T.px(y + 52)]], [t + 0.28, [T.px(560), T.px(y + 52)]]], [70, 20]); }
        for (i = 0; i < dirs.length; i++) { y = 150 + i * 150; t = a + files.length * step * (i + 1) / (dirs.length + 1); l = T.inside("папки " + name + " " + i, function () { T.path("папка", [[0, 14], [0, 0], [44, 0], [58, 14], [118, 14], [118, 92], [0, 92]], 0, z, { closed: true, fill: [0.30, 0.68, 0.98], stroke: [0.30, 0.68, 0.98], sw: 10, x: 10, y: 14 }); U.t(dirs[i], 170, 80, 56, U.fg(), { font: T.F.m }); }, 820, 120); U.put(l, "папка " + i, t, z, 40 + 410, y + 60, 820, { sh: false, from: 60, dur: 0.45 }); }
    }, W, H);
};
// ---------- стопка одинаковых окон: n штук, каждое появляется в свой момент ----------
U.stack = function (name, title, n, a, step, t1, x, y, w, o) {
    o = o || {}; var P = T.inside("окна " + name, function () { var z = T.comp.duration, i; T.pill("окно", 0, 0, 760, 470, 36, U.lt ? [0.97, 0.97, 0.98] : [0.14, 0.14, 0.155], 1, 0, z, { stroke: U.C.white, sw: 2, sal: 0.18, sh: false }); T.pill("шапка", 0, 0, 760, 92, 36, U.lt ? [0.91, 0.91, 0.92] : [0.20, 0.20, 0.215], 1, 0, z, { sh: false }); for (i = 0; i < 3; i++) T.oval("точка " + i, 48 + i * 42, 46, 26, 26, 0, z, { fill: [[1, 0.37, 0.34], [1, 0.74, 0.18], [0.16, 0.78, 0.25]][i] }); U.t(title, 380, 62, 42, U.fg(), { an: "c", font: T.F.sb });
        for (i = 0; i < 3; i++) { U.t((o.rows || ["Порог", "Радиус", "Сила"])[i], 50, 188 + i * 104, 44, U.fg()); T.pill("дорожка " + i, 290, 168 + i * 104, 700, 180 + i * 104, 6, U.C.gray, 0.35, 0, z, { sh: false }); T.pill("полная " + i, 290, 168 + i * 104, 290 + [230, 320, 150][i], 180 + i * 104, 6, U.C.blue, 1, 0, z, { sh: false }); T.oval("ручка " + i, 290 + [230, 320, 150][i], 174 + i * 104, 44, 44, 0, z, { fill: U.C.white }); } }, 760, 470), i, d = o.d || 34;
    for (i = 0; i < n; i++) U.put(P, name + " " + (i + 1), a + i * step, t1, x + (i - (n - 1) / 2) * d, y + (i - (n - 1) / 2) * d * 1.15, w, { how: "pop", dur: 0.35, r: 36, sh: { op: 110, dist: 10, soft: 50 } });
};
// клавиши: K = [[t, "буква"], …] - каждое нажатие вдавливает клавишу
U.keys = function (name, L, press) {
    return T.inside("клавиши " + name, function () { var z = T.comp.duration, i, j, n, l, k; for (i = 0; i < L.length; i++) { n = T.nul(name + " нуль " + i, 120 + i * 260, 120, 0, z); k = []; for (j = 0; j < press.length; j++) if (press[j][1] === i || press[j][1] < 0) { k.push([press[j][0] - 0.06, [100, 100]]); k.push([press[j][0], [88, 88]]); k.push([press[j][0] + 0.12, [100, 100]]); } T.pill("клавиша " + i, 10 + i * 260, 10, 230 + i * 260, 230, 50, U.C.dark, 0.62, 0, z, { stroke: U.C.white, sw: 3, sal: 0.3, to: n, sh: false }); T.text(L[i], 0, z, { font: T.F.sb, size: 110, tr: 0, x: 120 + i * 260, y: 160, color: U.C.white, to: n, sh: false }); if (k.length) T.keys(M.tr(n, "ADBE Scale"), k, [50, 50]); } }, 260 * L.length - 20, 240);
};
