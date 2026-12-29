#!/usr/bin/env python3
"""offer.py — варианты на выбор, картинкой: как можно обыграть главные моменты ролика. Показать человеку в чате до сборки.

  python3 tools/offer.py имя              варианты для самых важных планов
  python3 tools/offer.py имя --plan 3,5   только для этих планов
Кладёт reels/имя/offer.jpg. Буква и номер у каждого варианта: человек отвечает «1Б, 2А». Сказал «решай сам» — бери А.
"""
import os, sys
import rm, resolve, vary


def options(R, W, only=None):
    """[(номер плана, фраза, [эффекты])]: сначала перебивки, которых давно не было"""
    C, V, P, out = rm.catalog(), R.get("vary"), resolve.plans(R), []; taken = {s.get("fx") for s in R.get("scenes", [])} if only else set()
    for n, (a, b) in enumerate(P, 1):
        ws = [w for w in W if a <= resolve.at(w) < b]
        if not ws or (only and n not in only): continue
        F = [f for f, _ in resolve.picks(ws, b - a, n, n == len(P), R.get("style", "wow"), V) if rm.strip_of(f)]; wow = [f for f in F if f in vary.WOW]; F = wow[:2] + [f for f in F if f not in wow[:2]]
        out.append([n, " ".join(w[2] for w in ws), F, (n in (1, len(P))) * 5 + 2 * len(wow) + min(3, b - a)])
    if not only:                                                                      # первый, последний и самые богатые планы: больше пяти вопросов человеку не нужно
        top = {o[0] for o in sorted(out, key=lambda o: -o[3])[:5]}; out = [o for o in out if o[0] in top]
    seen = set(taken)
    for o in out: o[2] = [f for f in o[2] if f not in seen][:3]; seen |= set(o[2])      # один вариант не предлагаем дважды
    return [(n, t, F) for n, t, F, _ in out if len(F) > 1]


def fit(D, t, f, w):
    """обрезать фразу по словам, чтобы влезла в ширину"""
    if D.textlength(t, font=f) <= w: return t
    while " " in t and D.textlength(t + "…", font=f) > w: t = t.rsplit(" ", 1)[0]
    return t.rstrip(" ,.") + "…"


def main(a):
    if not a or a[0].startswith("-"): print(__doc__); return
    from PIL import Image, ImageDraw
    d = rm.reel_dir(a[0]); R = rm.load(os.path.join(d, "reel.json")); W = rm.load(os.path.join(d, "words.json"), []); C = rm.catalog(); p = rm.opt(a, "--plan"); O = options(R, W, [int(x) for x in p.split(",")] if p else None)
    if not O: print("на этих планах выбирать не из чего: хватит субтитров"); return
    w, pad, y, rows = 900, 24, 24, []; f1, f2 = rm.font(34), rm.font(26); im = Image.new("RGB", (pad * 2 + 3 * (w // 2 * 1) + 2 * pad, 6000), (18, 20, 24)); D = ImageDraw.Draw(im); cw = w // 2
    for i, (n, t, F) in enumerate(O, 1):
        D.text((pad, y), "%d. «%s»" % (i, fit(D, t, f1, im.width - 2 * pad - 80)), font=f1, fill=(255, 255, 255)); y += 52; h = 0
        for j, k in enumerate(F):
            m = Image.open(rm.strip_of(k)).convert("RGB"); q = m.width // 4; m = m.crop((q * 3, 0, m.width - 4, m.height)); s = min(cw / m.width, 300 / m.height); m = m.resize((int(m.width * s), int(m.height * s)), Image.LANCZOS); x = pad + j * (cw + pad)
            im.paste(m, (x, y + 38)); D.text((x, y), "%d%s  %s" % (i, "АБВ"[j], C[k]["name"]), font=f2, fill=(255, 140, 60)); h = max(h, m.height)
        y += h + 38 + 40
    out = os.path.join(d, "offer.jpg"); im.crop((0, 0, im.width, y)).save(out, quality=90); H = vary.HANDS; V = R.get("vary") or {}
    print("покажи человеку картинку: %s\nи под ней напиши коротко, своими словами:\n" % rm.rel(out))
    for i, (n, t, F) in enumerate(O, 1): print("%d. План %d, «%s»\n   %s" % (i, n, t[:70], "\n   ".join("%s — %s (`%s`): %s" % ("АБВ"[j], C[k]["name"], k, C[k]["when"]) for j, k in enumerate(F))))
    print("\nПочерк текста сейчас «%s». Можно взять другой: %s (python3 tools/vary.py %s --hand …)\nСпроси одним сообщением: «Какие берём? Или решай сам». Решай сам — бери А." % (V.get("hand", "как на образце"), ", ".join(h for h in H if h != V.get("hand")), R["name"]))


if __name__ == "__main__": main(sys.argv[1:])
