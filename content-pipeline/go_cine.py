import sys, os, cine
from cine_specs import SPECS
H = os.path.dirname(os.path.abspath(__file__))
for i in range(1, 7): cine.SRC[f'v{i}'] = (os.path.join(H, f'src/v{i}.mp4'), 60 if i == 3 else 30)
os.makedirs(os.path.join(H, 'out2'), exist_ok=True)
want = sys.argv[1:]
for sp in SPECS:
    if want and not any(sp['id'].startswith(w) for w in want): continue
    try:
        o, d = cine.build(sp, os.path.join(H, 'out2'), os.path.join(H, 'sfx'), os.path.join(H, 'work2')); print('OK', sp['id'], round(d, 2), flush=True)
    except Exception as e: print('FAIL', sp['id'], e, flush=True)
