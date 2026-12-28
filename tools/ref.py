#!/usr/bin/env python3
"""ref.py — разобрать любой ролик-образец покадрово, чтобы понять, как он сделан, и повторить.

  python3 tools/ref.py ролик.mp4 [имя]            склейки, лист всего ролика, крупная полоска каждого плана
  python3 tools/ref.py ролик.mp4 имя --words      ещё и речь по словам (долго)
  python3 tools/ref.py ролик.mp4 имя --zoom 14.8 17.5   шесть крупных кадров куска: рассмотреть одну анимацию
  python3 tools/ref.py ролик.mp4 --strip мойэффект 7.2,7.5,8.1,9.0 --crop 100,800,980,1400
        образец для своего эффекта (docs/NEW-EFFECT.md): четыре секунды и кусок кадра в макете 1080×1920; дальше сборка сравнивает с ним сама
Кладёт в references/my/имя/ (в git не попадает: чужие ролики не публикуй). Потом открой картинки и заполни study.md.
"""
import os, sys
import rm


def strip(path, times, w, out, crop=None):
    from PIL import Image
    ims = [m for m in rm.grab(path, times, 1080 if crop else w) if m]
    if not ims: return None
    if crop: ims = [m.crop([int(v * m.width / 1080) for v in crop]) for m in ims]; ims = [m.resize((w, int(w * m.height / m.width)), Image.LANCZOS) for m in ims]
    o = Image.new("RGB", (len(ims) * (w + 4), ims[0].height), (60, 0, 60))
    for i, m in enumerate(ims): o.paste(rm.label(m, "%.2f" % times[i]), (i * (w + 4), 0))
    o.save(out, quality=86); return out


def study(path, out, words=False):
    from PIL import Image
    w, h, fps, dur, snd = rm.probe(path)
    if not w: rm.die("не открывается: " + path)
    os.makedirs(out, exist_ok=True); J = rm.jumps(path, 0, dur, fps or 30); P = [0.0] + [round(t, 2) for i, t in enumerate(J) if t > 0.15 and dur - t > 0.15 and (i == 0 or t - J[i - 1] > 0.15)] + [round(dur, 2)]
    L = [(P[i], P[i + 1]) for i in range(len(P) - 1)]; ts = [i * 0.5 + 0.25 for i in range(int(dur * 2))]; ims = [rm.label(m, "%.2f" % t, 13) for t, m in zip(ts, rm.grab(path, ts, 170)) if m]; n = 12
    o = Image.new("RGB", (n * 174, -(-len(ims) // n) * (ims[0].height + 4)))
    for i, m in enumerate(ims): o.paste(m, (i % n * 174, i // n * (m.height + 4)))
    o.save(os.path.join(out, "sheet.jpg"), quality=84)
    W = []
    if words:
        import words as sp
        W = sp.listen(rm.audio(path), "small")
    rm.save(os.path.join(out, "info.json"), {"file": os.path.abspath(path), "size": [w, h], "fps": fps, "dur": round(dur, 2), "cuts": P, "plan_len": round(dur / len(L), 2), "words": W}); return L, W, (w, h, fps, dur)


def main(a):
    if not a or a[0] in ("-h", "--help"): print(__doc__); return
    path = os.path.abspath(os.path.expanduser(a[0])); name = a[1] if len(a) > 1 and not a[1].startswith("--") else os.path.splitext(os.path.basename(path))[0][:24]; out = os.path.join(rm.ROOT, "references", "my", name)
    if "--strip" in a:
        from PIL import Image
        i = a.index("--strip"); fx, T = a[i + 1], [float(x) for x in a[i + 2].split(",")]; c = [float(x) for x in rm.opt(a, "--crop", "0,0,1080,1920").split(",")]; w = 460 if c[2] - c[0] >= c[3] - c[1] else 300; f = os.path.join(rm.ROOT, "references", "my", "strips", fx + ".jpg")
        if len(T) != 4: rm.die("нужны четыре секунды через запятую: появление, середина, последнее слово, итог")
        os.makedirs(os.path.dirname(f), exist_ok=True); L = []
        for t, m in zip(T, rm.grab(path, T, 1080)):
            if m is None: rm.die("в ролике нет секунды %.2f" % t)
            k = min(m.width / 1080, m.height / 1920); ox, oy = (m.width - 1080 * k) / 2, (m.height - 1920 * k) / 2; m = m.crop([int(v) for v in (ox + c[0] * k, oy + c[1] * k, ox + c[2] * k, oy + c[3] * k)]); L.append(rm.label(m.resize((w, int(w * m.height / m.width)), Image.LANCZOS), "образец %.2f с" % t))
        o = Image.new("RGB", (4 * (w + 4), L[0].height), (60, 0, 60)); [o.paste(m, (q * (w + 4), 0)) for q, m in enumerate(L)]; o.save(f, quality=88); print("образец эффекта «%s»: %s" % (fx, rm.rel(f))); return
    if "--zoom" in a:
        i = a.index("--zoom"); x, y = float(a[i + 1]), float(a[i + 2]); os.makedirs(out, exist_ok=True); f = os.path.join(out, "zoom_%05.2f.jpg" % x); strip(path, [x + (y - x) * k / 5 for k in range(6)], 330, f); print("смотри: " + rm.rel(f)); return
    L, W, (w, h, fps, dur) = study(path, out, "--words" in a)
    for i, (x, y) in enumerate(L): strip(path, [x + (y - x) * k for k in (0.06, 0.2, 0.36, 0.55, 0.75, 0.94)], 260, os.path.join(out, "plan_%02d.jpg" % (i + 1)))
    f = os.path.join(out, "study.md")
    if not os.path.exists(f):
        rows = "\n".join("| %d | %.2f–%.2f | %s |  |  |  |  |" % (i + 1, x, y, " ".join(q[2] for q in W if x - 0.1 <= q[0] < y - 0.1)) for i, (x, y) in enumerate(L))
        open(f, "w", encoding="utf-8").write("""# Разбор: %s

%dx%d, %s к/с, %.1f с, планов %d, в среднем %.1f с на план.
Заполни по картинкам plan_XX.jpg, не по памяти. Чего на кадре не видно — так и пиши «не видно».

| План | Время | Речь | Что на экране (слова, где стоят, сколько ширины кадра) | Как появляется и уходит | Ближайший эффект из effects/CATALOG.md | Чем отличается |
|---|---|---|---|---|---|---|
%s

## Что взять в свой ролик
- 

## Чего в каталоге нет (собрать по docs/NEW-EFFECT.md)
- 
""" % (name, w, h, fps, dur, len(L), dur / len(L), rows))
    print("%dx%d, %s к/с, %.1f с, планов %d, в среднем %.1f с\nсмотри: %s\nпотом каждый plan_XX.jpg и заполни %s" % (w, h, fps, dur, len(L), dur / len(L), rm.rel(os.path.join(out, "sheet.jpg")), rm.rel(f)))


if __name__ == "__main__": main(sys.argv[1:])
