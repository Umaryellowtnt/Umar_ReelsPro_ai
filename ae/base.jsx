// base.jsx — основа: поиск и импорт файлов, ключи, эффекты (M.*). Нужна остальным файлам, подключается первой.
var M = {};
M.LOG = [];
M.log = function (s) { M.LOG.push(String(s)); };

// ---------- поиск / создание ----------
M.findComp = function (name) {
    for (var i = 1; i <= app.project.numItems; i++) {
        var it = app.project.item(i);
        if (it instanceof CompItem && (it.name === name || String(it.id) === String(name))) return it;
    }
    return null;
};
M.comp = function (name, w, h, fps, dur) {
    var c = M.findComp(name);
    if (c) return c;
    return app.project.items.addComp(name, w || 1080, h || 1920, 1, dur || 30, fps || 25);
};
M.folder = function (name) {
    for (var i = 1; i <= app.project.numItems; i++) {
        var it = app.project.item(i);
        if (it instanceof FolderItem && it.name === name) return it;
    }
    return app.project.items.addFolder(name);
};

// импорт без дублей; имена с «й/ё» (NFD) и неразрывными пробелами ищутся по папке
M._norm = function (s) {
    return String(s).replace(/\u0438\u0306/g, "\u0439").replace(/\u0418\u0306/g, "\u0419")
        .replace(/\u0435\u0308/g, "\u0451").replace(/\u0415\u0308/g, "\u0401")
        .replace(/\u00a0/g, " ").replace(/\s+/g, " ");
};
// «*» в имени файла = любой кусок: чужие ники из имён файлов в код не пишем
M._mask = function (want, nm) {
    var p = M._norm(want).split("*"), s = M._norm(nm), k, at = p[0].length, e = p[p.length - 1];
    if (s.indexOf(p[0]) !== 0 || s.length < at + e.length || s.substr(s.length - e.length) !== e) return false;
    for (k = 1; k < p.length - 1; k++) { at = s.indexOf(p[k], at); if (at < 0) return false; at += p[k].length; }
    return at <= s.length - e.length;
};
M.resolve = function (path) {
    var f = new File(path);
    if (f.exists) return f;
    // идём от самой глубокой существующей папки: корень диска After Effects не перечисляет
    var parts = path.split("/"), n = parts.length - 1, cur = new Folder(parts.slice(0, n).join("/"));
    while (n > 1 && !cur.exists) cur = new Folder(parts.slice(0, --n).join("/"));
    for (var i = n; i < parts.length; i++) {
        if (!parts[i]) continue;
        var want = parts[i], hit = null;
        var kids = cur.getFiles();
        for (var k = 0; k < kids.length; k++) {
            var nm = decodeURI(kids[k].name);
            if (nm === want || M._norm(nm) === M._norm(want) || (want.indexOf("*") >= 0 && M._mask(want, nm))) { hit = kids[k]; break; }
        }
        if (!hit) return null;
        cur = hit;
    }
    return cur instanceof File ? cur : new File(cur.fsName);
};
M.importFile = function (path, folderName) {
    if (typeof path === "number") return app.project.itemByID(path);
    var f = M.resolve(path);
    if (!f || !f.exists) { M.log("NO FILE " + path); return null; }
    for (var i = 1; i <= app.project.numItems; i++) {
        var it = app.project.item(i);
        if (it instanceof FootageItem && it.file && it.file.fsName === f.fsName) return it;
    }
    var item = app.project.importFile(new ImportOptions(f));
    if (folderName) item.parentFolder = M.folder(folderName);
    return item;
};

// ---------- время / ключи ----------
M.q = function (comp, t) { var fd = comp.frameDuration; return Math.round(t / fd) * fd; };
// keys: [[t, v], ...]; ease: число (influence %, 0 скорость) | "linear" | "hold" | [inInf, outInf]
M.key = function (prop, keys, ease) {
    for (var i = 0; i < keys.length; i++) prop.setValueAtTime(keys[i][0], keys[i][1]);
    var dims = 1;
    try { var v = prop.keyValue(1); if (v instanceof Array) dims = prop.propertyValueType === PropertyValueType.TwoD_SPATIAL || prop.propertyValueType === PropertyValueType.ThreeD_SPATIAL ? 1 : v.length; } catch (e) {}
    for (var k = 1; k <= prop.numKeys; k++) {
        if (ease === "linear") { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR); continue; }
        if (ease === "hold") { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD); continue; }
        var infIn = ease instanceof Array ? ease[0] : (ease || 75), infOut = ease instanceof Array ? ease[1] : (ease || 75);
        infIn = Math.min(100, Math.max(0.1, infIn)); infOut = Math.min(100, Math.max(0.1, infOut)); // AE: 0.1..100
        var ei = [], eo = [];
        for (var d = 0; d < dims; d++) { ei.push(new KeyframeEase(0, infIn)); eo.push(new KeyframeEase(0, infOut)); }
        try { prop.setTemporalEaseAtKey(k, ei, eo); } catch (e2) {}
    }
    return prop;
};
M.tr = function (layer, name) { return layer.property("ADBE Transform Group").property(name); };
// Эффекты: после setValue AE инвалидирует ссылки на эффект — всегда берём заново по индексу.
M.fx = function (layer, matchName, name) {
    var e = layer.property("ADBE Effect Parade").addProperty(matchName);
    if (name) e.name = name;
    return layer.property("ADBE Effect Parade").numProperties;
};
M.fxp = function (layer, idx, prop) { return layer.property("ADBE Effect Parade").property(idx).property(prop); };

// ---------- слои ----------
