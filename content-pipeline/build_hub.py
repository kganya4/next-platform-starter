import sys, os, json, shutil, subprocess
sys.path.insert(0, '/tmp/claude-0/s/223634931423/scratchpad')
from specs import SPECS
S = '/tmp/claude-0/s/223634931423/scratchpad'
OUT = sys.argv[1]
os.makedirs(f'{OUT}/v', exist_ok=True); os.makedirs(f'{OUT}/p', exist_ok=True)
NAMES = dict(v1='d66e1d67 clip', v2='copy_52185D3C', v3='IMG_2526', v4='IMG_3048', v5='IMG_3049', v6='IMG_3050')
order = ['03', '14', '02', '17', '01', '10', '06', '13', '08', '04', '07', '05', '18', '12', '16', '20', '11', '09', '19', '15']
SHORT = {'01': 'POV dark at 5pm', '02': 'ASMR strikes', '03': '258.5 yd reveal', '04': 'Best vs worst', '05': 'Slow-mo breakdown',
         '06': 'Rate this swing', '07': 'Driver vs iron sound', '08': 'Session hyperlapse', '09': 'Sim truths', '10': 'Smash factor',
         '11': 'Slice vs fade', '12': 'Wait for it 247', '13': 'Perfect loop', '14': 'Gift cards', '15': 'Tour the bay',
         '16': 'Which iron?', '17': 'Every golfer…', '18': 'Winter league', '19': 'Tempo check', '20': 'Pick your vibe'}
import datetime as dt
d0 = dt.date(2026, 12, 17)
items = []
for sp in SPECS:
    n = sp['id'][:2]
    k = order.index(n)
    day = d0 + dt.timedelta(days=k)
    m = sp['meta']
    wkend = day.weekday() >= 5
    time = '10:00' if wkend else ('07:30' if m['pillar'] == 'Education' else '18:30')
    if day in (dt.date(2026, 12, 24), dt.date(2026, 12, 25), dt.date(2027, 1, 1)):
        time = '11:00'
    stage = 'Scheduled' if k < 3 else ('Approved' if k < 6 else 'Ready for review')
    srcs = []
    for sg in sp['segs']:
        for x in ([s['src'] for s in sg['sides']] if 'sides' in sg else [sg['src']]):
            if NAMES[x] not in srcs: srcs.append(NAMES[x])
    vid = f"{S}/out/{sp['id']}.mp4"
    shutil.copy(vid, f"{OUT}/v/{sp['id']}.mp4")
    shutil.copy(f"{S}/out/{sp['id']}.jpg", f"{OUT}/p/{sp['id']}.jpg")
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid], capture_output=True, text=True).stdout)
    size = os.path.getsize(vid) / 1e6
    items.append(dict(id=sp['id'], n=int(n), title=sp['title'], short=SHORT[n], pillar=m['pillar'], format=m['format'], goal=m['goal'],
                      platforms=m['platforms'], hook=m['hook'], caption=m['caption'], tags=m['tags'], cta=m['cta'], sound=m['sound'],
                      sources=', '.join(srcs), dur=round(dur, 1), size=f'{size:.1f} MB', date=day.isoformat(), time=time, stage=stage,
                      video=f"v/{sp['id']}.mp4", poster=f"p/{sp['id']}.jpg"))
items.sort(key=lambda i: i['n'])
strategy = dict(
    why=['The six clips are two sessions on a launch-monitor simulator: an alpine range hit with irons and a parkland hole hit with driver. Ten of the driver swings end on a shot-data screen, so the edits use the real numbers (best 258.5 yds at 152.4 mph ball speed, worst a 79.8-yard slice).',
         'Golf short-form that travels leans on surprising outcomes, quick tips and comparisons, with a hook in the first second, captions that work on mute and one clear call to action. TikTok reports over 8.7M #golf posts, so a clear niche angle matters: data, sound and winter.',
         'It is mid-December, so the calendar front-loads gift cards and the shortest-day angle (21 Dec), then turns to the January winter league.'],
    rules=['9:16, 1080×1920, 30 fps, 9–24 s; hook text on screen by 0.1 s.',
           'Text kept inside the safe zone (top 15% and bottom 20% are left for the app UI).',
           'Cuts land on the strike: impact found from the audio transient, then flash, shake or slow-mo on the hit.',
           'Every sound is original: live strike audio plus four music beds and effects synthesised for this pack, so nothing gets muted for licensing.',
           'Real launch-monitor numbers only; nothing invented.',
           'Lime progress bar and Bay 9 mark on every piece; branded end card on promos and data reveals.'],
    plan=['One post a day for 20 days, 17 Dec to 5 Jan, cross-posted to TikTok, Reels and Shorts.',
          'Weekdays 18:30 (after-work bookings), education at 07:30, weekends and holidays late morning.',
          'Log views, saves and bookings after 48 hours; re-cut the top two formats in week 3.',
          'Pin #03 (258.5 yds) on TikTok and #14 (gift cards) on Instagram until 24 Dec.',
          'Bay 9 is a placeholder brand: swap the name, handle and end card for the real venue before posting.'],
    sources=[['TikTok newsroom: GolfTok', 'https://newsroom.tiktok.com/golftok-inspiring-a-new-generation-of-swingers?lang=en-AU'],
             ['Traackr: golfcore on TikTok', 'https://www.traackr.com/blog/golfcore-tiktok-what-brands-should-know'],
             ['AutoClip: golf clip channels 2026', 'https://autoclip.dev/blog/golf-clip-channel-guide'],
             ['Teebly: marketing an indoor golf business', 'https://teebly.io/resources/indoor-golf-business-marketing'],
             ['HubSpot: short-form video trends', 'https://blog.hubspot.com/marketing/short-form-video-trends'],
             ['Aussiegolfer: going viral with sim mini-golf', 'https://aussiegolfer.com.au/how-to-go-viral-on-tiktok-by-playing-mini-golf']])
seed = dict(items=items, strategy=strategy)
html = open(f'{S}/hub_template.html').read()
html = html.replace('__SEED__', json.dumps(seed, ensure_ascii=False).replace('<', '\\u003c'))
html = html.replace('__STATE__', json.dumps(dict(rev=0, items={})))
open(f'{OUT}/index.html', 'w').write(html)
tot = sum(os.path.getsize(f'{OUT}/v/{i["id"]}.mp4') for i in items)
print('items', len(items), 'video MB', round(tot / 1e6, 1), 'runtime', sum(i['dur'] for i in items))
