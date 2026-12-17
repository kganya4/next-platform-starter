"""Cinematic edit engine (v2 style): film grade, 24 fps, real slow motion, letterbox moments,
minimal lowercase type, no shakes / pops / stickers. Cuts land on a 140 bpm grid (B = one beat).

spec = dict(id, music='cine_night'|'cine_air'|None, music_db, nat_db, shots=[...], texts=[...], bars=[(a,b),...], bw=False)
shot = dict(src, at (source impact/anchor seconds), pre (seconds of source before anchor), dur (output seconds),
            speed (1 = real time, 0.4 = 2.5x slower), zoom (push-in amount over the shot), nat (keep its natural sound))
       or dict(black=True, dur=...)
text = dict(t0, t1, kind='serif'|'serif_big'|'label'|'wordmark', s, y (0..1), sub)
"""
import os, subprocess, json, math
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 24
BPM = 140; B = 60/BPM; BAR = 4*B
SERIF = os.path.join(HERE, 'fonts', 'InstrumentSerif-Italic.ttf')
SERIF_R = os.path.join(HERE, 'fonts', 'InstrumentSerif-Regular.ttf')
SANS_L = '/usr/share/fonts/opentype/inter/Inter-Light.otf'
SANS_M = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
SRC = {}  # name -> (path, fps) or (path, fps, hdr)
TONEMAP = ("zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,"
           "zscale=t=bt709:m=bt709:r=tv,format=yuv420p")

def register(name, path):
    """Probe a source clip (phone .mov/.mp4) and register it: frame rate and HDR (iPhone HLG / Dolby Vision) are detected."""
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                          'stream=avg_frame_rate,r_frame_rate,color_transfer', '-of', 'json', path], capture_output=True, text=True).stdout
    s = json.loads(out)['streams'][0]
    num, den = (s.get('avg_frame_rate') or s.get('r_frame_rate') or '30/1').split('/')
    fps = float(num)/float(den or 1) if float(den or 1) else 30.0
    hdr = s.get('color_transfer') in ('arib-std-b67', 'smpte2084')
    SRC[name] = (path, fps, hdr)
    return SRC[name]

GRADE = ("eq=contrast=1.10:saturation=0.72:gamma=0.96,"
         "colorbalance=rs=-0.03:gs=-0.01:bs=0.05:rh=0.05:gh=0.01:bh=-0.04,"
         "curves=all='0/0.035 0.25/0.21 0.6/0.6 1/0.95',"
         "unsharp=5:5:0.55")
GRADE_BW = "hue=s=0,eq=contrast=1.28:gamma=0.92,curves=all='0/0.03 0.3/0.22 0.7/0.76 1/0.96',unsharp=5:5:0.6"

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(' '.join(cmd)[:300] + '\n' + r.stderr[-1500:])

def spaced(s, n=1): return (' '*n).join(s)

def text_png(path, kind, s, y=0.5, sub=None):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def ctext(txt, font, yy, fill, track=0):
        if track:
            widths = [d.textlength(ch, font=font) for ch in txt]; tw = sum(widths) + track*(len(txt)-1)
            x = (W - tw)/2
            for ch, w_ in zip(txt, widths):
                d.text((x, yy), ch, font=font, fill=fill); x += w_ + track
        else:
            tw = d.textlength(txt, font=font); d.text(((W-tw)/2, yy), txt, font=font, fill=fill)
    Y = int(H*y)
    if kind == 'serif':
        f = ImageFont.truetype(SERIF, 74); ctext(s, f, Y-40, (245, 242, 236, 235))
        if sub: ctext(sub.upper(), ImageFont.truetype(SANS_L, 24), Y+52, (235, 232, 226, 190), track=7)
    elif kind == 'serif_big':
        f = ImageFont.truetype(SERIF_R, 210); ctext(s, f, Y-120, (248, 246, 240, 245))
        if sub: ctext(sub.upper(), ImageFont.truetype(SANS_L, 26), Y+120, (235, 232, 226, 200), track=9)
    elif kind == 'label':
        ctext(s.upper(), ImageFont.truetype(SANS_L, 26), Y, (240, 238, 232, 215), track=8)
    elif kind == 'wordmark':
        ctext('KGANYA', ImageFont.truetype(SANS_M, 40), Y-30, (246, 244, 238, 240), track=22)
        d.line([(W/2-60, Y+40), (W/2+60, Y+40)], fill=(246, 244, 238, 120), width=2)
        ctext(s or '@kganya.za', ImageFont.truetype(SANS_L, 24), Y+64, (230, 228, 222, 170), track=5)
    im.save(path)

def render_shot(sh, out, bw=False):
    dur = sh['dur']
    if sh.get('black'):
        run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f'color=c=black:s={W}x{H}:r={FPS}:d={dur}',
             '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out]); return
    if sh.get('img'):   # still photo with a slow push
        z = sh.get('zoom', 0.06)
        vf = (f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},scale={W*2}:{H*2},"
              f"zoompan=z='1+{z}*on/({dur}*{FPS})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
              + (GRADE_BW if (bw or sh.get('bw')) else GRADE) + ",format=yuv420p")
        run(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-t', f'{dur:.3f}', '-i', sh['img'], '-vf', vf,
             '-t', f'{dur:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out]); return
    path, sfps, *rest = SRC[sh['src']]
    hdr = rest[0] if rest else False
    speed = sh.get('speed', 1.0)
    start = sh['at'] - sh.get('pre', 0)
    srcdur = dur*speed + 0.2
    vf = [TONEMAP] if hdr else []
    if speed < 1:
        target = FPS/speed            # source frames needed per output second
        if sfps < target - 1:         # not enough real frames: interpolate (30 fps sources)
            vf.append(f"minterpolate=fps={int(math.ceil(target))}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1")
        vf.append(f"setpts={1/speed:.4f}*PTS")
    z = sh.get('zoom', 0.04); zs = sh.get('z0', 1.0)
    cx, cy = sh.get('cx', 0.5), sh.get('cy', 0.5)
    vf.append(f"fps={FPS}")
    vf.append(f"scale=w='trunc({W}*({zs}+{z}*(1-pow(1-min(t/{dur},1),2)))/2)*2':h=-2:eval=frame:flags=lanczos")
    vf.append(f"crop={W}:{H}:'(iw-{W})*{cx}':'(ih-{H})*{cy}'")
    vf.append(GRADE_BW if (bw or sh.get('bw')) else GRADE)
    vf.append('format=yuv420p')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{start:.3f}', '-t', f'{srcdur:.3f}', '-i', path,
         '-vf', ','.join(vf), '-t', f'{dur:.3f}', '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', out])

def build(spec, outdir, sfxdir, workdir):
    sid = spec['id']; wd = os.path.join(workdir, sid); os.makedirs(wd, exist_ok=True)
    segs, t, nat, starts = [], 0.0, [], []
    for i, sh in enumerate(spec['shots']):
        starts.append(t)
        p = os.path.join(wd, f's{i:02d}.mp4'); render_shot(sh, p, spec.get('bw')); segs.append(p)
        if sh.get('nat') and not sh.get('black'):
            spd = sh.get('speed', 1.0)
            nat.append((SRC[sh['src']][0], sh['at']-sh.get('pre', 0), sh['dur'], t, sh.get('nat_db', 0), spd))
        t += sh['dur']
    total = t
    ends = starts[1:] + [total]
    for tx in spec.get('texts', []):   # text placed relative to a shot: on=index, a=offset from its start, b=offset from its end
        if 'on' in tx:
            i = tx['on'] % len(starts)
            tx['t0'] = starts[i] + tx.get('a', 0.25)
            tx['t1'] = min(ends[i] + tx.get('b', -0.1), total - 0.05) if 'len' not in tx else tx['t0'] + tx['len']
    # letterbox moments may also be given as shot indexes
    spec['bars'] = [(starts[b[0]], ends[b[1]]) if isinstance(b[0], int) and len(b) == 2 and b[1] < len(starts) and isinstance(b[1], int) else b for b in spec.get('bars', [])]
    lst = os.path.join(wd, 'list.txt'); open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
    cat = os.path.join(wd, 'cat.mp4')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', cat])
    inputs = ['-i', cat]; fc = []; last = '0:v'; n = 1
    # letterbox moments
    bh = int(H*0.2)
    for li, (a, b) in enumerate(spec.get('bars', [])):
        fc.append(f"[{last}]drawbox=x=0:y=0:w={W}:h={bh}:color=black:t=fill:enable='between(t,{a},{b})',"
                  f"drawbox=x=0:y={H-bh}:w={W}:h={bh}:color=black:t=fill:enable='between(t,{a},{b})'[lb{li}]"); last = f'lb{li}'
    fc.append(f"[{last}]vignette=angle=PI/4.6,noise=alls=6:allf=t+u[g]"); last = 'g'
    for k, tx in enumerate(spec.get('texts', [])):
        png = os.path.join(wd, f't{k}.png'); text_png(png, tx['kind'], tx.get('s', ''), tx.get('y', 0.5), tx.get('sub'))
        d = tx['t1']-tx['t0']; fi = tx.get('fade', 0.5)
        inputs += ['-loop', '1', '-t', f'{d:.3f}', '-i', png]
        fc.append(f"[{n}:v]format=rgba,fade=in:st=0:d={fi}:alpha=1,fade=out:st={max(d-fi,0):.3f}:d={fi}:alpha=1,setpts=PTS+{tx['t0']:.3f}/TB[tx{k}]")
        fc.append(f"[{last}][tx{k}]overlay=0:0:eof_action=pass[v{k}]"); last = f'v{k}'; n += 1
    fc.append(f"[{last}]format=yuv420p[vout]")
    # audio
    amix = []
    if spec.get('music'):
        inputs += ['-i', os.path.join(sfxdir, spec['music'] + '.wav')]
        mo = spec.get('music_offset', 0.0)
        fc.append(f"[{n}:a]atrim=start={mo}:duration={total:.3f},asetpts=PTS-STARTPTS,volume={spec.get('music_db', -3)}dB,"
                  f"afade=t=out:st={total-1.4:.3f}:d=1.4[mus]"); amix.append('[mus]'); n += 1
    for j, (src, st, d, at, db, spd) in enumerate(nat):
        inputs += ['-ss', f'{st:.3f}', '-t', f'{d*spd+0.05:.3f}', '-i', src]
        chain = f"[{n}:a]"
        if spd < 1:
            chain += f"asetrate=44100*{spd},aresample=44100,"   # slowed, pitched down: heavy, cinematic thump
        chain += (f"afade=t=in:d=0.05,afade=t=out:st={max(d-0.15,0):.3f}:d=0.15,"
                  f"volume={spec.get('nat_db', -4)+db}dB,adelay={int(at*1000)}|{int(at*1000)}[n{j}]")
        fc.append(chain); amix.append(f'[n{j}]'); n += 1
    if amix:
        fc.append(f"{''.join(amix)}amix=inputs={len(amix)}:normalize=0:duration=longest,atrim=duration={total:.3f},"
                  f"alimiter=limit=0.89[aout]")
        amap = ['-map', '[aout]', '-c:a', 'aac', '-b:a', '192k']
    else:
        amap = []
    out = os.path.join(outdir, sid + '.mp4')
    run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(fc), '-map', '[vout]', *amap,
         '-t', f'{total:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-crf', '20', '-maxrate', '9M', '-bufsize', '18M', '-preset', 'slow', '-profile:v', 'high',
         '-movflags', '+faststart', out])
    return out, total
