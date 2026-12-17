# Dark melodic trap beds for the cinematic style. 140 bpm, half-time feel.
# Placeholders cut to tempo: the real song gets added in Instagram/TikTok at posting.
import sys, os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'synth.py')).read().split('# --- TRACK 1')[0]
exec(_src)  # shared helpers: save, t, env, lpf, hpf, bpf, kick, hat, note, place, mtof, reverb, rng, SR, out
BPM = 140; B = 60/BPM; BAR = 4*B

def sat(x, d=2.5): return np.tanh(x*d)/np.tanh(d)

def b808(f0, d, glide_to=None):
    tt = t(d)
    f = np.full(len(tt), f0) if glide_to is None else f0 + (glide_to-f0)*np.clip(tt/0.12, 0, 1)
    ph = 2*np.pi*np.cumsum(f)/SR
    x = np.sin(ph) + 0.15*np.sin(2*ph)
    e = env(len(tt), 0.004, 0.08)*np.exp(-tt*0.9)
    return sat(x*e, 1.8)

def pad(midis, d):
    tt = t(d); x = np.zeros(len(tt))
    for m in midis:
        for det in (-0.12, 0.0, 0.11):
            f = mtof(m+det); x += (2*((f*tt) % 1)-1)
    x = lpf(x, 1400) * env(len(tt), 0.6, 0.8)
    return x/len(midis)

def bell(m, d=1.2):
    tt = t(d); f = mtof(m)
    x = np.sin(2*np.pi*f*tt + 0.8*np.sin(2*np.pi*f*3.5*tt)*np.exp(-tt*6))
    return x*np.exp(-tt*3.2)*env(len(tt), 0.002, 0.2)

def rim(d=0.12):
    tt = t(d); return bpf(rng.standard_normal(len(tt)), 1800, 7000)*np.exp(-tt*45) + 0.4*np.sin(2*np.pi*420*tt)*np.exp(-tt*60)

def track(bars=16, intro=2, name='night', key=61, drums=True):
    L = bars*BAR + 2; mel = np.zeros(int(L*SR)); low = np.zeros_like(mel); drm = np.zeros_like(mel)
    # C# minor: i - VI - III - VII  (C#m, A, E, B)
    prog = [[key, key+3, key+7], [key-4, key, key+3], [key+3, key+7, key+10], [key-2, key+2, key+5]]
    roots = [key-24, key-28, key-21, key-26]
    arp = [0, 7, 12, 15, 12, 7, 3, 7]
    for bar in range(bars):
        c = prog[(bar//2) % 4]; at = bar*BAR
        if bar % 2 == 0: place(mel, pad(c, 2*BAR+0.6)*0.35, at)
        for i, step in enumerate(arp):
            if (bar >= intro or i % 2 == 0):
                place(mel, bell(c[0]+12+step, 0.9)*0.16, at + i*B/2)
        if drums and bar >= intro:
            r = roots[(bar//2) % 4]
            place(low, b808(mtof(r), BAR*0.9)*0.9, at)
            if bar % 2 == 1: place(low, b808(mtof(r), B*1.4, mtof(r+5))*0.7, at + 2.5*B)
            place(drm, kick(0.3)*0.9, at)
            if bar % 4 == 3: place(drm, kick(0.3)*0.7, at + 1.5*B)
            place(drm, rim()*0.55, at + 2*B)                       # half-time snare on 3
            for k in range(8):                                      # 8th hats, with a triplet roll each 4th bar
                place(drm, hat()*0.22*(1 if k % 2 == 0 else 0.6), at + k*B/2)
            if bar % 4 == 3:
                for k in range(6): place(drm, hat(0.03)*0.16, at + 3*B + k*B/6)
    air = lpf(rng.standard_normal(len(mel)), 3000)*0.012
    mix = reverb(mel, 0.35)*0.8 + low + drm*0.85 + air
    mix = mix[:int((bars*BAR+1.5)*SR)]
    mix *= env(len(mix), 0.02, 1.2)
    save(name, mix)

track(16, 2, 'cine_night', 61, True)
track(12, 12, 'cine_air', 61, False)       # no drums: pad + bells only (for the sound-on cut)
print('ok', round(B, 4), round(BAR, 4))
