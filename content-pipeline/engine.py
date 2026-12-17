"""Mini edit engine: spec dict -> vertical 1080x1920 mp4 via ffmpeg."""
import os, re, subprocess, json, math, hashlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = '/tmp/claude-0/s/223634931423/scratchpad'
SRC = {f'v{i}': f'{S}/src/v{i}.mp4' for i in range(1, 7)}
SFX = f'{S}/sfx'
W, H, FPS = 1080, 1920, 30
LIME = (198, 255, 61)
GREEN = (11, 61, 46)
INK = (12, 14, 12)
FONT = {
    'black': '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',
    'xbold': '/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf',
    'bold': '/usr/share/fonts/opentype/inter/Inter-Bold.otf',
    'semi': '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',
    'med': '/usr/share/fonts/opentype/inter/Inter-Medium.otf',
}
EMOJI_FONT = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
EMOJI_RE = re.compile('([\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50\u2B06\u2194-\u21FF\u23E9-\u23FA]\uFE0F?)')


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(' '.join(cmd)[:3000] + '\n' + r.stderr[-3000:])
    return r


# ---------------------------------------------------------------- text art
_fc = {}
def font(name, size):
    k = (name, size)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(FONT[name], size)
    return _fc[k]

_em = {}
def emoji_img(ch, size):
    k = (ch, size)
    if k not in _em:
        f = ImageFont.truetype(EMOJI_FONT, 109)
        im = Image.new('RGBA', (140, 140), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((4, 4), ch, font=f, embedded_color=True)
        im = im.crop(im.getbbox())
        sc = size / im.height
        _em[k] = im.resize((max(1, int(im.width * sc)), size), Image.LANCZOS)
    return _em[k]


def runs_of(line):
    """split '*hi* there ⛳' into [(text, highlight, is_emoji)]"""
    out = []
    hl = False
    for part in re.split(r'(\*)', line):
        if part == '*':
            hl = not hl
            continue
        for p in EMOJI_RE.split(part):
            if not p:
                continue
            out.append((p, hl, bool(EMOJI_RE.fullmatch(p))))
    return out


def measure_run(r, f, size):
    t, hl, em = r
    if em:
        return emoji_img(t, int(size * 0.95)).width + 6
    return int(f.getlength(t))


def text_block(text, style='hook', size=None, maxw=940, align='center'):
    """Render multiline text block into RGBA image (tight)."""
    st = STYLES[style]
    size = size or st['size']
    f = font(st['font'], size)
    # word wrap respecting *highlight*
    lines = []
    for para in text.split('\n'):
        words = para.split(' ')
        cur = ''
        for w_ in words:
            trial = (cur + ' ' + w_).strip()
            plain = trial.replace('*', '')
            if f.getlength(plain) > maxw - 2 * st.get('padx', 0) and cur:
                lines.append(cur)
                # keep highlight state across wrap
                if cur.count('*') % 2 == 1:
                    lines[-1] += '*'
                    w_ = '*' + w_
                cur = w_
            else:
                cur = trial
        lines.append(cur)
    lh = int(size * st.get('lh', 1.12))
    widths = [sum(measure_run(r, f, size) for r in runs_of(l)) for l in lines]
    padx, pady = st.get('padx', 0), st.get('pady', 0)
    stroke = st.get('stroke', 0)
    bw = max(widths) + 2 * padx + 2 * stroke + 40
    bh = lh * len(lines) + 2 * pady + 2 * stroke + 40
    im = Image.new('RGBA', (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    y = 20 + pady + stroke
    for l, wd in zip(lines, widths):
        x = (bw - wd) // 2 if align == 'center' else 20 + padx + stroke
        if st.get('bg'):  # per-line pill (TikTok caption style)
            r = int(size * 0.28)
            d.rounded_rectangle([x - padx, y - pady * 0.55, x + wd + padx, y + lh + pady * 0.35], r, fill=st['bg'])
        for r_ in runs_of(l):
            t, hl, em = r_
            if em:
                e = emoji_img(t, int(size * 0.95))
                im.alpha_composite(e, (int(x + 3), int(y + (lh - e.height) / 2 - size * 0.02)))
                x += e.width + 6
                continue
            col = st['hl'] if hl else st['fill']
            if hl and st.get('hlbg'):
                tw = f.getlength(t)
                d.rounded_rectangle([x - 10, y + lh * 0.04, x + tw + 10, y + lh * 0.98], 14, fill=st['hlbg'])
                col = st['hlfill']
            d.text((x, y + (lh - size) / 2 - size * 0.08), t, font=f, fill=col,
                   stroke_width=stroke, stroke_fill=st.get('sfill', (0, 0, 0)))
            x += f.getlength(t)
        y += lh
    if st.get('shadow'):
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
        a = im.split()[3].point(lambda v: int(v * 0.55))
        sh.putalpha(a)
        sh = sh.filter(ImageFilter.GaussianBlur(10))
        base = Image.new('RGBA', im.size, (0, 0, 0, 0))
        base.alpha_composite(sh, (0, 6))
        base.alpha_composite(im)
        im = base
    return im.crop(im.getbbox())


STYLES = {
    'hook': dict(font='black', size=92, fill=(255, 255, 255), hl=LIME, stroke=7, sfill=(0, 0, 0), lh=1.08, shadow=True),
    'hookdark': dict(font='black', size=92, fill=(255, 255, 255), hl=LIME, stroke=0, lh=1.08, shadow=True),
    'pill': dict(font='xbold', size=60, fill=INK, hl=(30, 120, 60), bg=(255, 255, 255), padx=26, pady=14, lh=1.3),
    'lime': dict(font='xbold', size=60, fill=INK, hl=(22, 96, 30), bg=LIME, padx=26, pady=14, lh=1.3),
    'dark': dict(font='xbold', size=56, fill=(255, 255, 255), hl=LIME, bg=(10, 14, 12, 215), padx=26, pady=14, lh=1.3),
    'cap': dict(font='xbold', size=64, fill=(255, 255, 255), hl=LIME, stroke=6, sfill=(0, 0, 0), lh=1.12, shadow=True),
    'label': dict(font='black', size=54, fill=INK, hl=INK, bg=LIME, padx=22, pady=10, lh=1.25),
    'huge': dict(font='black', size=240, fill=(255, 255, 255), hl=LIME, stroke=10, sfill=(0, 0, 0), lh=1.0, shadow=True),
    'big': dict(font='black', size=150, fill=(255, 255, 255), hl=LIME, stroke=9, sfill=(0, 0, 0), lh=1.0, shadow=True),
    'small': dict(font='semi', size=40, fill=(255, 255, 255), hl=LIME, stroke=4, sfill=(0, 0, 0), lh=1.2, shadow=True),
    'hlbox': dict(font='black', size=88, fill=(255, 255, 255), hl=INK, hlbg=LIME, hlfill=INK, stroke=6, sfill=(0, 0, 0), lh=1.15, shadow=True),
}


def stat_card(label, value, unit='', accent=LIME, w=460):
    im = Image.new('RGBA', (w + 40, 300), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([20, 20, 20 + w, 260], 34, fill=(10, 16, 13, 225), outline=accent, width=5)
    d.text((50, 46), label.upper(), font=font('bold', 34), fill=(200, 210, 200))
    f = font('black', 112)
    d.text((46, 92), value, font=f, fill=accent)
    if unit:
        d.text((52 + f.getlength(value) + 6, 160), unit, font=font('xbold', 44), fill=(255, 255, 255))
    return im.crop(im.getbbox())


def brand_bug():
    im = Image.new('RGBA', (520, 90), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, 76, 76], 20, fill=LIME)
    d.text((17, 4), 'K', font=font('black', 62), fill=INK)
    d.text((92, 2), 'KGANYA', font=font('black', 40), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    d.text((92, 46), '@kganya.za', font=font('bold', 26), fill=(235, 240, 235), stroke_width=2, stroke_fill=(0, 0, 0))
    return im.crop(im.getbbox())


def end_card(line1='Follow for more', line2='New one tomorrow', sub='@kganya.za'):
    im = Image.new('RGBA', (W, H), (4, 20, 14, 150))
    d = ImageDraw.Draw(im)
    cx = W // 2
    d.rounded_rectangle([cx - 110, 560, cx + 110, 780], 56, fill=LIME)
    fk = font('black', 180)
    d.text((cx - fk.getlength('K') / 2, 568), 'K', font=fk, fill=INK)
    f = font('black', 110)
    d.text((cx - f.getlength('KGANYA') / 2, 820), 'KGANYA', font=f, fill=(255, 255, 255))
    f2 = font('bold', 40)
    t = 'G O L F   \u00b7   T E N N I S   \u00b7   L I F E'
    d.text((cx - f2.getlength(t) / 2, 950), t, font=f2, fill=(220, 230, 220))
    blk = text_block(line1, 'lime', size=66)
    im.alpha_composite(blk, (cx - blk.width // 2, 1080))
    f3 = font('xbold', 52)
    d.text((cx - f3.getlength(line2) / 2, 1230), line2, font=f3, fill=(255, 255, 255))
    f4 = font('semi', 38)
    d.text((cx - f4.getlength(sub) / 2, 1310), sub, font=f4, fill=LIME)
    return im


# ---------------------------------------------------------------- segments
def atempo_chain(f):
    parts = []
    while f < 0.5:
        parts.append(0.5); f /= 0.5
    while f > 2.0:
        parts.append(2.0); f /= 2.0
    parts.append(f)
    return ','.join(f'atempo={p:.5f}' for p in parts)


def render_segment(sg, out):
    src = SRC[sg['src']]
    ss, dur = sg['ss'], sg['dur']
    speed = sg.get('speed', 1.0)
    odur = dur / speed
    hold = sg.get('hold', 0)
    z0 = sg.get('z0', 1.0)
    z1 = sg.get('z1', z0)
    cx, cy = sg.get('cx', 0.5), sg.get('cy', 0.5)
    cx1, cy1 = sg.get('cx1', cx), sg.get('cy1', cy)
    srcfps = 60 if sg['src'] == 'v3' else 30
    vf = [f'setpts=(PTS-STARTPTS)/{speed}']
    if speed < 1 and srcfps * speed < 29 and sg.get('interp', True):
        vf.append('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1')
    vf.append('fps=30')
    if sg.get('hflip'):
        vf.append('hflip')
    # zoom with easing, per-frame
    p = f'(min(t/{odur:.4f},1))'
    e = f'({p}*{p}*(3-2*{p}))' if sg.get('ease', True) else p
    Z = f'({z0}+({z1}-{z0})*{e})'
    vf.append(f"scale=w='trunc({W}*{Z}/2)*2+2':h='trunc({H}*{Z}/2)*2+2':eval=frame:flags=bicubic")
    X = f'(iw-{W})*({cx}+({cx1}-{cx})*{e})'
    Y = f'(ih-{H})*({cy}+({cy1}-{cy})*{e})'
    if 'shake' in sg:  # impact time in output secs
        ti = sg['shake']
        amp = sg.get('shake_amp', 16)
        X += f'+if(gt(t,{ti}),{amp}*sin(95*t)*exp(-7*(t-{ti})),0)'
        Y += f'+if(gt(t,{ti}),{amp}*cos(83*t)*exp(-7*(t-{ti})),0)'
    vf.append(f"crop={W}:{H}:x='max(0,min(iw-{W},{X}))':y='max(0,min(ih-{H},{Y}))'")
    grade = sg.get('grade', 'std')
    G = {
        'std': 'eq=contrast=1.06:saturation=1.18:gamma=0.98,vignette=PI/5',
        'warm': 'eq=contrast=1.05:saturation=1.1,colorbalance=rs=0.06:gs=0.01:bs=-0.06:rm=0.04:bm=-0.04,vignette=PI/5',
        'cool': 'eq=contrast=1.08:saturation=1.05,colorbalance=bs=0.06:rs=-0.03,vignette=PI/4.5',
        'bw': 'hue=s=0,eq=contrast=1.2,vignette=PI/4',
        'cine': 'eq=contrast=1.12:saturation=0.95:gamma=0.95,colorbalance=bs=0.05:bm=0.02:rh=0.05,vignette=PI/4',
        'none': 'null',
        'blur': 'boxblur=24:2,eq=brightness=-0.12',
    }[grade]
    vf.append(G)
    if hold:
        vf.append(f'tpad=stop_mode=clone:stop_duration={hold}')
    vf.append('format=yuv420p')
    total = odur + hold
    au = sg.get('audio', 'orig')
    if au == 'mute':
        af = None
    else:
        af = []
        if speed < 1 and au == 'deep':
            r = max(speed, 0.5)
            af.append(f'asetrate={int(44100 * r)},aresample=44100')
            rest = speed / r
            if abs(rest - 1) > 1e-3:
                af.append(atempo_chain(rest))
        elif abs(speed - 1) > 1e-3:
            af.append(atempo_chain(speed))
        af.append(f'apad,atrim=0:{total:.4f}')
        if hold:
            af.append(f'afade=t=out:st={odur:.3f}:d=0.25')
    cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', f'{ss:.3f}', '-t', f'{dur:.3f}', '-i', src]
    if af is None:
        cmd += ['-f', 'lavfi', '-t', f'{total:.4f}', '-i', 'anullsrc=r=44100:cl=stereo']
    cmd += ['-vf', ','.join(vf)]
    if af is None:
        cmd += ['-map', '0:v', '-map', '1:a']
    else:
        cmd += ['-af', 'aresample=44100,aformat=channel_layouts=stereo,' + ','.join(af), '-map', '0:v', '-map', '0:a']
    cmd += ['-t', f'{total:.4f}', '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-threads', '2',
            '-c:a', 'pcm_s16le', '-ar', '44100', '-ac', '2', out.replace('.mp4', '.mov')]
    run(cmd)
    return total


def render_split(sg, out):
    """two sources side by side (hstack), each crop 540x1920."""
    parts = []
    tot = sg['dur']
    for k, side in enumerate(sg['sides']):
        o = f'{out}_{k}.mov'
        s2 = dict(side)
        s2.setdefault('dur', tot)
        # render as half width
        src = SRC[s2['src']]
        sp = s2.get('speed', 1.0)
        z = s2.get('z0', 1.0)
        vf = [f'setpts=(PTS-STARTPTS)/{sp}']
        if sp < 1 and (60 if s2['src'] == 'v3' else 30) * sp < 29:
            vf.append('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1')
        vf += ['fps=30', f'scale={int(W * z)}:{int(H * z)}',
               f"crop=540:1920:x='(iw-540)*{s2.get('cx', 0.5)}':y='(ih-1920)*{s2.get('cy', 0.5)}'",
               'eq=contrast=1.06:saturation=1.18', 'format=yuv420p']
        d = s2['dur']
        run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{s2['ss']:.3f}", '-t', f'{d:.3f}', '-i', src, '-vf', ','.join(vf),
             '-af', f'aresample=44100,aformat=channel_layouts=stereo,{atempo_chain(sp) if sp != 1 else "anull"},apad,atrim=0:{tot}',
             '-t', f'{tot}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-c:a', 'pcm_s16le', o])
        parts.append(o)
    vol = sg.get('vols', [1, 1])
    run(['ffmpeg', '-v', 'error', '-y', '-i', parts[0], '-i', parts[1], '-filter_complex',
         f'[0:v][1:v]hstack=inputs=2,drawbox=x=537:y=0:w=6:h=1920:color=white:t=fill,vignette=PI/5,format=yuv420p[v];'
         f'[0:a]volume={vol[0]}[a0];[1:a]volume={vol[1]}[a1];[a0][a1]amix=inputs=2:normalize=0[a]',
         '-map', '[v]', '-map', '[a]', '-t', f'{tot}', '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16',
         '-c:a', 'pcm_s16le', '-ar', '44100', '-ac', '2', out.replace('.mp4', '.mov')])
    return tot


# ---------------------------------------------------------------- piece
def build(spec, outdir):
    pid = spec['id']
    work = f'{S}/work/{pid}'
    os.makedirs(work, exist_ok=True)
    os.makedirs(outdir, exist_ok=True)
    # 1. segments (cached by hash)
    seg_files, starts, t = [], [], 0.0
    for i, sg in enumerate(spec['segs']):
        h = hashlib.md5(json.dumps(sg, sort_keys=True).encode()).hexdigest()[:10]
        f = f'{work}/seg{i:02d}_{h}.mp4'
        mov = f.replace('.mp4', '.mov')
        if not os.path.exists(mov):
            d = render_split(sg, f) if 'sides' in sg else render_segment(sg, f)
        d = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mov]).stdout)
        starts.append(t)
        t += d
        seg_files.append(mov)
    total = t
    with open(f'{work}/list.txt', 'w') as fh:
        for f in seg_files:
            fh.write(f"file '{f}'\n")
    base = f'{work}/base.mov'
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{work}/list.txt', '-c', 'copy', base])
    spec['_starts'] = starts
    spec['_total'] = total

    # resolve times that may reference segments: ('s', idx, offset)
    def T(v):
        if isinstance(v, (list, tuple)):
            return starts[v[0]] + v[1]
        if isinstance(v, str) and v.startswith('end'):
            return total + float(v[3:] or 0)
        return float(v)

    # 2. overlays
    inputs = ['-i', base]
    fc = []
    vlabel = '0:v'
    idx = 1
    ovs = list(spec.get('texts', []))
    if spec.get('bug', True):
        ovs.insert(0, dict(img=brand_bug(), t0=0, t1='end', x=44, y=118, anim='fade', ax='left'))
    if spec.get('endcard'):
        ec = spec['endcard']
        ovs.append(dict(img=end_card(*ec.get('lines', ('Book a bay', 'Link in bio'))), t0=f"end-{ec.get('dur', 2.2)}", t1='end',
                        x=0, y=0, anim='fade', ax='left', full=True))
    vf_pre = []
    # flashes & blur via drawbox / boxblur
    for fl in spec.get('flash', []):
        a = T(fl)
        vf_pre.append(f"drawbox=x=0:y=0:w=iw:h=ih:color=white@0.85:t=fill:enable='between(t,{a:.3f},{a + 0.05:.3f})'")
        vf_pre.append(f"drawbox=x=0:y=0:w=iw:h=ih:color=white@0.4:t=fill:enable='between(t,{a + 0.05:.3f},{a + 0.11:.3f})'")
    if spec.get('endcard'):
        a = total - spec['endcard'].get('dur', 2.2)
        vf_pre.append(f"boxblur=20:2:enable='gte(t,{a:.3f})'")
    if spec.get('progress', True):
        vf_pre.append(f"drawbox=x=0:y=ih-10:w='iw*t/{total:.3f}':h=10:color=0xC6FF3D@0.95:t=fill")
    for ex in spec.get('drawtext', []):
        vf_pre.append(ex)
    if vf_pre:
        fc.append(f'[0:v]{",".join(vf_pre)}[pre]')
        vlabel = 'pre'
    if spec.get('snow'):
        inputs += ['-stream_loop', '-1', '-i', f'{S}/snow.mov']
        fc.append(f'[{idx}:v]scale={W}:{H},format=rgba[snw]')
        fc.append(f'[{vlabel}][snw]overlay=0:0:shortest=0:eof_action=pass[vsn]')
        vlabel = 'vsn'
        idx += 1
    for k, ov in enumerate(ovs):
        if 'img' in ov:
            img = ov['img']
            if img == 'GIFT':
                img = gift_card()
            elif img == 'BOARD':
                img = leaderboard()
            elif img == 'GOAL':
                img = goal_card()
        elif 'card' in ov:
            img = stat_card(*ov['card'])
        else:
            img = text_block(ov['text'], ov.get('style', 'hook'), ov.get('size'), ov.get('maxw', 940))
        p = f'{work}/ov{k:02d}.png'
        img.save(p)
        t0 = T(ov['t0'])
        t1 = T(ov.get('t1', 'end'))
        t1 = min(t1, total)
        dur = max(0.1, t1 - t0)
        inputs += ['-loop', '1', '-t', f'{dur + 0.05:.3f}', '-i', p]
        anim = ov.get('anim', 'pop')
        chain = [f'format=rgba', f'setpts=PTS-STARTPTS+{t0:.3f}/TB']
        fi, fo = ov.get('fin', 0.12), ov.get('fout', 0.15)
        if anim in ('fade', 'slide', 'pop', 'drop'):
            chain.append(f'fade=t=in:st={t0:.3f}:d={fi}:alpha=1')
        if ov.get('out', True) and t1 < total - 0.01:
            chain.append(f'fade=t=out:st={max(t0, t1 - fo):.3f}:d={fo}:alpha=1')
        if anim == 'pop':
            sc = f"(if(lt(t-{t0:.3f},0.18),0.55+0.55*sin((t-{t0:.3f})/0.18*1.9),1))"
            chain.append(f"scale=w='max(2,trunc(iw*{sc}/2)*2)':h='max(2,trunc(ih*{sc}/2)*2)':eval=frame")
        ax = ov.get('ax', 'center')
        if ov.get('full'):
            X, Y = '0', '0'
        elif ax == 'left':
            X, Y = f"{ov.get('x', 44)}", f"{ov.get('y', 118)}"
        else:
            xs = ov.get('x', 0.5)
            X = f'{xs * W:.1f}-w/2'
            Y = f"{ov.get('y', 0.2) * H:.1f}-h/2"
        if anim == 'slide':
            Y = f'{Y}+90*exp(-16*(t-{t0:.3f}))'
        if anim == 'drop':
            Y = f'{Y}-140*exp(-14*(t-{t0:.3f}))'
        if anim == 'slidex':
            X = f'{X}+600*exp(-14*(t-{t0:.3f}))*{ov.get("dir", 1)}'
        fc.append(f'[{idx}:v]{",".join(chain)}[o{k}]')
        fc.append(f"[{vlabel}][o{k}]overlay=x='{X}':y='{Y}':eval=frame:enable='between(t,{t0:.3f},{t1:.3f})'[v{k}]")
        vlabel = f'v{k}'
        idx += 1
    # 3. audio
    alabels = []
    ov_ = spec.get('orig_vol', 1.0)
    fc.append(f'[0:a]volume={ov_}[a_base]')
    alabels.append('a_base')
    m = spec.get('music')
    if m:
        name, vol = m['name'], m.get('vol', 0.5)
        inputs += ['-i', f'{SFX}/{name}.wav']
        mstart = m.get('start', 0)
        mt0 = T(m.get('t0', 0))
        mt1 = T(m.get('t1', 'end'))
        md = mt1 - mt0
        fl = [f'atrim={mstart}:{mstart + md:.3f}', 'asetpts=PTS-STARTPTS', f'afade=t=in:d={m.get("fin", 0.3)}',
              f'afade=t=out:st={max(0, md - m.get("fout", 1.2)):.3f}:d={m.get("fout", 1.2)}', f'volume={vol}']
        if mt0 > 0:
            fl.append(f'adelay={int(mt0 * 1000)}|{int(mt0 * 1000)}')
        # duck under specified windows
        for (a, b, g) in m.get('duck', []):
            fl.append(f"volume=enable='between(t,{T(a):.3f},{T(b):.3f})':volume={g}")
        fc.append(f'[{idx}:a]{",".join(fl)}[mus]')
        alabels.append('mus')
        idx += 1
    for j, sx in enumerate(spec.get('sfx', [])):
        name, at = sx[0], T(sx[1])
        vol = sx[2] if len(sx) > 2 else 0.6
        inputs += ['-i', f'{SFX}/{name}.wav']
        ms = max(0, int(at * 1000))
        fc.append(f'[{idx}:a]volume={vol},adelay={ms}|{ms}[sx{j}]')
        alabels.append(f'sx{j}')
        idx += 1
    fc.append(''.join(f'[{l}]' for l in alabels) + f'amix=inputs={len(alabels)}:normalize=0:duration=first,'
              f'alimiter=limit=0.89:level=false,afade=t=out:st={max(0, total - 0.35):.3f}:d=0.35[aout]')
    out = f"{outdir}/{pid}.mp4"
    cmd = ['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(fc), '-map', f'[{vlabel}]', '-map', '[aout]',
           '-t', f'{total:.3f}', '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-maxrate', '5M', '-bufsize', '10M',
           '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-threads', '2', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]
    with open(f'{work}/cmd.txt', 'w') as fh:
        fh.write(' '.join(cmd))
    run(cmd)
    # poster + QA sheet
    run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{T(spec.get('poster', 0.6)):.2f}", '-i', out, '-frames:v', '1', '-vf', 'scale=540:-1',
         '-q:v', '3', f'{outdir}/{pid}.jpg'])
    n = 12
    run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-vf', f'fps={n / total:.4f},scale=180:-1,tile={n}x1', '-frames:v', '1', f'{S}/qa/{pid}.jpg'])
    return total


def gift_card():
    w, h = 780, 480
    im = Image.new('RGBA', (w + 80, h + 80), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([40, 52, 40 + w, 52 + h], 40, fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    im.alpha_composite(sh)
    card = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    g = Image.new('RGBA', (w, h))
    gd = ImageDraw.Draw(g)
    for y in range(h):
        k = y / h
        gd.line([(0, y), (w, y)], fill=(int(11 + 10 * k), int(70 - 25 * k), int(50 - 15 * k), 255))
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], 40, fill=255)
    card.paste(g, (0, 0), mask)
    d = ImageDraw.Draw(card)
    # ribbon
    d.rectangle([w - 190, 0, w - 150, h], fill=(198, 255, 61, 230))
    d.rectangle([0, 300, w, 340], fill=(198, 255, 61, 230))
    d.rounded_rectangle([48, 46, 140, 138], 24, fill=LIME)
    d.text((66, 40), '9', font=font('black', 80), fill=INK)
    d.text((160, 50), 'BAY 9', font=font('black', 58), fill=(255, 255, 255))
    d.text((162, 112), 'INDOOR GOLF', font=font('bold', 26), fill=(210, 230, 215))
    d.text((48, 190), 'GIFT CARD', font=font('black', 84), fill=(255, 255, 255))
    d.text((48, 370), 'Good for bay time, lessons & league', font=font('semi', 30), fill=(225, 235, 228))
    d.text((48, 412), 'No expiry \u00b7 any amount', font=font('semi', 30), fill=LIME)
    im.alpha_composite(card, (40, 40))
    return im.crop(im.getbbox())


def leaderboard():
    w = 900
    rows = [('1', 'BAY 9 REGULAR', '258.5'), ('2', 'YOU?', '\u2014'), ('3', 'YOUR BUDDY?', '\u2014'), ('4', 'THE GROUP CHAT', '\u2014')]
    h = 170 + len(rows) * 120
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], 40, fill=(8, 18, 14, 235), outline=LIME, width=5)
    d.text((44, 38), 'LONGEST DRIVE', font=font('black', 58), fill=(255, 255, 255))
    d.text((w - 44 - font('bold', 32).getlength('YDS'), 58), 'YDS', font=font('bold', 32), fill=(180, 200, 185))
    for i, (r, n, v) in enumerate(rows):
        y = 140 + i * 120
        fill = LIME if i == 0 else (255, 255, 255)
        d.rounded_rectangle([30, y, w - 30, y + 100], 24, fill=(255, 255, 255, 22 if i else 40))
        d.text((60, y + 18), r, font=font('black', 56), fill=fill)
        d.text((140, y + 24), n, font=font('xbold', 48), fill=fill)
        fv = font('black', 56)
        d.text((w - 60 - fv.getlength(v), y + 18), v, font=fv, fill=fill)
    return im


def goal_card(best=258.5, goal=270.0, start=200.0):
    w, h = 900, 430
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], 40, fill=(8, 18, 14, 235), outline=LIME, width=5)
    d.text((44, 36), 'ROAD TO 270', font=font('black', 64), fill=(255, 255, 255))
    d.text((44, 116), 'Driver carry + roll, launch monitor', font=font('semi', 30), fill=(180, 200, 185))
    x0, x1, y = 44, w - 44, 210
    d.rounded_rectangle([x0, y, x1, y + 46], 23, fill=(255, 255, 255, 30))
    k = (best - start) / (goal - start)
    d.rounded_rectangle([x0, y, x0 + (x1 - x0) * k, y + 46], 23, fill=LIME)
    d.text((44, 284), 'BEST', font=font('bold', 30), fill=(180, 200, 185))
    d.text((44, 320), f'{best}', font=font('black', 72), fill=LIME)
    fr = font('black', 72); t = f'{goal - best:.1f}'
    d.text((w - 44 - font('bold', 30).getlength('TO GO'), 284), 'TO GO', font=font('bold', 30), fill=(180, 200, 185))
    d.text((w - 44 - fr.getlength(t), 320), t, font=fr, fill=(255, 255, 255))
    return im
