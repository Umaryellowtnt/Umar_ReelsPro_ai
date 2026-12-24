#!/usr/bin/env python3
"""doctor.py — что стоит на этом компьютере: After Effects, плагины и их версии, панели, шрифты, папка звуков.

  python3 tools/doctor.py                      показать и записать мой-набор.json
  python3 tools/doctor.py --звуки "~/мои звуки"   запомнить папку звуков

Только читает компьютер. Наружу ничего не отправляет. мой-набор.json остаётся локально (он в .gitignore).
Повторный запуск не стирает разделы «анимации», «шрифты», «звуки», «заметки»: их заполняют ИИ и человек.
"""
import glob, json, os, platform, re, struct, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, "мой-набор.json")
MAC, HOME = sys.platform == "darwin", os.path.expanduser("~")
short = lambda p: p.replace(HOME, "~", 1) if p.startswith(HOME) else p
# на чём система собрана и проверена. Другая версия не ошибка, а повод проверить кнопки через probe.py
TESTED = {"After Effects": "26.2", "Reels Pro": "3.0.0", "NAS Pro": "4.0.0"}
FONTS = {"SFProDisplay-Semibold": "субтитры и основа", "SFProDisplay-MediumItalic": "третья строка лесенки", "GoodVibesPro": "каллиграфия, 1 слово на ролик", "Templegarten": "ударное слово", "HelveticaNeue-Medium": "плашки в динамике"}
# роли, которые просят сцены, и чем их нажимает каждая известная панель
CALLS = {"Reels Pro": {n: "applyAnimation('%s',{dur},'{mode}')" % n for n in ("word_up", "word_down", "word_left", "word_right", "character_up", "character_down", "character_left", "character_right", "one_by_one", "fade_on", "scale_bounce")}}

def kind(name, bid):
    s = (name + " " + bid).lower()
    if "reelspro" in s.replace(" ", ""): return "Reels Pro"
    if "nasproease" in s: return "NAS Pro"
    return None

def cep():
    dirs = ["/Library/Application Support/Adobe/CEP/extensions", HOME + "/Library/Application Support/Adobe/CEP/extensions"] if MAC else \
           [os.path.join(os.environ.get(v, ""), "Adobe", "CEP", "extensions") for v in ("CommonProgramFiles(x86)", "CommonProgramFiles", "APPDATA")]
    out = []
    for d in dirs:
        for m in sorted(glob.glob(os.path.join(d, "*", "CSXS", "manifest.xml"))):
            t = open(m, encoding="utf-8", errors="replace").read(); e = os.path.dirname(os.path.dirname(m))
            g = lambda k: (re.search(k + r'\s*=\s*"([^"]*)"', t) or [None, ""])[1]
            hosts = re.findall(r'<Host\s+Name="(\w+)"', t); bid = g("ExtensionBundleId")
            if hosts and not {"AEFT", "PPRO"} & set(hosts) or bid.startswith("com.adobe."): continue
            js = sorted(j for r, ds, fs in os.walk(e) if "node_modules" not in r for j in (os.path.join(r, f) for f in fs) if j.endswith((".jsx", ".jsxbin")))
            out.append(dict(имя=g("ExtensionBundleName") or os.path.basename(e), версия=g("ExtensionBundleVersion"), программы=hosts, вид=kind(g("ExtensionBundleName"), bid),
                            папка=short(e), читаемые_скрипты=[short(j) for j in js if j.endswith(".jsx")][:20], закрытые_скрипты=len([j for j in js if j.endswith(".jsxbin")])))
    return out

def aes():
    out = []
    for a in sorted(glob.glob("/Applications/Adobe After Effects *") if MAC else glob.glob(r"C:\Program Files\Adobe\Adobe After Effects *")):
        app = os.path.join(a, os.path.basename(a) + ".app") if MAC else os.path.join(a, "Support Files"); v = None
        if MAC and os.path.exists(app):
            v = subprocess.run(["defaults", "read", app + "/Contents/Info", "CFBundleShortVersionString"], capture_output=True, text=True).stdout.strip() or None
        if not os.path.exists(app): continue
        base = a if MAC else app; ls = lambda p: sorted(f for f in os.listdir(p) if not f.startswith((".", "(", "About"))) if os.path.isdir(p) else []
        out.append(dict(имя=os.path.basename(a), версия=v, панели=ls(os.path.join(base, "Scripts", "ScriptUI Panels")), плагины=[p for p in ls(os.path.join(base, "Plug-ins")) if p not in ("Effects", "Extensions", "Format", "Keyframe", "Cineware by Maxon")]))
    return out

def psnames(path):  # PostScript-имена из таблицы name, без сторонних библиотек
    out = []
    try:
        with open(path, "rb") as f:
            h = f.read(12); offs = [0]
            if h[:4] == b"ttcf": n = struct.unpack(">I", h[8:12])[0]; offs = struct.unpack(">%dI" % n, f.read(4 * n))
            for o in offs:
                f.seek(o + 4); n = struct.unpack(">H", f.read(2))[0]; f.seek(o + 12); T = f.read(16 * n)
                for i in range(n):
                    if T[16 * i:16 * i + 4] == b"name":
                        s, z = struct.unpack(">II", T[16 * i + 8:16 * i + 16]); f.seek(s); b = f.read(z); c, so = struct.unpack(">HH", b[2:6])
                        for k in range(c):
                            p, e, l, nid, ln, of = struct.unpack(">6H", b[6 + 12 * k:18 + 12 * k])
                            if nid == 6: out.append(b[so + of:so + of + ln].decode("utf-16-be" if p in (0, 3) else "latin-1", "replace"))
    except Exception: pass
    return out

def fonts():
    ds = ["/Library/Fonts", "/System/Library/Fonts", HOME + "/Library/Fonts"] if MAC else [r"C:\Windows\Fonts", os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "Windows", "Fonts")]
    return {n for d in ds for r, _, fs in os.walk(d) for f in fs if f.lower().endswith((".ttf", ".otf", ".ttc")) for n in psnames(os.path.join(r, f))}

def main(a):
    old = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {}
    E, F, X = cep(), fonts(), aes(); W = []
    known = {e["вид"]: e for e in E if e["вид"]}
    miss = {n: w for n, w in FONTS.items() if n not in F}
    print("Система: %s %s, Python %s" % (platform.system(), platform.mac_ver()[0] or platform.release(), platform.python_version()))
    print("\nAfter Effects:"); [print("  %s — %s" % (x["имя"], x["версия"] or "остатки папки, сама программа не найдена")) for x in X] or print("  НЕ НАЙДЕН")
    print("\nПанели, на которых построен стиль:")
    for k in ("Reels Pro", "NAS Pro"):
        e = known.get(k); t = TESTED[k]
        print("  %-10s %s" % (k, "нет: анимации сделает After Effects сам" if not e else e["версия"] + (" — та же, что в эталоне" if e["версия"] == t else " — ДРУГАЯ (эталон %s): проверить кнопки, tools/probe.py" % t)))
    rest = [e for e in E if not e["вид"]]
    if rest: print("\nДругие панели:"); [print("  %s %s%s" % (e["имя"], e["версия"], "" if e["читаемые_скрипты"] else "  (код закрыт)")) for e in rest]
    for x in X:
        if x["панели"] or x["плагины"]: print("\n%s\n  скрипты: %s\n  плагины: %s" % (x["имя"], ", ".join(x["панели"]) or "нет", ", ".join(x["плагины"]) or "нет"))
    print("\nШрифты стиля:"); [print("  %-28s %s — %s" % (n, "НЕТ" if n in miss else "есть", w)) for n, w in FONTS.items()]
    if miss: print("  Чего нет, искать в Adobe Fonts (их этот список не видит) или подобрать замену: раздел «шрифты» в мой-набор.json")
    if not X: W.append("нет After Effects")
    calls = dict(CALLS["Reels Pro"]) if "Reels Pro" in known else {}
    hosts = [h for k in ("Reels Pro", "NAS Pro") if k in known for h in known[k]["читаемые_скрипты"] if h.endswith(("host/host.jsx", "host\\host.jsx", "naspro_text.jsx"))]
    if "Reels Pro" in known and not any("host.jsx" in h for h in hosts): calls = {}
    new = dict(old, система=platform.platform(), after_effects=X, панели_CEP=E, нет_шрифтов=sorted(miss), эталон=TESTED)
    new["подключить"] = old.get("подключить") or hosts; new["анимации"] = old.get("анимации") or calls
    new.setdefault("шрифты", {}); new.setdefault("заметки", []); new.setdefault("звуки", "")
    if "--звуки" in a: new["звуки"] = a[a.index("--звуки") + 1]
    json.dump(new, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\nЗаписано: мой-набор.json · анимаций через плагин: %d, остальное — средствами After Effects" % len(new["анимации"]))

if __name__ == "__main__": main(sys.argv[1:])
