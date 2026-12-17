# Words for the Kganya studio page: pillars, Today tab, Shoot guide, Plan. Edit here, then rebuild.
DRIVE = 'https://drive.google.com/drive/folders/15QaMKnuA6ilfLHMvUsklTy5YjXnlkuJP'

PILLARS = [
    dict(name='Day in the life', color='#d8c39a', share=35),
    dict(name='Athlete', color='#8fb8d8', share=25),
    dict(name='Style', color='#c7a6d9', share=15),
    dict(name='Building', color='#9fd3a8', share=15),
    dict(name='Golf', color='#9a958c', share=10),
]

LEDE = ('Shoot your day, drop it in the folder at night, and the cuts are here in the morning: graded, cut to the beat, '
        'captioned. You approve, add the song, post.')

TODAY = dict(
    drive=DRIVE,
    steps=[
        ('Shoot', 'Film the day with the shoot guide: 5–10 second clips, a wide, a detail and a walk-out for every moment.'),
        ('Drop', 'At night, open Google Drive on your phone and upload everything into <b>Kganya Content Inbox</b>, in a folder named with the date (2026-12-17).'),
        ('Sleep', 'Overnight the day gets cut: the best moments picked, graded, cut to the beat, with a caption. It lands here as Ready for review.'),
        ('Approve', 'In the morning: watch it, tap Approve or Needs changes with a note. Then download, add the song in Instagram, post.'),
    ],
    schedule='Tonight, 17 Dec, is the pilot: the folder gets checked at 1:30 AM and your day off gets cut into a Reel, story frames and a photo set. '
             'Once the look is right, it runs every night on its own. Anything you put in Notes on a card is used in the next edit.',
    runs=[dict(when='17 Dec', what='Sim footage re-cut in the new style: 5 cuts (late session, reps, 258.5, sound on, tempo).')],
    sections=[
        dict(h='Auto-posting', p=[
            'Approve → posted automatically can be done by connecting Instagram and TikTok to a posting tool (Picsart is already set up on your Claude account; Meta\'s own tools work too).',
            '<b>The catch:</b> posts sent by an app can\'t use Instagram\'s music library, so a Gunna or Don Toliver song can only be added by you, in the app. '
            'The practical split: songs you want on it, you post (30 seconds); everything else can post itself with the beat it was cut to.',
            'Say the word and it gets switched on.']),
        dict(h='Where Muse fits', p=[
            'Muse can read your Instagram and Facebook numbers, so use it as the analyst: once a week ask it which posts brought followers and paste the answer into a card\'s notes. '
            'The editing and this studio stay here.']),
    ])

GUIDE = [
    dict(h='Phone settings, once', wide=True, li=[
        '<b>Video:</b> Settings → Camera → Record Video → <b>4K at 24 fps</b>. 24 fps is the film look; everything gets cut at 24.',
        '<b>HDR Video: off</b> (same Record Video screen). HDR clips look washed out once posted; they can be fixed, but standard video grades cleaner.',
        '<b>Slow-mo:</b> 240 fps for strikes, jumps and anything fast; 120 fps for walking and hair or clothes moving.',
        '<b>Lock exposure:</b> tap and hold on the subject until AE/AF LOCK shows, so brightness doesn\'t pulse.',
        '<b>Lens:</b> wipe it before every scene. 1x or 0.5x only, never pinch-zoom. Hold still for a beat at the start and end of every clip.',
        '<b>Drive upload:</b> upload from the Google Drive app (+ → Upload → Photos and videos) so the original quality goes up, not a compressed copy.']),
    dict(h='The three-shot rule', p=['Every moment of the day gets three clips. That\'s what makes an edit feel produced instead of filmed:'], ol=[
        '<b>Wide:</b> phone propped up, the whole scene, you in it.',
        '<b>Detail:</b> hands, keys, watch, shoes, food, a bag being zipped. Close and still.',
        '<b>Walk-out:</b> you walking out of frame (or into it). This is the cut point between moments.']),
    dict(h='What reads as "that guy"', li=[
        'Low angles (phone near the floor) make anything look bigger.',
        'Side light from a window beats overhead light every time.',
        'Repeat a few signature shots every day (keys, watch, the walk out of the door). Repetition becomes the brand.',
        'Less talking to camera, more doing. Confidence is not explaining.',
        'Dark clothes, clean backgrounds, one colour accent.']),
    dict(h='Moments to always catch', wide=True, table=[
        ['Moment', 'Wide', 'Detail', 'Bonus'],
        ['Morning', 'Light through the window, you up', 'Alarm, coffee, watch going on', 'Timelapse of making the bed'],
        ['Training', 'Gym or court from the floor', 'Shoes, tape, grip, headphones', 'One rep or one shot in 240 fps slow-mo'],
        ['Work', 'Walking onto court or into the office', 'Racket bag, laptop, notes', 'Your own hitting only; no lessons or members'],
        ['Building', 'Walking through a property', 'Keys, plans, a screen of the app you\'re building', 'No addresses, house numbers or deal figures you want private'],
        ['Getting ready', 'Mirror fit check', 'Fit laid out from above, fragrance, watch', 'Shoes being laced, walk out of the door'],
        ['Food', 'The table', 'Plate from directly above, the pour', 'Cutlery down, hands only'],
        ['Night', 'Street lights through the windscreen', 'Dashboard glow, hand on the wheel', 'Passenger films; never film while you drive'],
    ]),
    dict(h='Golf: long form', li=[
        '<b>On the course:</b> shoot landscape (sideways) for YouTube. Phone on a small tripod behind the tee box.',
        '<b>Every hole:</b> tee shot from behind, the approach, the putt and your reaction, a few seconds of walking.',
        '9 holes becomes an 8–12 minute YouTube video plus 2–3 Reels from the best holes.',
        '<b>On the sim (one month left):</b> keep it rolling like now, add a 240 fps clip from the floor behind the ball each session.']),
    dict(h='Keep it clean', li=[
        'No addresses: shipping labels, house numbers, street signs, the new house from the street.',
        'Club members and lesson clients stay out of frame unless they say yes. Check the club\'s social-media policy.',
        'Ask before filming restaurant staff; keep strangers\' faces out.',
        'People close to you only on camera when they\'re happy to be.']),
]

PLAN = [
    dict(h='The brand in one line', wide=True, p=[
        '<b>A South African athlete in the US, building a life: training, investing, building apps, dressing well, playing golf when he wants.</b> '
        'The feeling to leave people with: "I want to live like that." Calm, confident, produced. Never "happy to be here".',
        'Reference energy: Marcus Rashford and Kobbie Mainoo off the pitch, Gunna and Don Toliver in the sound. Dark, slow, expensive-looking.']),
    dict(h='Five pillars', li=[
        '<b>Day in the life (35%):</b> the "six things today" days, cut tight to a beat. The main event.',
        '<b>Athlete (25%):</b> your own training: gym, hitting on court (not teaching), conditioning.',
        '<b>Style (15%):</b> getting ready, fits, details. Your Pinterest, filmed.',
        '<b>Building (15%):</b> real estate investing (walk-throughs, the move, lessons) and the apps you build for your business and for others.',
        '<b>Golf (10%):</b> quick swings and strikes as Reels; full 9-hole rounds as YouTube long form.']),
    dict(h='The edit style', li=[
        'Film grade: deep blacks, soft highlights, muted greens, a little grain. 24 fps.',
        'Real slow motion on the moment that matters; letterbox only for a few beats, not everything.',
        'Text: small, lowercase, one or two words. Often none.',
        'No shakes, zoom punches, pop sounds, emoji stickers or big captions.',
        'Cut to the beat at 120–150 bpm; the real song is added in the app when you post.']),
    dict(h='Rhythm', li=[
        '4–5 Reels a week, mostly day-in-the-life and athlete.',
        'Stories most days: 3 frames (where you are, a poll or question, the payoff).',
        'One golf long-form on YouTube when you play a round (monthly is fine).',
        'Post weekdays 18:30, weekends 11:00. Log views and follows on each card after 48 hours.']),
    dict(h='Profile', li=[
        '<b>Name field:</b> "Kganya | athlete · life"',
        '<b>Bio:</b> "🇿🇦 → 🇺🇸 · athlete · investor · building apps · golf on weekends"',
        '<b>Highlights:</b> Days · Training · Building · Golf · ZA. One plain black cover each.',
        '<b>Pinned:</b> your best day-in-the-life Reel, one athlete Reel, one golf.']),
    dict(h='Tennis and the club', p=[
        'Your own hitting and fitness are athlete content. Lessons, members, the club name and anything that looks like selling coaching stay off, so the contract stays clean and the brand doesn\'t become "tennis coach".']),
]
