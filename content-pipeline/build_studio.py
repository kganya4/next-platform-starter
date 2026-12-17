"""Build the Kganya studio page.
usage: python3 build_studio.py OUTDIR [--videos DIR ...]
Items come from studio_items.json; each item's video is looked up as <id>.mp4 in the --videos dirs.
The live page keeps approvals, notes and new cuts in its database (items/, drops/, ideas/, meta/runs); this seed is only the fallback."""
import sys, os, json, shutil, subprocess, argparse
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import studio_content as C
ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--videos', nargs='*', default=[os.path.join(H, 'out2'), os.path.join(H, 'out')])
a = ap.parse_args(); OUT = a.out
os.makedirs(f'{OUT}/v', exist_ok=True); os.makedirs(f'{OUT}/p', exist_ok=True)
items = json.load(open(os.path.join(H, 'studio_items.json')))
def probe(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
for it in items:
    src = next((os.path.join(d, it['id'] + '.mp4') for d in a.videos if os.path.exists(os.path.join(d, it['id'] + '.mp4'))), None)
    if not src: raise SystemExit('missing video for ' + it['id'])
    dst = f"{OUT}/v/{it['id']}.mp4"
    if os.path.abspath(src) != os.path.abspath(dst): shutil.copy(src, dst)
    d = probe(dst); it['dur'] = round(d, 1); it['size'] = f'{os.path.getsize(dst)/1e6:.1f} MB'
    pt = it.get('poster_t', d*0.42)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{pt:.2f}', '-i', dst, '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '3', f"{OUT}/p/{it['id']}.jpg"], check=True)
    it['video'] = f"v/{it['id']}.mp4"; it['poster'] = f"p/{it['id']}.jpg"
seed = dict(items=items, pillars=C.PILLARS, lede=C.LEDE, ideas=C.IDEAS, guide=C.GUIDE,
            plan=dict(name=C.NAME_FIELD, bios=C.BIOS, highlights=C.HIGHLIGHTS, series=C.SERIES, rules=C.PLAN_RULES))
os.makedirs(f'{OUT}/h', exist_ok=True)
for w in C.HIGHLIGHTS: shutil.copy(os.path.join(H, 'hl', w + '.png'), f'{OUT}/h/{w}.png')
html = open(os.path.join(H, 'hub3_template.html')).read()
html = html.replace('__SEED__', json.dumps(seed, ensure_ascii=False).replace('<', '\\u003c'))
open(f'{OUT}/index.html', 'w').write(html)
print('items', len(items), 'MB', round(sum(os.path.getsize(f"{OUT}/v/{i['id']}.mp4") for i in items)/1e6, 1))
