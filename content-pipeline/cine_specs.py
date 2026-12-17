from cine import B, BAR
S = lambda **k: k
# impact times (s) in each source
SPECS = [
 dict(id='c1-late-session', title='late session', music='cine_night', music_db=-2, nat_db=-7,
  shots=[
   S(src='v3', at=88.46, pre=2*BAR, dur=2*BAR, zoom=0.05, nat=True),             # address -> impact lands on the drop
   S(src='v3', at=88.46, pre=0.05, dur=BAR, speed=0.4, zoom=0.03, z0=1.06),       # same strike, 2.5x slower
   S(src='v6', at=84.16, pre=3*B, dur=BAR, zoom=0.04, cx=0.0, nat=True),          # driver
   S(src='v1', at=15.57, pre=0.4, dur=BAR, speed=0.5, zoom=0.03),                 # iron, slow
   S(src='v4', at=57.80, pre=6*B, dur=2*BAR, zoom=0.05, cx=0.0, nat=True),
   S(src='v6', at=135.53, pre=3*B, dur=2*BAR, zoom=0.06, cx=0.0, nat=True),       # the 258.5 drive
   S(src='v6', at=145.0, pre=0, dur=BAR+2*B, zoom=0.08, z0=1.15, cy=0.3),         # launch monitor
   S(black=True, dur=BAR+2*B),
  ],
  texts=[dict(on=0, a=0.5, b=-0.3, kind='serif', s='late session', y=0.74, sub='range · driver · irons'),
         dict(on=6, a=0.4, kind='label', s='258.5 yds', y=0.83),
         dict(on=7, a=0.15, kind='wordmark', y=0.5)],
  bars=[(0, 0), (3, 3)]),

 dict(id='c2-258', title='258.5', music='cine_night', music_db=-3, nat_db=-5,
  shots=[
   S(src='v6', at=135.53, pre=2*BAR, dur=2*BAR, zoom=0.05, cx=0.0, nat=True),
   S(src='v6', at=135.53, pre=0.15, dur=BAR, speed=0.5, z0=1.08, zoom=0.03, cx=0.0),
   S(src='v6', at=135.53, pre=-0.55, dur=2*BAR, zoom=0.04, cx=0.0, nat=True, nat_db=-6),
   S(src='v6', at=145.0, pre=0, dur=BAR, zoom=0.08, z0=1.15, cy=0.3),
   S(black=True, dur=BAR+2*B),
   S(black=True, dur=BAR),
  ],
  texts=[dict(on=4, a=0.05, b=0.0, kind='serif_big', s='258.5', y=0.47, sub='yards · driver'),
         dict(on=5, a=0.25, kind='wordmark', y=0.5, s='road to 270')],
  bars=[(1, 1)]),

 dict(id='c3-sound-on', title='sound on', music='cine_air', music_db=-20, nat_db=0,
  shots=[
   S(src='v3', at=66.51, pre=1.6, dur=2.6, zoom=0.03, nat=True),
   S(src='v3', at=88.46, pre=1.6, dur=2.6, zoom=0.03, nat=True),
   S(src='v3', at=113.31, pre=1.6, dur=2.6, zoom=0.03, nat=True),
   S(src='v3', at=113.31, pre=0.12, dur=2.8, speed=0.4, z0=1.12, zoom=0.04, cy=0.62, nat=True, nat_db=-2),
   S(black=True, dur=1.8),
  ],
  texts=[dict(on=0, a=0.3, b=-0.3, kind='label', s='sound on', y=0.12),
         dict(on=4, a=0.1, kind='wordmark', y=0.5)],
  bars=[(3, 3)]),

 dict(id='c4-reps', title='reps', music='cine_night', music_db=-2, nat_db=-6, bw=True,
  shots=[S(src='v4', at=126.38, pre=2*BAR+0.05, dur=2*BAR, zoom=0.06, cx=0.0)] +
        [S(src=s, at=a, pre=0.55, dur=2*B, zoom=0.02, nat=True, cx=c) for s, a, c in [
            ('v1', 10.33, .5), ('v4', 29.49, 0), ('v2', 5.71, .5), ('v6', 22.87, 0), ('v3', 42.94, .5), ('v5', 24.78, 0),
            ('v1', 23.56, .5), ('v6', 63.29, 0), ('v2', 17.53, .5), ('v4', 116.65, 0), ('v3', 66.51, .5), ('v6', 135.53, 0)]] +
        [S(black=True, dur=BAR), S(black=True, dur=BAR)],
  texts=[dict(on=0, a=0.4, kind='serif', s='reps', y=0.5),
         dict(on=13, a=0.15, kind='serif', s='the work nobody sees', y=0.5),
         dict(on=14, a=0.15, kind='wordmark', y=0.5)],
  bars=[(0, 0)]),

 dict(id='c5-one-swing', title='one swing', music='cine_air', music_db=-6, nat_db=-6,
  shots=[S(src='v3', at=42.94, pre=1.9, dur=6.0, speed=0.4, zoom=0.05),
         S(src='v3', at=42.94, pre=-0.5, dur=1.6, zoom=0.02, z0=1.05, nat=True),
         S(black=True, dur=2.0)],
  texts=[dict(on=0, a=0.4, len=2.4, kind='label', s='tempo', y=0.86),
         dict(on=2, a=0.1, kind='wordmark', y=0.5)],
  bars=[(0, 0)]),
]
