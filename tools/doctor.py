#!/usr/bin/env python3
"""doctor.py — что стоит на компьютере, чего не хватает и что с этим сделать.

  python3 tools/doctor.py          проверить всё (ничего не меняет)
  python3 tools/doctor.py --test   ещё и нажать каждую кнопку UmarbekScript во временной композиции
✓ есть, ! можно работать, но хуже, ✗ без этого не начать. Итог пишет в my-setup.json (в git не попадает).
"""
import glob, os, platform, re, shutil, sys
import rm

SF = "https://developer.apple.com/fonts/"
PY = "https://www.python.org/downloads/release/python-31317/"                        # последний 3.13 с готовым установщиком: для более новых ещё нет части пакетов
OUT, BAD = {}, []


def say(ok, text, fix=None):
    print("%s %s" % ({True: "✓", False: "✗", None: "!"}[ok], text))
    if fix: print("    → " + fix.replace("\n", "\n      "))
    if ok is False: BAD.append(text)
    return ok


def apps():
    """установленные After Effects: [(версия-год, путь)]"""
    if rm.WIN: L = glob.glob(r"C:\Program Files\Adobe\Adobe After Effects *\Support Files\AfterFX.exe")
    else: L = glob.glob("/Applications/Adobe After Effects */Adobe After Effects *.app")
    return sorted((m.group(1), p) for m, p in ((re.search(r"After Effects (?:CC )?(\d{4})(?:\.app$|[\\/])", p if rm.WIN else os.path.basename(p)), p) for p in L) if m)


def panels(year):
    """панели и расширения, которые стоят у человека: имена, без чтения содержимого"""
    if rm.WIN:
        A = [r"C:\Program Files\Adobe\Adobe After Effects %s\Support Files\Scripts\ScriptUI Panels" % year] + glob.glob(os.path.expandvars(r"%APPDATA%\Adobe\After Effects\*\Scripts\ScriptUI Panels")); C = [os.path.expandvars(r"%APPDATA%\Adobe\CEP\extensions"), r"C:\Program Files (x86)\Common Files\Adobe\CEP\extensions"]
    else:
        A = ["/Applications/Adobe After Effects %s/Scripts/ScriptUI Panels" % year] + glob.glob(os.path.expanduser("~/Library/Preferences/Adobe/After Effects/*/Scripts/ScriptUI Panels")); C = [os.path.expanduser("~/Library/Application Support/Adobe/CEP/extensions"), "/Library/Application Support/Adobe/CEP/extensions"]
    own = {"Create Nulls From Paths.jsx", "VR Comp Editor.jsx"}
    S = sorted({f for d in A if os.path.isdir(d) for f in os.listdir(d) if f.lower().endswith((".jsx", ".jsxbin")) and f not in own}); X = sorted({f for d in C if os.path.isdir(d) for f in os.listdir(d) if not f.startswith((".", "com.adobe", "CC_LIBRARIES"))})
    return S, X


def python_ok(v):
    """для каких версий Python есть все пакеты; на Mac с процессором Intel — до 3.13"""
    return (3, 9) <= tuple(v[:2]) <= (3, 13 if rm.MAC and platform.machine() == "x86_64" else 14)


def python_side():
    v = sys.version_info; say(v >= (3, 9), "Python %d.%d" % v[:2], None if v >= (3, 9) else "поставь Python 3.13: " + PY)
    miss = []
    for m, n in (("numpy", "numpy"), ("PIL", "Pillow"), ("imageio_ffmpeg", "imageio-ffmpeg"), ("faster_whisper", "faster-whisper")):
        try: __import__(m)
        except Exception: miss.append(n)
    hard = [m for m in miss if m in ("numpy", "Pillow")]
    if miss: say(False if hard else None, "нет пакетов Python: " + ", ".join(miss), "python3 tools/install.py   (поставит в папку .venv внутри репозитория, систему не трогает)" + ("" if python_ok(v) else ". Для Python %d.%d пакеты есть не все: install.py поищет подходящий, а не найдёт — поставь рядом 3.13: %s" % (v[0], v[1], PY)))
    else: say(True, "пакеты Python на месте: кадры, звук, распознавание речи")
    ok = "imageio-ffmpeg" not in miss or shutil.which("ffmpeg"); say(bool(ok), "ffmpeg " + ("есть" if ok else "нет"), None if ok else "python3 tools/install.py")
    free = shutil.disk_usage(rm.ROOT).free / 1e9; say(True if free > 15 else None if free > 5 else False, "свободно на диске %.0f ГБ" % free, None if free > 15 else "After Effects пишет кэш кадров на диск и может съесть десятки гигабайт. Освободи место или уменьши кэш: Settings → Media & Disk Cache")
    OUT.update(python="%d.%d" % v[:2], missing=miss, free_gb=round(free))


ASK = r"""(function(){ var o = { ae: app.version, lang: app.isoLanguage, project: app.project.file ? app.project.file.fsName : null, unsaved: app.project.dirty, comp: app.project.activeItem ? app.project.activeItem.name : null,
  write: app.preferences.getPrefAsLong("Main Pref Section", "Pref_SCRIPTING_FILE_NETWORK_SECURITY") == 1, fx: [], fonts: {}, umarbek: null }, i, e, f;
  for (i = 0; i < app.effects.length; i++) { e = app.effects[i]; if (e.category && !/^(ADBE|CC |CS |APC|CINEMA|Keylight|SYNTHAP|EXtractoR|ISL|mocha|VISINF)/.test(e.matchName) && !/^(CC |VR |Cryptomatte|IDentifier|EXtractoR)/.test(e.displayName)) o.fx.push(e.displayName); }
  %s
  RM.F = { main: null, script: null }; try { RM.fonts({}); o.fonts.main = RM.F.main.id; o.fonts.script = RM.F.script ? RM.F.script.ps : null; } catch (x) { o.fonts.error = String(x); }
  try { RM.umarbek(); o.umarbek = true; } catch (x2) { o.umarbek = String(x2.message || x2); }
  return o; })();"""

TEST = r"""(function(){ %s
  var was = app.project.activeItem, c = app.project.items.addComp("RM · проверка", 1080, 1920, 1, 4, 30), i, l, bad = [], good = [], b, f; c.openInViewer(); RM.init(c, { root: %s });
  for (i = 0; i < RM.BUTTONS.length; i++) { b = RM.BUTTONS[i]; if (b === "fade on") continue; l = RM.text("проверка слов", { font: "Semibold", size: 80, x: 540, y: 200 + i * 130, from: 0.2, to: 4 }); try { if (!/bounce/.test(b)) RM.press(l, b, 0.6, "out"); RM.press(l, b, 1); good.push(b); } catch (e) { bad.push(b + ": " + (e.message || e)); } }
  c.remove(); if (was instanceof CompItem) was.openInViewer(); return { good: good, bad: bad }; })();"""


def ae_side(test):
    import ae
    A = apps(); OUT["installed"] = [a for a, _ in A]
    if not A: return say(False, "After Effects не найден", "поставь через Creative Cloud. Нужна версия 2024 или новее")
    say(True, "установлен After Effects: " + ", ".join(a for a, _ in A))
    if not rm.WIN:
        P = ae.pids()
        if not P: return say(False, "After Effects закрыт", "открой After Effects и проект, потом запусти проверку ещё раз")
        if len(P) > 1 and not os.environ.get("AE_PID"): return say(False, "открыто несколько After Effects: %s" % ", ".join(str(p) for p, _ in P), "закрой лишний и повтори")
    r = ae.run_code(ASK.replace("%s", ae.LIB), timeout=120)
    if not r.get("ok"): return say(False, "After Effects не выполняет команды: %s" % r.get("error"), "включи Settings → Scripting & Expressions → Allow Scripts to Write Files and Access Network")
    o = r["result"]; OUT.update(ae=o["ae"], lang=o["lang"], fonts=o["fonts"], effects_3rd=o["fx"]); v = tuple(int(x) for x in re.findall(r"\d+", o["ae"])[:2])
    say(True if v >= (24, 3) else None if v >= (22, 0) else False, "запущен After Effects %s, команды проходят" % o["ae"], None if v >= (24, 3) else "до версии 24.3 пробелы между словами будут чуть уже, чем на образце. Обнови через Creative Cloud, если можно")
    say(bool(o["write"]), "скриптам %s писать файлы" % ("разрешено" if o["write"] else "запрещено"), None if o["write"] else "Settings → Scripting & Expressions → включи Allow Scripts to Write Files and Access Network")
    say(o["umarbek"] is True, "UmarbekScript %s" % ("отвечает, все 12 кнопок на месте" if o["umarbek"] is True else "не работает: %s" % o["umarbek"]), None if o["umarbek"] is True else "python3 tools/install.py, потом перезапусти After Effects")
    m, s = o["fonts"].get("main"), o["fonts"].get("script")
    if not m: say(False, "нет ни одного подходящего шрифта", "python3 tools/install.py поставит похожий Inter Display. Точно как на образце: SF Pro, %s" % SF)
    else: say(True if m == "SF Pro Display" else None, "основной шрифт: " + m, None if m == "SF Pro Display" else ("точно как на образце будет с SF Pro: скачай %s, открой, поставь, перезапусти After Effects" % SF if rm.MAC else "SF Pro Apple раздаёт только для Mac. На Windows лучшая замена — Inter Display: python3 tools/install.py") if m != "Inter Display" or rm.MAC else None)
    say(True if s else None, "рукописный шрифт: " + (s or "нет, слово встанет курсивом основного"), None if s else "python3 tools/install.py поставит его из репозитория (install/fonts, бесплатный, с русскими буквами)")
    S, X = panels(A[-1][0]); inst = any(f.lower().startswith("umarbekscript") for f in S); OUT.update(panels=S, extensions=X, umarbek=o["umarbek"] is True, umarbek_panel=inst)
    say(True if inst else None, "панель UmarbekScript %s в меню Window" % ("есть" if inst else "не стоит"), None if inst else "python3 tools/install.py   (нейронке хватает файла из репозитория, панель нужна, чтобы нажимать руками)")
    print("  другие панели: %s\n  сторонние эффекты: %s" % (", ".join(x for x in S + X if not x.lower().startswith(("umarbekscript", "reels montage"))) or "нет", ", ".join(o["fx"][:30]) or "нет"))
    print("  проект: %s%s, открыта композиция: %s" % (o["project"] or "ни разу не сохранён", ", есть несохранённое" if o["unsaved"] else "", o["comp"] or "нет"))
    if test and o["umarbek"] is True:
        t = ae.js(TEST.replace("%s", ae.LIB, 1).replace("%s", ae.jstr(rm.ROOT), 1), timeout=300); say(not t["bad"], "проба кнопок: работают %d из %d" % (len(t["good"]), len(t["good"]) + len(t["bad"])), "\n".join(t["bad"]) or None)


if __name__ == "__main__":
    if "-h" in sys.argv or "--help" in sys.argv: print(__doc__); sys.exit()
    print("%s %s\n" % ("macOS" if rm.MAC else platform.system(), platform.mac_ver()[0] or platform.release())); OUT["os"] = "%s %s" % (platform.system(), platform.release())
    python_side(); ae_side("--test" in sys.argv); OUT["ready"] = not BAD; rm.save(os.path.join(rm.ROOT, "my-setup.json"), OUT)
    print("\n" + ("Можно работать. Дальше: python3 tools/scan.py" if not BAD else "Пока нельзя: исправь %d ✗ сверху и запусти ещё раз" % len(BAD))); sys.exit(0 if not BAD else 1)
