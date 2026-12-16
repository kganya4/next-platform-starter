import sys, time, traceback
sys.path.insert(0, '/tmp/claude-0/s/223634931423/scratchpad')
from specs import SPECS, build
want = sys.argv[1:]
for sp in SPECS:
    if want and not any(sp['id'].startswith(w) for w in want): continue
    t=time.time()
    try:
        d=build(sp, '/tmp/claude-0/s/223634931423/scratchpad/out')
        print(f"OK {sp['id']} {d:.1f}s in {time.time()-t:.0f}s", flush=True)
    except Exception as e:
        print('FAIL', sp['id'], str(e)[-2500:], flush=True)
