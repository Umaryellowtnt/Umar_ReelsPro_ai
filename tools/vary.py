#!/usr/bin/env python3
"""vary.py — один почерк на ролик, разные перебивки внутри, и чтобы следующий ролик не был похож на прошлый.

  python3 tools/vary.py имя            что выпало этому ролику и что уже примелькалось
  python3 tools/vary.py имя --again    взять другой почерк, если не понравился
  python3 tools/vary.py имя --hand свет   взять этот: мягкий, сбоку, волна, сверху, свет, пружина
Память лежит в my-history.json (в git не попадает). Движения сценам раздаются сами: в reel.json ничего писать не надо.
Хочешь своё — впиши в сцену "move": "letters", "side": "left", "level": "low". Как на образце — "move": "ref".
"""
import hashlib, os, random, sys, time
import rm

F = os.path.join(rm.ROOT, "my-history.json"); DEEP = 3                                # сколько прошлых роликов помним при раздаче
MOVES = {"rise": "слова снизу", "letters": "буквы снизу, слово доезжает справа", "rain": "буквы сверху", "side": "слова сбоку навстречу", "wave": "буквы справа волной", "squeeze": "буквы слева, слово доезжает",
         "pop": "слово вырастает с отскоком", "hop": "слово подпрыгивает снизу", "light": "буквы собираются, по ним проходит свет", "drift": "слова проявляются и всплывают"}
HANDS = {                                                                            # почерк ролика: три родных движения. Один почерк на весь ролик, в следующем ролике — другой
    "мягкий": ["letters", "rise", "drift"], "сбоку": ["side", "squeeze", "letters"], "волна": ["wave", "letters", "side"],
    "сверху": ["rain", "wave", "drift"], "свет": ["light", "letters", "side"], "пружина": ["pop", "rise", "hop"]}
SOFT = ["мягкий", "волна", "сбоку", "сверху"]                                         # спокойному стилю: без отскоков и света
GAP = 9.0                                                                            # дольше стольких секунд без перебивки зритель видит «просто текст»
BIG = {"shout", "pair", "giant", "duo", "badge", "hook", "poster", "stack", "brackets", "code", "swap", "center"}   # отскок и свет только там, где крупное слово одно-два
STILL = {"subs", "insert", "around", "widget", "phone", "chat", "flash", "stairs", "repeat", "phrase", "pills", "neon", "bubble", "tags", "letters", "spaced", "photo", "tile", "frame", "code"}   # своё движение, его не меняем
SIDES = {"shout", "duo", "badge", "stack", "pair", "brackets", "rule", "say", "choice", "cta", "double", "react"}   # эти связки можно ставить к краю
PAPERS = {"тёмные": "#17181A", "кремовые": "#FBF4E6", "белые": "#FCFCFC"}                # фон карточек: один на весь ролик
CARDS = {"center", "tags", "route", "step", "plusminus", "formula", "chain", "frame"}
WOW = {"nodes", "route", "swap", "letters", "tags", "chat", "phone", "formula", "widget", "around", "verdict", "neon", "center", "compare", "price", "sum", "rate", "flash", "pills", "gaps", "chain", "step", "plusminus", "photo", "tile", "spread"}   # сцены, ради которых ролик досматривают
FREE = {"insert", "spaced", "subs"}                                                  # их повторять можно


def past(name=None):
    """прошлые ролики, свежие первыми"""
    H = rm.load(F, {}); return [dict(v, name=k) for k, v in sorted(H.items(), key=lambda q: -q[1].get("at", 0)) if k != name]


def start(name, style, salt=0, hand=None):
    """почерк и место текста на весь ролик. Пишется в reel.json один раз, поэтому пересборка ничего не перемешает"""
    P = past(name)[:DEEP]; R = random.Random(hashlib.sha1(("%s/%s/%d" % (name, salt, len(P))).encode()).hexdigest()); L = list(SOFT if style == "calm" else HANDS); R.shuffle(L); was = [p.get("hand") for p in P]
    L.sort(key=lambda h: -was.index(h) if h in was else -9); hand = hand or L[0]
    home = R.choice(["center", "center", "left"] if style == "calm" else ["center", "left", "right"])   # где текст живёт в этом ролике; каждая третья связка встаёт в центр или к краю, чтобы кадр не застывал
    S = ["center", "center", R.choice(["left", "right"])] if home == "center" else [home, home, "center"]
    was = [p.get("paper") for p in P]; K = list(PAPERS); R.shuffle(K); K.sort(key=lambda k: -was.index(k) if k in was else -9)
    return {"hand": hand, "paper": K[0], "moves": HANDS[hand], "sides": S, "open": [p["fx"][0] for p in P if p.get("fx")], "used": [p["fx"] for p in P if p.get("fx")], "accents": [p.get("accent") for p in P], "salt": salt}


def cast(S, V, R=None):
    """раздать сценам движение и место. Соседние сцены двигаются по-разному"""
    if not V: return S
    M, n, k, prev = V.get("moves") or [], {}, 0, None
    for s in S:
        if V.get("paper") and s.get("fx") in CARDS and "bg" not in s and (s["fx"] != "chain" or s.get("kind") == "down"): s["bg"] = PAPERS[V["paper"]]
        if R and R.get("style") == "wow" and R.get("accent"):                          # один цвет на весь ролик и там, где у образца свой
            if s["fx"] == "around": s.setdefault("accent", R["accent"])
            if s["fx"] == "pills": s.setdefault("mono", True)
            if s["fx"] == "widget": s.setdefault("barColor", "#%02X%02X%02X" % LIVE[R["accent"]] if R["accent"] in LIVE else R["accent"]); s.setdefault("bg", PAPERS[V["paper"]] if V.get("paper") in ("кремовые", "белые") else "paper")
        if s.get("auto") or s.get("fx") in STILL: continue
        if "move" not in s and M:
            ok = [m for m in M if m != prev and (s["fx"] in BIG or m not in ("pop", "hop", "light"))] or M
            s["move"] = min(ok, key=lambda m: (n.get(m, 0), M.index(m)))
        if s.get("move") == "ref": s.pop("move")
        prev = s.get("move"); n[prev] = n.get(prev, 0) + 1
        if s["fx"] in SIDES and "side" not in s and "x" not in s:
            d = V["sides"][k % len(V["sides"])]; k += 1
            if d != "center": s["side"] = d
    return S


LIVE = {"orange": (248, 110, 19), "red": (234, 68, 74), "blue": (50, 138, 244), "coral": (226, 118, 84), "green": (53, 170, 117)}     # как цвет выглядит на слове


def color(d, V, st):
    """цвет ролика: читается на этой съёмке (одежда, фон под словами) и давно не был"""
    import colorsys, glob
    from PIL import Image
    F = sorted(glob.glob(os.path.join(d, "frames", "*.jpg"))); L = [c for c in (("green", "orange", "coral", "blue") if st == "calm" else ("orange", "red", "blue", "coral", "green"))]; P = []
    for f in F:
        m = Image.open(f).convert("RGB"); w, h = m.size; P += list(m.crop((int(w * 0.2), int(h * 0.5), int(w * 0.8), int(h * 0.68))).resize((24, 16)).getdata())
    if not P: return next((c for c in L if c not in V["accents"]), L[0])
    lum = lambda c: sum(k * ((x / 255 / 12.92) if x / 255 <= 0.03928 else ((x / 255 + 0.055) / 1.055) ** 2.4) for k, x in zip((0.2126, 0.7152, 0.0722), c)); hue = lambda c: colorsys.rgb_to_hsv(*[x / 255 for x in c])
    def good(c):
        """доля точек под словами, на которых цвет виден"""
        a, H = lum(LIVE[c]), hue(LIVE[c])[0]; n = 0
        for p in P:
            b = lum(p); r = (max(a, b) + 0.05) / (min(a, b) + 0.05); q = hue(p); near = min(abs(H - q[0]), 1 - abs(H - q[0])) < 0.045 and q[1] > 0.3 and q[2] > 0.12; n += r >= (4.6 if near else 2.6)
        return n / len(P)
    S = {c: good(c) for c in L}; top = max(S.values()); ok = [c for c in L if S[c] >= min(0.75, top - 0.08)]
    return next((c for c in ok if c not in V["accents"]), None) or sorted(ok, key=lambda c: -V["accents"].index(c) if c in V["accents"] else -9)[0]


def remember(name, S, R):
    """ролик собран: запомнить, что в нём было"""
    M = [s for s in S if not s.get("auto")]; H = rm.load(F, {})
    H[name] = {"at": round(time.time()), "style": R.get("style"), "accent": R.get("accent"), "hand": (R.get("vary") or {}).get("hand"), "paper": (R.get("vary") or {}).get("paper"), "fx": [s["fx"] for s in M if s["fx"] not in FREE]}; rm.save(F, H)


def check(R, S):
    """→ (ошибки, предупреждения): повторы внутри ролика и с прошлыми"""
    V = R.get("vary"); E, H = [], []
    if not V or R.get("style") == "calm" and not V.get("used"): return E, H
    M = [s for s in S if not s.get("auto") and s.get("fx") not in FREE]; X = [s["fx"] for s in M]; hard = E if R.get("style") != "calm" else H; D = set(X); C = rm.catalog()
    if not M: return E, H
    T = R["cuts"][-1] - R["cuts"][0]; twice = sorted({x for x in X if X.count(x) > 1})
    if twice: hard.append("эффект повторяется в одном ролике: %s. Возьми другие, в каталоге их %d" % (", ".join(twice), len(C)))
    if X[0] in V["open"][:DEEP]: hard.append("ролик открывается эффектом «%s», как один из прошлых. Начни иначе: %s" % (X[0], ", ".join([f for f in OPEN if f not in V["open"]][:6])))
    if V["used"] and len(D) >= 4:
        old = D & set(V["used"][0])
        if len(old) * 2 > len(D): hard.append("больше половины эффектов те же, что в прошлом ролике: %s. Замени хотя бы %d" % (", ".join(sorted(old)), len(old) - len(D) // 2))
    if R.get("style") != "calm" and T >= 12:                                         # ритм: лицо и титры, потом перебивка, потом снова лицо
        G = []; p = R["cuts"][0]; W = sorted((s["from"], s["to"]) for s in S if s.get("fx") in WOW or s.get("fx") == "insert")
        for x, y in W + [(R["cuts"][-1], 0)]:
            if x - p > GAP: G.append("%.0f–%.0f с" % (p, x))
            p = max(p, y)
        if G: E.append("долго идёт один текст без перебивки: %s. Поставь туда сцену, которая меняет картинку, под смысл фразы: %s. Или вставку человека (insert)" % (", ".join(G), ", ".join(fresh(sorted(WOW - D), V)[:10])))
        n = sum(1 for x in X if x not in WOW)
        if n > 2 * max(1, len(X) - n) + 1: E.append("текстовых титров %d, а перебивок %d: выходит один и тот же текст весь ролик. Замени часть титров" % (n, len(X) - n))
    if R.get("accent") and V["accents"][:1] == [R["accent"]]: H.append("цвет «%s» был и в прошлом ролике. Если человек его не просил, возьми другой" % R["accent"])
    return E, H


OPEN = ["duo", "stack", "hook", "swap", "letters", "spread", "ladder", "nodes", "choice", "badge", "giant", "verdict", "number"]


def fresh(L, V):
    """сначала то, чего давно не было"""
    U = (V or {}).get("used") or []; return sorted(L, key=lambda f: -next((i for i, u in enumerate(U) if f in u), 9) if f in {x for u in U for x in u} else -9)


def about(R):
    V = R.get("vary") or {}; C = rm.catalog(); o = []
    if not V: return "у этого ролика нет раздачи движений: он начат в старой версии. Раздать: python3 tools/vary.py %s --again" % R["name"]
    o.append("почерк ролика: %s — %s. Карточки: %s. Это одно на весь ролик, динамику дают перебивки" % (V["hand"], "; ".join(MOVES[m] for m in V["moves"]), V.get("paper", "как на образце")))
    if V["used"]: o.append("в прошлых роликах уже было: " + ", ".join(sorted({x for u in V["used"] for x in u}))); o.append("первым кадром уже было: " + ", ".join(V["open"]))
    o.append("давно не было, возьми под смысл: " + ", ".join(f for f in fresh(list(C), V) if f not in FREE and f not in {x for u in V["used"] for x in u})); return "\n".join(o)


def main(a):
    if not a or a[0].startswith("-"): print(__doc__); return
    d = rm.reel_dir(a[0]); f = os.path.join(d, "reel.json"); R = rm.load(f)
    h = rm.opt(a, "--hand")
    if h and h not in HANDS: rm.die("почерки: " + ", ".join(HANDS))
    if "--again" in a or h:
        old = R.get("vary") or {}; k = old.get("salt", 0) + 1
        while not h and start(R["name"], R.get("style", "wow"), k)["hand"] == old.get("hand") and k < 40: k += 1
        R["vary"] = start(R["name"], R.get("style", "wow"), k, h); rm.save(f, R)
    print(about(R))


if __name__ == "__main__": main(sys.argv[1:])
