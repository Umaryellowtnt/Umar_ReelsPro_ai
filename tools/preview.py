#!/usr/bin/env python3
"""Черновой рендер себе для проверки движения: preview.py reels/01 out.mp4 [t0 t1] [делитель=4]
Чужие строки в очереди рендера не трогаем: добавляем свою, рендерим, убираем только её."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ae
if len(sys.argv) < 3: sys.exit(__doc__)
reel, out = sys.argv[1:3]
t = [float(x) for x in sys.argv[3:5]] if len(sys.argv) > 4 else []
div = int(sys.argv[5]) if len(sys.argv) > 5 else 4
R = json.load(open(os.path.join(reel, 'reel.json'), encoding='utf-8'))
out = os.path.abspath(out)
if os.path.exists(out): sys.exit('файл уже есть, не перезаписываю: ' + out)
code = '''(function () {
  var want = %s, c, rq = app.project.renderQueue, i, T = %s, it, om, n, used = null, err = null;
  if (!app.project.file || app.project.file.fsName !== want) throw new Error("открыт другой проект");
  for (i = 1; i <= rq.numItems; i++) if (rq.item(i).status === RQItemStatus.QUEUED) throw new Error("в очереди есть чужой рендер, не трогаю");
  c = app.project.itemByID(%d);
  it = rq.items.add(c);
  it.timeSpanStart = T.length ? T[0] : 0; it.timeSpanDuration = T.length ? Math.min(T[1], c.duration) - T[0] : c.duration;   // длиннее композиции нельзя: AE покажет окно и встанет
  try {
    it.setSettings({ "Quality": "Best", "Resolution": { "x": %d, "y": %d }, "Motion Blur": "On for Checked Layers" });
    om = it.outputModule(1); n = om.templates;
    for (i = 0; i < n.length && !used; i++) if (n[i].indexOf("H.264 - Match Render Settings - " + (%d === 1 ? "40" : "15")) === 0) { om.applyTemplate(n[i]); used = n[i]; }
    om.file = new File(%s);
    app.beginSuppressDialogs(); try { rq.render(); } finally { app.endSuppressDialogs(false); }
  } catch (e) { err = String(e.message); }
  it.remove();
  c.openInViewer();
  return { tmpl: used, err: err };
})();''' % (ae.jstr(R['project']), json.dumps(t), R['comp'], div, div, div, ae.jstr(out))   # делитель 1 = финал 4K, 40 Мбит
code = ''.join(ch if ord(ch) < 128 else '\\u%04x' % ord(ch) for ch in code)
a = time.time(); r = ae.run_code(code, timeout=1500)
print(json.dumps(r, ensure_ascii=False), round(time.time() - a), 'с', os.path.exists(out) and os.path.getsize(out))
