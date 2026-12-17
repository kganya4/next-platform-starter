import sys, os, json, shutil, subprocess
sys.path.insert(0, '/tmp/claude-0/s/223634931423/scratchpad')
from specs import SPECS
S = '/tmp/claude-0/s/223634931423/scratchpad'
OUT = sys.argv[1]
os.makedirs(f'{OUT}/v', exist_ok=True); os.makedirs(f'{OUT}/p', exist_ok=True)
NAMES = dict(v1='d66e1d67 clip', v2='copy_52185D3C', v3='IMG_2526', v4='IMG_3048', v5='IMG_3049', v6='IMG_3050')
order = ['14', '18', '03', '02', '17', '01', '10', '06', '13', '08', '04', '07', '05', '15', '12', '16', '20', '11', '09', '19']
SHORT = {'01': 'POV dark at 5pm', '02': 'ASMR strikes', '03': '258.5 yd reveal', '04': 'Best vs worst', '05': 'Slow-mo breakdown',
         '06': 'Rate this swing', '07': 'Driver vs iron sound', '08': 'Session hyperlapse', '09': 'Sim truths', '10': 'Smash factor',
         '11': 'Slice vs fade', '12': 'Wait for it 247', '13': 'Perfect loop', '14': 'Tennis pro vs golf', '15': 'After-work routine',
         '16': 'Which iron?', '17': 'Every golfer…', '18': 'Road to 270 · Day 1', '19': 'Tempo check', '20': 'Pick your vibe'}
import datetime as dt
d0 = dt.date(2026, 12, 18)
items = []
for sp in SPECS:
    n = sp['id'][:2]
    k = order.index(n)
    day = d0 + dt.timedelta(days=k)
    m = sp['meta']
    wkend = day.weekday() >= 5
    time = '11:00' if wkend else ('07:30' if m['pillar'] == 'Education' else '18:30')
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
    sections=[
        dict(h='Reels are already your best reach: build the account around them', wide=True, p=[
            'Right now @kganya.za is 1,176 followers, 8 posts, mostly photo carousels of milestones and travel (NYC, Newport, Pretoria, Miami). The two engagement Reels pulled <b>4,179 and 5,923 views</b>, four to five times your follower count, while the carousels top out around 300 likes from people who already know you. Reels are how strangers find you; carousels keep your friends close.',
            'The angle nobody else in your feed owns: <b>a South African rackets pro in the US who is learning golf in public</b>, with real numbers, plus the life around it: engaged, between two countries, into tech and good clothes. Tennis is your credibility, not something to sell, so your club contract stays untouched.']),
        dict(h='Profile fixes (10 minutes)', li=[
            '<b>Name field:</b> "Kganya | Golf, tennis &amp; life". The name field is searchable; the handle alone is not.',
            '<b>Bio:</b> "🇿🇦 → 🇺🇸 · Rackets pro by day, golf by night · Road to 270 ⛳ · Tech, style &amp; the good life".',
            '<b>Pin 3 Reels:</b> Road to 270 Day 1, Tennis pro vs golf, the 258.5 reveal. Pinned posts are the first thing a new visitor judges.',
            '<b>Highlights:</b> rename to Road to 270 ⛳ · Tennis 🎾 · ZA 🇿🇦 · Travel ✈️ · Us 💍, each with one plain lime cover so the row reads as one set.',
            'Keep carousels, but as a monthly photo dump, not the main thing.']),
        dict(h='Fix the stories: give every day the same three frames', li=[
            'Today they are single raw clips with one line of text or none, posted now and then, so they don\'t lead anywhere.',
            '<b>Frame 1, the setup:</b> where you are and what you\'re working on ("sim, driver day, chasing 260").',
            '<b>Frame 2, a sticker:</b> poll or quiz ("guess the carry: 230 / 250 / 270"). Sticker replies push your stories up in people\'s feeds.',
            '<b>Frame 3, the payoff:</b> share the day\'s Reel or the number from the screen.',
            'One text style every time (bold white, lime highlight), same as the Reels, so they look like yours at a glance.',
            'Once a week, a question box: "ask a tennis pro anything about golf".']),
        dict(h='Four pillars', li=[
            '<b>Road to 270 (40%)</b>: the golf journey as a numbered series. All 20 Reels here feed it.',
            '<b>Life between two countries (25%)</b>: ZA ↔ US, engaged life, travel, the wedding build-up, told as relatable POVs.',
            '<b>Tech &amp; tools (20%)</b>: what you actually use: launch monitors, AI editing, gear. Start with "I had AI edit 20 videos of my swing".',
            '<b>Style (15%)</b>: fit checks from course to dinner, the wedding-suit hunt from your Pinterest boards.',
            'Tennis turns up inside these as your edge ("tennis pro tries…"), never as lesson ads.']),
        dict(h='Posting rhythm', li=[
            '5 Reels a week plus the 3-frame stories on posting days. These 20 cover 18 Dec to 6 Jan.',
            'Weekdays 18:30 (after work, when your audience scrolls), teaching posts 07:30, weekends 11:00.',
            'Use Instagram\'s Trial Reels for the riskier ones (ASMR, loop): they are shown to non-followers first.',
            'Every Sunday, log views and follows per Reel in this hub, then make more of the top two formats.',
            'Before filming at the club, check its social-media policy and keep members out of frame unless they agree.']),
        dict(h='Next 10 ideas after these 20', ol=[
            'I had AI edit 20 videos of my golf swing: here\'s what it made (tech).',
            'Tennis pro vs golf swing: what transfers and what doesn\'t.',
            'Road to 270: weekly check-in with the progress bar (Day 7, Day 14…).',
            'Fit check: course to dinner in one transition.',
            'Wedding suit hunt: double-breasted or not? (straight from your Pinterest).',
            'Things that still confuse me as a South African in the US (relatable POV).',
            'What\'s in my golf bag + my desk setup (gear and tech).',
            'Real course vs simulator: same club, different number.',
            'Couple challenge on the sim, if your partner\'s up for it.',
            'Day in the life: lessons by day, sim by night, wedding admin in between.']),
    ],
    creators=dict(h='What the creators you follow do, and what to take', p='They have the same few things in common: a face on camera, a number or a strong line in the first second, a series people come back for, and Reels over carousels.', rows=[
        ['Atlas Berry · 418K · tech &amp; culture', 'Seated talking-head explainers on a clean, consistent set; bold title text on every cover.', 'One fixed spot and framing for your tech posts; big title on each cover so the grid reads like a show.'],
        ['Milan Krnjetin · 170K · tennis', '"Day 2502 of working out": a numbered daily series; pro-player challenges.', 'The day counter. "Road to 270, Day N" gives people a reason to follow, not just watch.'],
        ['Major K. Oni · 7.3K · relatable', 'Text-on-screen POV jokes, couple and family moments, calm aesthetic b-roll.', 'Relatable POV hooks for the two-countries and engaged-life pillar.'],
        ['nuveceo · motivation', '"Send me your logo": audience participation drives hundreds of comments.', 'Comment-driven series: rate my swing, drop your longest drive, pick my next course.'],
        ['Templeton Walker · real estate + golf', 'Design-forward brand, cinematic edits, posts golf without apology next to business.', 'Golf is lifestyle content, not a hobby to hide. Shoot it like it matters.'],
        ['Cesar Guerra · 20K · lifestyle', 'Couple, family and event posts; dressed well in every frame.', 'Style and couple moments as their own pillar.'],
        ['Sean Anthony, Robert Nichols, Kenneth Yim, Preston Boyd', 'Educators: one-line hook text, a number up front ($2M, 14 units), filmed anywhere.', 'Lead with your number: 258.5, 1.42 smash, 79.8 slice.'],
        ['Daniel Duku · 108K · menswear', 'Tailoring, editorial fits, wellness and business.', 'Fit checks and the wedding-suit series.'],
    ]),
    sources=[['TikTok newsroom: GolfTok', 'https://newsroom.tiktok.com/golftok-inspiring-a-new-generation-of-swingers?lang=en-AU'],
             ['Traackr: golfcore on TikTok', 'https://www.traackr.com/blog/golfcore-tiktok-what-brands-should-know'],
             ['AutoClip: golf clip channels 2026', 'https://autoclip.dev/blog/golf-clip-channel-guide'],
             ['HubSpot: short-form video trends', 'https://blog.hubspot.com/marketing/short-form-video-trends'],
             ['Aussiegolfer: going viral with sim golf', 'https://aussiegolfer.com.au/how-to-go-viral-on-tiktok-by-playing-mini-golf']])

seed = dict(items=items, strategy=strategy)
html = open(f'{S}/hub_template.html').read()
html = html.replace('__SEED__', json.dumps(seed, ensure_ascii=False).replace('<', '\\u003c'))
html = html.replace('__STATE__', json.dumps(dict(rev=0, items={})))
open(f'{OUT}/index.html', 'w').write(html)
tot = sum(os.path.getsize(f'{OUT}/v/{i["id"]}.mp4') for i in items)
print('items', len(items), 'video MB', round(tot / 1e6, 1), 'runtime', sum(i['dur'] for i in items))
