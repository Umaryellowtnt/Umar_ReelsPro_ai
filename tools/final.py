#!/usr/bin/env python3
"""Финал 4K отдельным процессом After Effects: final.py reels/01 "ролик.mp4" [первый кадр, последний кадр]
Открытый After Effects не занят и не нужен: рендерится копия сохранённого проекта, поэтому сначала build.py --reopen."""
import glob, json, os, shutil, subprocess, sys, tempfile
APP = os.environ.get('AERENDER') or (sorted(glob.glob('/Applications/Adobe After Effects */aerender') + glob.glob(r'C:\Program Files\Adobe\Adobe After Effects *\Support Files\aerender.exe')) or ['aerender'])[-1]   # самая новая версия, другую указать в AERENDER
if len(sys.argv) < 3: sys.exit(__doc__)
reel, out = sys.argv[1], os.path.abspath(sys.argv[2])
if os.path.exists(out): sys.exit('файл уже есть, не перезаписываю: ' + out)
R = json.load(open(os.path.join(reel, 'reel.json'), encoding='utf-8'))
if not R.get('name'): sys.exit('в reel.json нет name: имя главной композиции')
d = tempfile.mkdtemp(prefix='final_'); prj, mp4 = os.path.join(d, 'p.aep'), os.path.join(d, 'o.mp4')   # латиница в путях, чтобы рендер их точно понял
shutil.copyfile(R['project'], prj)
cmd = [APP, '-project', prj, '-comp', R['name'], '-RStemplate', 'Best Settings', '-OMtemplate', 'H.264 - Match Render Settings - 40 Mbps', '-output', mp4]
if len(sys.argv) > 4: cmd += ['-s', sys.argv[3], '-e', sys.argv[4]]
log = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT).stdout.decode('utf-8', 'replace')
if not os.path.exists(mp4) or 'Finished composition' not in log: sys.exit('не вышло, журнал:\n' + log[-1500:])
shutil.move(mp4, out); shutil.rmtree(d)
print('кадров', log.count(' Seconds') - log.count('Total Time'), os.path.getsize(out), out)
