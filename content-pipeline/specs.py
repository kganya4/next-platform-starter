from engine import *

# impact times (seconds) per swing, = audio peak - 0.15
I = dict(
    A2=('v1', 10.33), A3=('v1', 15.57), A4=('v1', 23.56),
    A5=('v2', 5.71), A6=('v2', 11.33), A7=('v2', 17.53),
    A8=('v3', 42.94), A9=('v3', 66.51), A10=('v3', 88.46), A11=('v3', 113.31),
    D1=('v4', 29.49), D2=('v4', 57.80), D3=('v4', 116.65), D4=('v4', 126.38),
    D5=('v5', 24.78), D6=('v5', 58.86),
    D7=('v6', 22.87), D8=('v6', 45.48), D9=('v6', 63.29), D10=('v6', 84.16), D11=('v6', 135.53),
)
PANEL = dict(D1=('v4', 36.6), D2=('v4', 65.0), D3=('v4', 123.0), D5=('v5', 34.0), D6=('v5', 67.0),
             D7=('v6', 30.0), D8=('v6', 50.0), D9=('v6', 68.5), D10=('v6', 92.3), D11=('v6', 145.0))
# framing defaults per source (cx, cy at zoom)
FR = dict(v1=(0.05, 0.62), v2=(0.05, 0.62), v3=(0.35, 0.6), v4=(0.0, 0.6), v5=(0.0, 0.6), v6=(0.0, 0.6))


def sw(key, pre=1.6, post=1.2, speed=1.0, z0=1.15, z1=None, **kw):
    src, t = I[key]
    cx, cy = FR[src]
    d = dict(src=src, ss=t - pre, dur=pre + post, speed=speed, z0=z0, z1=z1 if z1 else z0 + 0.08, cx=cx, cy=cy)
    d.update(kw)
    return d


def imp(key, pre=1.6, speed=1.0):
    """output time of impact within segment made by sw()"""
    return pre / speed


def panel(key, dur=3.2, z0=1.0, z1=1.9, cx=0.0, cy=0.2, **kw):
    src, t = PANEL[key]
    d = dict(src=src, ss=t, dur=dur, z0=z0, z1=z1, cx=cx, cy=cy, audio='mute')
    d.update(kw)
    return d


SPECS = []

# ------------------------------------------------------------------ 01 POV winter
SPECS.append(dict(
    id='01-pov-dark-at-5pm', title='POV: It\'s dark at 5pm and you still got your reps in',
    music=dict(name='lofi', vol=0.55), orig_vol=0.9,
    segs=[sw('D7', pre=2.2, post=1.4, z0=1.12, z1=1.22), sw('A6', pre=1.8, post=1.3, z0=1.2, z1=1.28),
          sw('D10', pre=1.8, post=2.4, z0=1.1, z1=1.25), sw('A9', pre=1.6, post=1.6, z0=1.0, z1=1.12),
          sw('D6', pre=1.5, post=3.0, z0=1.15, z1=1.0, hold=2.2)],
    texts=[dict(text='POV: it\'s dark at 5pm ❄️', style='hook', t0=0.1, t1=(1, 0.2), y=0.2),
           dict(text='and it\'s *38°F* outside', style='hook', t0=(1, 0.0), t1=(2, 0.2), y=0.2),
           dict(text='but it\'s always *72° and sunny* in here', style='hook', t0=(2, 0.2), t1=(4, 0.5), y=0.2),
           dict(text='no off-season.', style='pill', t0=(3, 0.3), t1='end-2.2', y=0.68)],
    endcard=dict(lines=('Winter grind', 'Follow along')),
    poster=(2, 1.0),
    meta=dict(pillar='Lifestyle', format='POV / relatable', goal='Conversion', platforms=['TikTok', 'Reels'],
              hook='POV: it\'s dark at 5pm ❄️',
              caption='Sun sets at 4:45. The swing doesn\'t clock out. ☀️⛳ No off-season this winter.',
              tags=['#golfsimulator', '#indoorgolf', '#wintergolf', '#golftok', '#golfswing', '#afterwork'],
              cta='Follow the winter grind', sound='Original lo-fi bed + live strikes'),
))

# ------------------------------------------------------------------ 02 ASMR
asmr_keys = ['D11', 'A10', 'D10', 'A6', 'D6', 'A3']
segs = []
texts = [dict(text='🔊 sound ON', style='lime', t0=0.0, t1=1.6, y=0.18)]
sfx = []
for k, key in enumerate(asmr_keys):
    pre = 1.0
    segs.append(sw(key, pre=pre, post=0.9, z0=1.3 if key[0] == 'D' else 1.35, z1=1.4 if key[0] == 'D' else 1.45,
                   cy=0.72, shake=pre, shake_amp=10))
texts.append(dict(text='pure strikes only', style='small', t0=0.2, t1='end', y=0.86, anim='fade'))
for k in range(len(asmr_keys)):
    texts.append(dict(text=f'{k + 1}/6', style='cap', t0=(k, 0.0), t1=(k, 1.85), y=0.25, anim='fade', size=56))
SPECS.append(dict(
    id='02-asmr-pure-strikes', title='ASMR: 6 pure strikes (sound on)', orig_vol=1.6, music=None,
    segs=segs, texts=texts, flash=[], poster=(0, 1.1), bug=True,
    meta=dict(pillar='ASMR', format='Sound-first compilation', goal='Watch time / shares', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='🔊 sound ON', caption='No music. No talking. Just compression. 🔊 Which strike sounded best — 1 to 6?',
              tags=['#golfasmr', '#asmr', '#puresound', '#golfsimulator', '#golftok', '#satisfying'],
              cta='Comment your favorite strike', sound='Original audio only (boosted)'),
))

# ------------------------------------------------------------------ 03 258 yards
pre = 2.6
SPECS.append(dict(
    id='03-258-yard-drive', title='Wait for the number: 258.5-yard drive',
    music=dict(name='hype', vol=0.5, duck=[(0, (1, 0.3), 0.35)]), orig_vol=1.0,
    segs=[sw('D11', pre=pre, post=-0.55, z0=1.12, z1=1.3, cy=0.62),
          sw('D11', pre=0.55, post=0.6, speed=0.35, z0=1.4, z1=1.6, cy=0.7, audio='deep', shake=0.55 / 0.35),
          dict(src='v6', ss=135.53 + 0.6, dur=3.2, z0=1.0, z1=1.2, cx=0.6, cy=0.3, audio='orig'),
          panel('D11', dur=4.2, z0=1.0, z1=2.0, cx=0.0, cy=0.17, hold=2.4)],
    flash=[(1, 0.55 / 0.35)],
    texts=[dict(text='wait for the number…', style='hook', t0=0.1, t1=(2, 0.0), y=0.2),
           dict(text='👀', style='hook', size=120, t0=(2, 0.2), t1=(3, 0.0), y=0.2),
           dict(text='*258.5*', style='huge', t0=(3, 1.2), t1='end-2.2', y=0.55),
           dict(text='YARDS', style='label', t0=(3, 1.35), t1='end-2.2', y=0.65),
           dict(card=('Ball speed', '152.4', 'mph'), t0=(3, 2.0), t1='end-2.2', x=0.3, y=0.78, anim='slide'),
           dict(card=('Smash', '1.39', ''), t0=(3, 2.3), t1='end-2.2', x=0.74, y=0.78, anim='slide')],
    sfx=[('riser', 0.4, 0.35), ('boom', (1, 0.55 / 0.35), 0.9), ('whoosh', (2, 0.0), 0.5), ('boom', (3, 1.2), 0.8),
         ('pop', (3, 2.0), 0.5), ('pop', (3, 2.3), 0.5)],
    endcard=dict(lines=('Road to 270', 'Follow the journey')),
    poster=(3, 2.6),
    meta=dict(pillar='Data reveal', format='Delayed reveal', goal='Watch time', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='wait for the number…', caption='Waited for the launch monitor and it did NOT disappoint. 258.5 yds, 152.4 mph ball speed. 🚀 What\'s your longest? 👇',
              tags=['#longdrive', '#golfsimulator', '#driver', '#ballspeed', '#golftok', '#launchmonitor'],
              cta='Comment your longest drive', sound='Hype trap bed + slow-mo impact'),
))

# ------------------------------------------------------------------ 04 best vs worst
SPECS.append(dict(
    id='04-best-vs-worst-drive', title='Best vs worst drive — same guy, same session',
    music=dict(name='hype', vol=0.45, start=6.9), orig_vol=1.0,
    segs=[sw('D9', pre=1.4, post=1.6, z0=1.15, z1=1.25),
          panel('D9', dur=2.6, z0=1.3, z1=1.9, cx=0.0, cy=0.17, grade='cool'),
          sw('D11', pre=1.4, post=1.8, z0=1.15, z1=1.25, shake=1.4),
          panel('D11', dur=3.0, z0=1.3, z1=1.9, cx=0.0, cy=0.17, hold=2.2)],
    flash=[(2, 1.4)],
    texts=[dict(text='WORST drive of the session 💀', style='hook', t0=0.1, t1=(1, 2.6), y=0.2),
           dict(text='79.8 yds · SLICE', style='dark', t0=(1, 0.5), t1=(1, 2.6), y=0.62, anim='slide'),
           dict(text='BEST drive of the session 🔥', style='hook', t0=(2, 0.0), t1='end-2.2', y=0.2),
           dict(text='*258.5* yds · slight fade', style='dark', t0=(3, 0.4), t1='end-2.2', y=0.62, anim='slide'),
           dict(text='+178.7 yards. Same swing?', style='lime', t0=(3, 1.4), t1='end-2.2', y=0.72)],
    sfx=[('scratch', (1, 0.4), 0.55), ('boom', (2, 1.4), 0.8), ('dingup', (3, 0.4), 0.5), ('pop', (3, 1.4), 0.5)],
    endcard=dict(lines=('Same swing?', 'Tell me what changed')),
    poster=(2, 0.7),
    meta=dict(pillar='Data reveal', format='Best vs worst', goal='Comments', platforms=['TikTok', 'Reels'],
              hook='WORST drive of the session 💀', caption='From 79.8 yds to 258.5 yds in the same session. Golf is a humbling sport. 😅 What changed?',
              tags=['#golffail', '#golfsimulator', '#slice', '#driver', '#golftok', '#golfhumor'],
              cta='Comment what changed', sound='Hype bed + record scratch'),
))

# ------------------------------------------------------------------ 05 slow-mo breakdown (60fps iron)
k = 'A10'; src, t = I[k]
SPECS.append(dict(
    id='05-slowmo-swing-breakdown', title='Iron swing breakdown in slow-mo',
    music=dict(name='cine', vol=0.6), orig_vol=0.7,
    segs=[dict(src=src, ss=t - 1.6, dur=0.9, z0=1.0, z1=1.08, cx=0.4, cy=0.6, hold=1.1, grade='cine'),  # address
          dict(src=src, ss=t - 0.7, dur=0.45, speed=0.35, z0=1.1, z1=1.15, cx=0.45, cy=0.5, hold=1.1, grade='cine', audio='mute'),  # top
          dict(src=src, ss=t - 0.25, dur=0.2, speed=0.25, z0=1.2, z1=1.25, cx=0.45, cy=0.7, hold=1.1, grade='cine', audio='deep'),  # impact
          dict(src=src, ss=t - 0.05, dur=0.75, speed=0.5, z0=1.2, z1=1.1, cx=0.45, cy=0.55, hold=1.1, grade='cine', audio='deep'),  # finish
          dict(src=src, ss=t - 1.0, dur=2.0, z0=1.0, z1=1.05, cx=0.4, cy=0.6, grade='cine', hold=2.2)],
    texts=[dict(text='Iron swing, frame by frame', style='hook', size=80, t0=0.1, t1=(0, 2.0), y=0.18),
           dict(text='1 · ADDRESS', style='label', t0=(0, 0.9), t1=(0, 2.0), y=0.72),
           dict(text='2 · TOP', style='label', t0=(1, 1.28), t1=(1, 2.38), y=0.72),
           dict(text='3 · IMPACT', style='label', t0=(2, 0.8), t1=(2, 1.9), y=0.72),
           dict(text='4 · FINISH', style='label', t0=(3, 1.5), t1=(3, 2.6), y=0.72),
           dict(text='now full speed 👇', style='pill', t0=(4, 0.0), t1=(4, 1.8), y=0.2)],
    sfx=[('shutter', (0, 0.9), 0.6), ('shutter', (1, 1.28), 0.6), ('shutter', (2, 0.8), 0.6), ('shutter', (3, 1.5), 0.6), ('whoosh', (4, 0.0), 0.4)],
    endcard=dict(lines=('Save this', 'Compare your own swing')),
    poster=(1, 1.6),
    meta=dict(pillar='Education', format='Freeze-frame breakdown', goal='Saves', platforms=['Reels', 'Shorts', 'TikTok'],
              hook='Iron swing, frame by frame', caption='Address → Top → Impact → Finish. Save this and compare your own swing positions. 📌',
              tags=['#golfswing', '#slowmotion', '#golftips', '#ironplay', '#golfsimulator', '#swinganalysis'],
              cta='Save + compare', sound='Cinematic pad + shutter clicks'),
))

# ------------------------------------------------------------------ 06 rate this swing
SPECS.append(dict(
    id='06-rate-this-swing', title='Rate this swing 1–10',
    music=dict(name='lofi', vol=0.5, start=11), orig_vol=1.0,
    segs=[sw('D10', pre=2.4, post=1.4, z0=1.12, z1=1.2),
          sw('D10', pre=1.0, post=0.7, speed=0.35, z0=1.25, z1=1.4, cy=0.7, audio='deep', shake=1.0 / 0.35),
          panel('D10', dur=3.0, z0=1.2, z1=1.6, cx=0.0, cy=0.2, hold=2.2)],
    flash=[(1, 1.0 / 0.35)],
    texts=[dict(text='Rate this swing *1–10* 👇', style='hook', t0=0.1, t1=(2, 0.0), y=0.2),
           dict(text='slow-mo replay', style='pill', t0=(1, 0.0), t1=(1, 1.4), y=0.68),
           dict(text='239.9 yds · ball speed 147.4', style='dark', t0=(2, 0.4), t1='end-2.2', y=0.66, anim='slide'),
           dict(text='be honest 😅', style='hook', size=80, t0=(2, 0.0), t1='end-2.2', y=0.2)],
    sfx=[('boom', (1, 1.0 / 0.35), 0.6), ('pop', (2, 0.4), 0.5)],
    endcard=dict(lines=('Be honest', 'Drop a number 👇')),
    poster=(0, 1.2),
    meta=dict(pillar='Engagement', format='Rate my swing', goal='Comments', platforms=['TikTok', 'Reels'],
              hook='Rate this swing 1–10 👇', caption='Be honest. 1 to 10 — what are we giving this one? 👇 (239.9 yds, 147.4 mph ball speed)',
              tags=['#ratemyswing', '#golfswing', '#driver', '#golfsimulator', '#golftok'],
              cta='Comment a number', sound='Lo-fi bed'),
))

# ------------------------------------------------------------------ 07 driver vs iron sound (split)
SPECS.append(dict(
    id='07-driver-vs-iron-sound', title='Driver vs iron — which sounds better? (split screen)',
    music=None, orig_vol=1.4,
    segs=[dict(sides=[dict(src='v6', ss=84.16 - 1.6, cx=0.0, z0=1.0, cy=0.5), dict(src='v3', ss=88.46 - 1.6, cx=0.42, z0=1.0, cy=0.5)], dur=3.0),
          dict(sides=[dict(src='v6', ss=135.53 - 1.6, cx=0.0, z0=1.0, cy=0.5), dict(src='v3', ss=113.31 - 1.6, cx=0.42, z0=1.0, cy=0.5)], dur=3.0),
          dict(sides=[dict(src='v5', ss=58.86 - 1.6, cx=0.0, z0=1.0, cy=0.5), dict(src='v2', ss=17.53 - 1.6, cx=0.2, z0=1.0, cy=0.5)], dur=3.4)],
    texts=[dict(text='🔊 Which sounds better?', style='hook', size=84, t0=0.05, t1='end', y=0.17),
           dict(text='DRIVER', style='label', x=0.25, t0=0.3, t1='end', y=0.27),
           dict(text='IRON', style='label', x=0.75, t0=0.3, t1='end', y=0.27),
           dict(text='comment DRIVER or IRON', style='pill', t0=(2, 0.3), t1='end', y=0.66)],
    poster=(0, 1.0),
    meta=dict(pillar='ASMR', format='Split-screen A/B', goal='Comments', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='🔊 Which sounds better?', caption='Driver crack or iron compression? 🔊 Left or right — pick one. 👇',
              tags=['#golfasmr', '#golfsimulator', '#driver', '#irons', '#golftok', '#thisorthat'],
              cta='Comment driver or iron', sound='Original audio only'),
))

# ------------------------------------------------------------------ 08 hyperlapse
SPECS.append(dict(
    id='08-1hr-session-in-20s', title='Full sim session in 20 seconds (hyperlapse)',
    music=dict(name='house', vol=0.7), orig_vol=0.0,
    segs=[dict(src='v6', ss=0, dur=150, speed=8, z0=1.0, z1=1.08, cx=0.2, cy=0.5, audio='mute'),
          dict(src='v6', ss=135.53 - 1.5, dur=3.2, z0=1.15, z1=1.25, cx=0.0, cy=0.6, audio='orig', shake=1.5, hold=2.2)],
    flash=[(1, 1.5)],
    drawtext=["drawtext=fontfile=/usr/share/fonts/opentype/inter/InterDisplay-Black.otf:text='%{eif\\:trunc(min(t,18.75)*8/60)\\:d\\:2}\\:%{eif\\:mod(trunc(min(t,18.75)*8),60)\\:d\\:2}':fontsize=96:fontcolor=0xC6FF3D:borderw=6:bordercolor=black:x=(w-tw)/2:y=h*0.32:enable='lt(t,18.75)'"],
    texts=[dict(text='my full sim session, sped up', style='hook', size=78, t0=0.1, t1=(0, 18.75), y=0.2),
           dict(text='SESSION CLOCK', style='label', size=40, t0=0.1, t1=(0, 18.75), y=0.27),
           dict(text='…and the last swing was the best one 🔥', style='hook', size=78, t0=(1, 0.0), t1='end-2.2', y=0.2)],
    sfx=[('boom', (1, 1.5), 0.6)],
    endcard=dict(lines=('Follow for more', 'New one tomorrow')),
    poster=(0, 6),
    meta=dict(pillar='Behind the scenes', format='Hyperlapse', goal='Reach', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='a full session, sped up', caption='Tee up. Swing. Check the numbers. Repeat. ⏩ The whole session in 20 seconds.',
              tags=['#golfsimulator', '#timelapse', '#golfpractice', '#indoorgolf', '#golftok'],
              cta='Book your hour', sound='Upbeat house bed'),
))

# ------------------------------------------------------------------ 09 things nobody tells you
SPECS.append(dict(
    id='09-golf-sim-truths', title='Things nobody tells you about golf sims',
    music=dict(name='lofi', vol=0.55, start=23), orig_vol=0.7,
    segs=[sw('D7', pre=2.0, post=1.0, z0=1.1, z1=1.2),
          panel('D10', dur=3.0, z0=1.1, z1=1.5),
          dict(src='v3', ss=40.5, dur=3.0, z0=1.0, z1=1.1, cx=0.5, cy=0.4),
          dict(src='v6', ss=47.5, dur=1.2, z0=1.1, z1=1.15, cx=0.4, cy=0.6),  # bending
          dict(src='v4', ss=73.0, dur=1.6, speed=2.0, z0=1.1, z1=1.15, cx=0.3, cy=0.6),
          dict(src='v6', ss=65.0, dur=1.6, speed=2.0, z0=1.1, z1=1.15, cx=0.4, cy=0.6),
          sw('D5', pre=1.5, post=2.0, z0=1.1, z1=1.2, hold=2.2)],
    texts=[dict(text='Things nobody tells you about golf sims', style='hook', size=84, t0=0.1, t1=(1, 0.0), y=0.2),
           dict(text='1. Every swing comes with a *report card* 📊', style='cap', t0=(1, 0.0), t1=(2, 0.0), y=0.2, anim='slidex'),
           dict(text='2. Change courses in seconds 🏔️ → 🌲', style='cap', t0=(2, 0.0), t1=(3, 0.0), y=0.2, anim='slidex'),
           dict(text='3. You WILL bend over 200 times', style='cap', t0=(3, 0.0), t1=(6, 0.0), y=0.2, anim='slidex'),
           dict(text='(tee it up, again)', style='pill', size=48, t0=(4, 0.0), t1=(6, 0.0), y=0.68),
           dict(text='4. One good one makes you come back', style='cap', t0=(6, 0.0), t1='end-2.2', y=0.2, anim='slidex')],
    sfx=[('pop', (1, 0.0), 0.5), ('pop', (2, 0.0), 0.5), ('pop', (3, 0.0), 0.5), ('pop', (6, 0.0), 0.5), ('dingup', (6, 1.5), 0.4)],
    endcard=dict(lines=('Send to your golf group', '@kganya.za')),
    poster=(1, 1.0),
    meta=dict(pillar='Education', format='Listicle', goal='Saves / shares', platforms=['TikTok', 'Reels'],
              hook='Things nobody tells you about golf sims', caption='4 things you only learn after your first sim session. #3 is your lower back. 😂',
              tags=['#golfsimulator', '#indoorgolf', '#golftips', '#golfhumor', '#golftok', '#beginnergolf'],
              cta='Share with your golf group', sound='Lo-fi bed'),
))

# ------------------------------------------------------------------ 10 smash factor
SPECS.append(dict(
    id='10-smash-factor-explained', title='Smash factor explained in 15 seconds',
    music=dict(name='cine', vol=0.55, start=10), orig_vol=0.8,
    segs=[sw('D10', pre=1.4, post=1.2, z0=1.2, z1=1.3, shake=1.4),
          panel('D10', dur=5.5, z0=1.0, z1=1.35, cx=0.1, cy=0.2),
          panel('D9', dur=3.5, z0=1.0, z1=1.35, cx=0.1, cy=0.2, grade='cool', hold=2.2)],
    flash=[(0, 1.4)],
    texts=[dict(text='What is *smash factor*?', style='hook', t0=0.1, t1=(1, 0.0), y=0.2),
           dict(text='ball speed ÷ club speed', style='lime', t0=(1, 0.2), t1=(2, 0.0), y=0.2),
           dict(card=('Ball speed', '147.4', 'mph'), t0=(1, 0.8), t1=(2, 0.0), x=0.3, y=0.58, anim='slide'),
           dict(card=('Club speed', '104.0', 'mph'), t0=(1, 1.2), t1=(2, 0.0), x=0.74, y=0.58, anim='slide'),
           dict(text='= *1.42* 🔥 (max ≈ 1.50 w/ driver)', style='dark', t0=(1, 2.2), t1=(2, 0.0), y=0.72, anim='slide'),
           dict(text='Same swing speed, off the toe…', style='hook', size=78, t0=(2, 0.0), t1='end-2.2', y=0.2),
           dict(text='0.72 smash = 79.8 yds 😬', style='dark', t0=(2, 0.5), t1='end-2.2', y=0.66, anim='slide'),
           dict(text='center contact > swing speed', style='lime', t0=(2, 1.6), t1='end-2.2', y=0.75)],
    sfx=[('boom', (0, 1.4), 0.6), ('pop', (1, 0.8), 0.5), ('pop', (1, 1.2), 0.5), ('ding', (1, 2.2), 0.4), ('scratch', (2, 0.5), 0.4)],
    endcard=dict(lines=('Know your numbers', 'Save for range day')),
    poster=(1, 1.6),
    meta=dict(pillar='Education', format='Explainer', goal='Saves', platforms=['Shorts', 'Reels', 'TikTok'],
              hook='What is smash factor?', caption='Smash factor = ball speed ÷ club speed. 1.42 vs 0.72 — same guy, same club. Center contact is free distance. 📈',
              tags=['#smashfactor', '#golftips', '#launchmonitor', '#golfsimulator', '#driver', '#golfdata'],
              cta='Save for your next range session', sound='Cinematic bed'),
))

# ------------------------------------------------------------------ 11 slice -> fade
SPECS.append(dict(
    id='11-slice-vs-fade-data', title='Slice vs fade: the data doesn\'t lie',
    music=dict(name='house', vol=0.5, start=8), orig_vol=0.9,
    segs=[sw('D8', pre=1.4, post=1.4, z0=1.15, z1=1.25),
          panel('D8', dur=3.0, z0=1.2, z1=1.6, cx=0.0, cy=0.2, grade='cool'),
          sw('D10', pre=1.4, post=1.4, z0=1.15, z1=1.25, shake=1.4),
          panel('D10', dur=3.2, z0=1.2, z1=1.6, cx=0.0, cy=0.2, hold=2.2)],
    flash=[(2, 1.4)],
    texts=[dict(text='Same golfer. Same driver.', style='hook', t0=0.1, t1=(1, 0.0), y=0.2),
           dict(text='SLICE', style='label', t0=(1, 0.0), t1=(2, 0.0), y=0.2),
           dict(text='face *18.9° open* → 121.9 yds', style='dark', t0=(1, 0.4), t1=(2, 0.0), y=0.66, anim='slide'),
           dict(text='FADE', style='label', t0=(3, 0.0), t1='end-2.2', y=0.2),
           dict(text='face *6.2° open* → 239.9 yds', style='dark', t0=(3, 0.4), t1='end-2.2', y=0.66, anim='slide'),
           dict(text='12.7° of face = +118 yards', style='lime', t0=(3, 1.4), t1='end-2.2', y=0.75)],
    sfx=[('scratch', (1, 0.4), 0.4), ('boom', (2, 1.4), 0.6), ('dingup', (3, 0.4), 0.5), ('pop', (3, 1.4), 0.5)],
    endcard=dict(lines=('Fix the face', 'Save for range day')),
    poster=(1, 1.4),
    meta=dict(pillar='Education', format='Data comparison', goal='Saves', platforms=['Shorts', 'Reels', 'TikTok'],
              hook='Same golfer. Same driver.', caption='Slice: face 18.9° open → 121.9 yds. Fade: face 6.2° open → 239.9 yds. Your clubface is the steering wheel. 🎯',
              tags=['#slice', '#golftips', '#clubface', '#launchmonitor', '#golfsimulator', '#driver'],
              cta='Save for range day', sound='House bed'),
))

# ------------------------------------------------------------------ 12 wait for it (247)
SPECS.append(dict(
    id='12-wait-for-it-247', title='Wait for it… (247-yard drive, slow build)',
    music=dict(name='cine', vol=0.5, start=0), orig_vol=0.9,
    segs=[sw('D6', pre=3.0, post=-0.4, z0=1.0, z1=1.35, cy=0.65, speed=0.8, audio='mute'),
          sw('D6', pre=0.4, post=0.5, speed=0.3, z0=1.4, z1=1.55, cy=0.72, audio='deep', shake=0.4 / 0.3, shake_amp=22),
          dict(src='v5', ss=58.86 + 0.5, dur=3.0, z0=1.0, z1=1.2, cx=0.6, cy=0.3),
          panel('D6', dur=3.0, z0=1.0, z1=1.9, cx=0.0, cy=0.17, hold=2.2)],
    flash=[(1, 0.4 / 0.3)],
    texts=[dict(text='wait for it…', style='hook', t0=0.1, t1=(1, 0.4 / 0.3), y=0.2),
           dict(text='*247.0* yds', style='big', t0=(3, 1.0), t1='end-2.2', y=0.55),
           dict(text='carry 246.2 · roll 0.8', style='dark', t0=(3, 1.4), t1='end-2.2', y=0.65, anim='slide')],
    sfx=[('heart', 0.2, 0.7), ('heart', 1.2, 0.75), ('heart', 2.2, 0.8), ('heart', 3.2, 0.85), ('riser', 1.6, 0.4),
         ('boom', (1, 0.4 / 0.3), 1.0), ('whoosh', (2, 0.0), 0.5), ('dingup', (3, 1.0), 0.5)],
    endcard=dict(lines=('Chase your number', 'Follow along')),
    poster=(3, 1.8),
    meta=dict(pillar='Data reveal', format='Suspense build', goal='Watch time', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='wait for it…', caption='Heartbeat on. 247 yards off. ❤️‍🔥 Turn your sound up for this one.',
              tags=['#golfsimulator', '#driver', '#longdrive', '#golftok', '#satisfying', '#slowmo'],
              cta='Chase your number', sound='Cinematic + heartbeat'),
))

# ------------------------------------------------------------------ 13 perfect loop
SPECS.append(dict(
    id='13-perfect-loop', title='Perfect loop: one pure iron (watch it 3x)',
    music=None, orig_vol=1.4, progress=False,
    segs=[dict(src='v3', ss=88.46 - 1.2, dur=2.05, z0=1.18, z1=1.18, cx=0.42, cy=0.62, grade='std'),
          dict(src='v3', ss=88.46 + 0.85, dur=1.0, speed=1.0, z0=1.18, z1=1.18, cx=0.42, cy=0.62, audio='orig')],
    texts=[dict(text='how many times did you watch?', style='pill', size=50, t0=0.0, t1='end', y=0.2, anim='fade', fin=0.01)],
    poster=(0, 0.9),
    meta=dict(pillar='ASMR', format='Seamless loop', goal='Rewatches', platforms=['TikTok', 'Reels'],
              hook='how many times did you watch?', caption='One swing. On repeat. 🔁 Be honest — how many loops?',
              tags=['#golfasmr', '#loop', '#ironplay', '#golfswing', '#satisfying', '#golfsimulator'],
              cta='Comment loop count', sound='Original audio'),
))

# ------------------------------------------------------------------ 14 tennis pro learns golf
SPECS.append(dict(
    id='14-tennis-pro-vs-golf', title='I teach tennis for a living. Golf humbles me.',
    music=dict(name='hype', vol=0.45, start=6.9), orig_vol=0.9,
    segs=[sw('A9', pre=1.6, post=1.4, z0=1.15, z1=1.25),
          sw('D9', pre=1.4, post=1.6, z0=1.15, z1=1.25),
          panel('D9', dur=2.4, z0=1.3, z1=1.8, cx=0.0, cy=0.17, grade='bw'),
          sw('D11', pre=1.4, post=1.6, z0=1.15, z1=1.25, shake=1.4),
          panel('D11', dur=2.6, z0=1.3, z1=1.9, cx=0.0, cy=0.17, hold=2.2)],
    flash=[(3, 1.4)],
    texts=[dict(text='I teach tennis for a living 🎾', style='hook', t0=0.1, t1=(1, 0.0), y=0.2),
           dict(text='so golf should be easy, right?', style='pill', t0=0.8, t1=(1, 0.0), y=0.68),
           dict(text='golf: *not so fast*', style='hook', t0=(1, 0.0), t1=(3, 0.0), y=0.2),
           dict(text='79.8 yds · SLICE 💀', style='dark', t0=(2, 0.3), t1=(3, 0.0), y=0.62, anim='slide'),
           dict(text='…give it a few weeks', style='hook', t0=(3, 0.0), t1='end-2.2', y=0.2),
           dict(text='*258.5* yds 🔥', style='dark', t0=(4, 0.4), t1='end-2.2', y=0.62, anim='slide')],
    sfx=[('scratch', (2, 0.3), 0.5), ('boom', (3, 1.4), 0.8), ('dingup', (4, 0.4), 0.5)],
    endcard=dict(lines=('Racket pro → golfer', 'Follow the switch')),
    poster=(0, 1.0),
    meta=dict(pillar='Personal story', format='Identity hook', goal='Follows', platforms=['Reels', 'TikTok'],
              hook='I teach tennis for a living 🎾', caption='Rackets pro by day. Golf has been humbling me by night. 79.8 → 258.5 — following along? 🎾➡️⛳',
              tags=['#tennispro', '#golftok', '#golfswing', '#golfsimulator', '#tennis', '#newgolfer'],
              cta='Follow the switch', sound='Hype bed + record scratch'),
))

# ------------------------------------------------------------------ 15 after-work routine
SPECS.append(dict(
    id='15-after-work-sim-routine', title='My after-work sim routine',
    music=dict(name='house', vol=0.65, start=16), orig_vol=0.4,
    segs=[dict(src='v6', ss=140.0, dur=1.8, z0=1.0, z1=1.12, cx=0.5, cy=0.3),
          dict(src='v3', ss=26.0, dur=1.8, z0=1.0, z1=1.12, cx=0.5, cy=0.35),
          panel('D7', dur=1.8, z0=1.0, z1=1.4),
          dict(src='v4', ss=8.0, dur=1.6, z0=1.15, z1=1.05, cx=0.5, cy=0.8),
          sw('A8', pre=1.4, post=0.8, z0=1.15, z1=1.2),
          sw('D5', pre=1.4, post=2.0, z0=1.1, z1=1.2, hold=2.2)],
    texts=[dict(text='after-work routine\n(rackets pro edition)', style='hook', size=80, t0=0.1, t1=(1, 0.0), y=0.2),
           dict(text='5:30 · last lesson done 🎾', style='pill', t0=0.6, t1=(1, 0.0), y=0.68),
           dict(text='6:00 · range mode 🏔️', style='pill', t0=(1, 0.1), t1=(2, 0.0), y=0.2, anim='slidex'),
           dict(text='check every number 📊', style='pill', t0=(2, 0.1), t1=(3, 0.0), y=0.2, anim='slidex'),
           dict(text='tee it up (again)', style='pill', t0=(3, 0.1), t1=(4, 0.0), y=0.2, anim='slidex'),
           dict(text='irons first', style='pill', t0=(4, 0.1), t1=(5, 0.0), y=0.2, anim='slidex'),
           dict(text='then send one 🚀 215 yds', style='lime', t0=(5, 0.1), t1='end-2.2', y=0.2, anim='slidex')],
    sfx=[('whoosh', (1, 0.0), 0.4), ('whoosh', (2, 0.0), 0.4), ('whoosh', (3, 0.0), 0.4), ('whoosh', (4, 0.0), 0.4), ('whoosh', (5, 0.0), 0.4)],
    endcard=dict(lines=('Day in the life', 'Follow along')),
    poster=(2, 1.0),
    meta=dict(pillar='Personal story', format='Routine / day in the life', goal='Follows', platforms=['Reels', 'TikTok'],
              hook='after-work routine (rackets pro edition)', caption='Teach tennis all day → hit the sim all night. This is the routine right now. 🎾⛳',
              tags=['#dayinthelife', '#tennispro', '#golfsimulator', '#afterwork', '#golftok', '#routine'],
              cta='Follow along', sound='House bed'),
))

# ------------------------------------------------------------------ 16 which iron was best
keys = ['A5', 'A6', 'A7', 'A11']
segs = []; texts = []
for n, kk in enumerate(keys):
    segs.append(sw(kk, pre=1.6, post=1.3, z0=1.15, z1=1.25, shake=1.6, shake_amp=8))
    texts.append(dict(text=f'{n + 1}', style='huge', size=190, t0=(n, 0.0), t1=(n, 2.9), x=0.84, y=0.34, anim='pop'))
segs[-1]['hold'] = 1.8
texts.insert(0, dict(text='4 iron shots. Which was best? 🤔', style='hook', size=78, t0=0.0, t1='end', y=0.17, anim='fade'))
texts.append(dict(text='comment 1, 2, 3 or 4 👇', style='lime', t0=(3, 2.9), t1='end', y=0.6))
SPECS.append(dict(
    id='16-which-iron-was-best', title='4 iron shots — which was best?',
    music=dict(name='lofi', vol=0.45, start=30), orig_vol=1.1,
    segs=segs, texts=texts, sfx=[('pop', (n, 0.0), 0.4) for n in range(4)], poster=(1, 1.7),
    meta=dict(pillar='Engagement', format='Pick one', goal='Comments', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='4 iron shots. Which was best? 🤔', caption='Four swings, one winner. Judge the strike — 1, 2, 3 or 4? 👇',
              tags=['#golfswing', '#ironplay', '#golfsimulator', '#golftok', '#golfchallenge'],
              cta='Comment 1–4', sound='Lo-fi bed + live strikes'),
))

# ------------------------------------------------------------------ 17 every golfer at the sim
SPECS.append(dict(
    id='17-every-golfer-at-the-sim', title='Every golfer at the sim be like…',
    music=dict(name='hype', vol=0.45, start=13.7), orig_vol=0.8,
    segs=[dict(src='v4', ss=0.0, dur=2.4, speed=1.5, z0=1.1, z1=1.15, cx=0.2, cy=0.6, audio='mute'),
          dict(src='v4', ss=73.5, dur=3.0, speed=2.0, z0=1.1, z1=1.15, cx=0.3, cy=0.6, audio='mute'),
          sw('D9', pre=1.4, post=1.6, z0=1.15, z1=1.2),
          panel('D9', dur=2.0, z0=1.3, z1=1.7, cx=0.0, cy=0.17, grade='bw'),
          dict(src='v6', ss=65.5, dur=2.0, speed=1.5, z0=1.1, z1=1.2, cx=0.4, cy=0.6, audio='mute'),
          sw('D11', pre=1.4, post=1.5, z0=1.15, z1=1.25, shake=1.4),
          panel('D11', dur=2.2, z0=1.3, z1=1.9, cx=0.0, cy=0.17, hold=1.5)],
    flash=[(5, 1.4)],
    texts=[dict(text='every golfer at the sim:', style='hook', size=80, t0=0.0, t1='end', y=0.15, anim='fade'),
           dict(text='"just warming up"', style='pill', t0=0.1, t1=(1, 0.0), y=0.68),
           dict(text='practice swing #47', style='pill', t0=(1, 0.0), t1=(2, 0.0), y=0.68),
           dict(text='"that one doesn\'t count"', style='pill', t0=(3, 0.0), t1=(4, 0.0), y=0.68),
           dict(text='"one more ball"', style='pill', t0=(4, 0.0), t1=(5, 0.0), y=0.68),
           dict(text='*258.5* — "yeah that\'s my normal"', style='lime', t0=(6, 0.4), t1='end', y=0.68)],
    sfx=[('scratch', (3, 0.0), 0.5), ('boom', (5, 1.4), 0.7), ('dingup', (6, 0.4), 0.5)],
    poster=(3, 1.0),
    meta=dict(pillar='Humor', format='Relatable skit', goal='Shares', platforms=['TikTok', 'Reels'],
              hook='every golfer at the sim:', caption='"That one doesn\'t count." — every golfer, every session. 😂 Tag the friend who says this.',
              tags=['#golfhumor', '#golfmemes', '#golfsimulator', '#golftok', '#relatable'],
              cta='Tag your golf buddy', sound='Hype bed + scratch'),
))

# ------------------------------------------------------------------ 18 road to 270 (series launch)
SPECS.append(dict(
    id='18-road-to-270-day-1', title='Road to 270 — Day 1 (series launch)',
    music=dict(name='hype', vol=0.55, start=0), orig_vol=0.7,
    segs=[sw('D5', pre=1.4, post=1.0, z0=1.15, z1=1.25, shake=1.4),
          sw('D11', pre=1.4, post=1.0, z0=1.15, z1=1.25, shake=1.4),
          sw('D10', pre=1.4, post=1.0, z0=1.15, z1=1.25, shake=1.4),
          dict(src='v6', ss=136.0, dur=5.0, z0=1.0, z1=1.1, cx=0.5, cy=0.4, grade='blur')],
    flash=[(0, 1.4), (1, 1.4), (2, 1.4)],
    texts=[dict(text='ROAD TO 270 · DAY 1', style='hook', t0=0.0, t1=(3, 0.0), y=0.18),
           dict(text='one goal for 2027', style='lime', t0=0.3, t1=(3, 0.0), y=0.25),
           dict(img='GOAL', t0=(3, 0.1), t1='end', y=0.47, anim='slide'),
           dict(text='11.5 yards to go', style='hook', size=76, t0=(3, 0.3), t1='end', y=0.16),
           dict(text='follow to see if I get there', style='lime', t0=(3, 0.8), t1='end', y=0.8)],
    sfx=[('boom', (0, 1.4), 0.5), ('boom', (1, 1.4), 0.5), ('boom', (2, 1.4), 0.5), ('whoosh', (3, 0.0), 0.5)],
    poster=(3, 2.0),
    meta=dict(pillar='Series', format='Series launch (Day 1)', goal='Follows', platforms=['Reels', 'TikTok', 'Shorts'],
              hook='ROAD TO 270 · DAY 1', caption='Current best drive: 258.5 yds. Goal for 2027: 270. Documenting every session until I get there. Day 1. 🏌🏾‍♂️',
              tags=['#roadto270', '#golfjourney', '#driver', '#golfsimulator', '#golftok', '#longdrive'],
              cta='Follow the series', sound='Hype bed'),
))

# ------------------------------------------------------------------ 19 tempo
src, t = I['D10']
take, top = t - 0.80, t - 0.35
SPECS.append(dict(
    id='19-tempo-check', title='Tempo check: tour 3:1 vs this swing',
    music=dict(name='cine', vol=0.4, start=20), orig_vol=0.6,
    segs=[sw('D10', pre=2.2, post=1.2, z0=1.12, z1=1.18),
          dict(src=src, ss=take - 0.3, dur=1.6, speed=0.4, z0=1.2, z1=1.3, cx=0.0, cy=0.6, audio='deep'),
          sw('D10', pre=1.4, post=1.6, z0=1.12, z1=1.18, hold=2.2)],
    texts=[dict(text='Tempo check ⏱️', style='hook', t0=0.0, t1=(1, 0.0), y=0.18),
           dict(text='tour avg ≈ *3 : 1*', style='lime', t0=0.4, t1=(1, 0.0), y=0.26),
           dict(text='BACK', style='label', t0=(1, 0.3 / 0.4), t1=(1, 0.75 / 0.4), y=0.26),
           dict(text='DOWN', style='label', t0=(1, 0.75 / 0.4), t1=(1, 1.1 / 0.4), y=0.26),
           dict(text='0.45s back · 0.35s down', style='dark', t0=(1, 1.1 / 0.4), t1=(2, 0.0), y=0.26),
           dict(text='this swing ≈ *1.3 : 1*', style='hook', size=80, t0=(2, 0.0), t1='end-2.2', y=0.18),
           dict(text='quick from the top → try a longer, slower backswing', style='pill', size=46, maxw=900, t0=(2, 0.6), t1='end-2.2', y=0.7)],
    sfx=[('tick', (1, 0.3 / 0.4), 0.9), ('tick', (1, 0.75 / 0.4), 0.9), ('ding', (1, 1.1 / 0.4), 0.4)],
    endcard=dict(lines=('Count your frames', 'Save this')),
    poster=(1, 1.5),
    meta=dict(pillar='Education', format='Swing analysis', goal='Saves', platforms=['Shorts', 'Reels', 'TikTok'],
              hook='Tempo check ⏱️', caption='Tour tempo is roughly 3:1 (backswing:downswing). This swing measured 0.45s back, 0.35s down ≈ 1.3:1. Film yours and count the frames. 🎥',
              tags=['#golftempo', '#golftips', '#swinganalysis', '#golfswing', '#golfsimulator'],
              cta='Save + film your tempo', sound='Cinematic + metronome ticks'),
))

# ------------------------------------------------------------------ 20 pick your vibe A/B
SPECS.append(dict(
    id='20-pick-your-vibe', title='Mountain range vs parkland hole — pick your vibe',
    music=dict(name='lofi', vol=0.5, start=45), orig_vol=1.0,
    segs=[dict(sides=[dict(src='v3', ss=66.51 - 2.0, cx=0.42), dict(src='v6', ss=22.87 - 2.0, cx=0.0)], dur=3.6),
          dict(sides=[dict(src='v2', ss=11.33 - 2.0, cx=0.2), dict(src='v5', ss=24.78 - 2.0, cx=0.0)], dur=3.6),
          dict(sides=[dict(src='v1', ss=15.57 - 2.0, cx=0.2), dict(src='v4', ss=29.49 - 2.0, cx=0.0)], dur=4.0)],
    texts=[dict(text='Pick your vibe 👇', style='hook', t0=0.0, t1='end', y=0.16, anim='fade'),
           dict(text='A · ALPINE', style='label', size=44, x=0.25, t0=0.2, t1='end', y=0.25),
           dict(text='B · PARKLAND', style='label', size=44, x=0.75, t0=0.2, t1='end', y=0.25),
           dict(text='comment A or B', style='lime', t0=(2, 0.5), t1='end', y=0.66)],
    poster=(0, 1.0),
    meta=dict(pillar='Engagement', format='This or that', goal='Comments', platforms=['TikTok', 'Reels', 'Shorts'],
              hook='Pick your vibe 👇', caption='Snowy alpine range or tree-lined parkland? 🏔️ vs 🌲 Which course am I playing next? 👇',
              tags=['#thisorthat', '#golfsimulator', '#golfcourse', '#indoorgolf', '#golftok'],
              cta='Comment A or B', sound='Lo-fi bed + live strikes'),
))
