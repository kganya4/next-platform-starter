# Words for the Kganya studio page. Edit here, then rebuild with build_studio.py.
PILLARS = [
    dict(name='Day in the life', color='#ffb547', share=35),
    dict(name='Athlete', color='#4fc3f7', share=25),
    dict(name='Style', color='#ff7ab6', share=15),
    dict(name='Building', color='#a78bfa', share=15),
    dict(name='Golf', color='#5ee38a', share=10),
]

# Film ideas per day (fallback; the nightly run writes ideas/{date} in the database and those win).
IDEAS = {
    '2026-12-17': [
        dict(t='Moving day, detail only', p='Building', s='Hands on boxes and tape, the IKEA build in a timelapse, an empty room with window light. No street, no house number.'),
        dict(t='One rep, 240 fps', p='Athlete', s='Phone on the floor at the gym, one heavy rep in slow-mo, then headphones going on.'),
        dict(t='Last month at the sim', p='Golf', s='One strike from the floor behind the ball, 240 fps. That\'s all it needs.'),
        dict(t='6:00, getting ready', p='Style', s='Fit laid out from above, watch, fragrance, mirror check, walk out of the door.'),
        dict(t='Luigino\'s, Montclair', p='Day in the life', s='The table wide, the pour, a plate from above, street lights from the passenger seat. Staff faces out.'),
    ],
    '2026-12-18': [
        dict(t='Rest day, slow morning', p='Day in the life', s='Window light, coffee, a slow walk. A calm Reel, no gym.'),
        dict(t='Reading the market', p='Building', s='Laptop and notes detail while you go over the IPO watch. Screens soft, no numbers readable.'),
        dict(t='Steak night', p='Day in the life', s='The sear in 120 fps slow-mo, the knife, the plate from above. Hands only.'),
    ],
    '2026-12-19': [
        dict(t='Arms + core', p='Athlete', s='Floor-level wide, one 240 fps rep, tape or grip detail.'),
        dict(t='Bowling night', p='Day in the life', s='Your ball rolling in slow-mo from behind, the pins, the walk back. Faces only if they\'re happy to be in it.'),
    ],
    '2026-12-20': [
        dict(t='Seven colours Sunday', p='Day in the life', s='The South African plate, built colour by colour from above. A signature series: film it every Sunday.'),
        dict(t='Sunday reset', p='Day in the life', s='Meal prep from above, the fridge stacked, the week planned.'),
    ],
}

LEDE = 'Film the day. Drop it here before bed. Cuts are waiting in the morning.'

GUIDE = [
    dict(h='Once', li=[
        '<b>4K · 24 fps.</b> Settings → Camera → Record Video.',
        '<b>HDR Video off.</b> Same screen.',
        '<b>Slow-mo 240 fps</b> for anything fast.',
        '<b>Hold to lock exposure</b> (AE/AF LOCK).']),
    dict(h='Every moment', ol=[
        '<b>Wide</b>: phone propped up, you in it.',
        '<b>Detail</b>: hands, keys, watch, shoes, food.',
        '<b>Walk-out</b>: you leaving the frame.'],
        p=['5–10 seconds each. Hold still a beat at the start and end. Wipe the lens.']),
    dict(h='Never', li=[
        'Addresses, house numbers, labels, the house from the street.',
        'Club members, lesson clients or staff faces.',
        'Filming while driving.']),
    dict(h='Golf on the course', li=[
        'Landscape, phone on a small tripod behind the tee.',
        'Tee shot, approach, putt, reaction. Every hole.']),
]

NAME_FIELD = 'Kganya Ranamane'
BIOS = [
    'Pretoria → New Jersey.\nAthlete by trade. Investor by design.',
    'sport · property · product.\n🇿🇦 in 🇺🇸',
    'Born in Pretoria. Built in Jersey.\nTraining, property, and the apps behind them.',
]
HIGHLIGHTS = ['days', 'train', 'fits', 'build', 'golf', 'mzansi']
SERIES = [
    ('seven colours', 'Sunday. The South African plate, built from above. Every week.'),
    ('the walk-through', 'A property, room by room, one line on why. Never the address.'),
    ('build log', 'The app you\'re building: the screen, your hands, one feature, 15 seconds.'),
    ('before dinner', 'Getting ready, the fit, fragrance, out of the door. Cut to the beat.'),
    ('nine holes', 'A YouTube round once a month. Two Reels from the best holes.'),
]
PLAN_RULES = [
    'Never explain. Show.',
    'One word of text, or none. Lowercase.',
    'Dark, slow, graded. No shakes, no zoom punches, no stickers.',
    'The same few shots every day: the keys, the watch, the walk out. Repetition is the brand.',
    '4–5 Reels a week. Stories most days. Weekdays 18:30, weekends 11:00.',
    'Lessons, members and the club name stay off. Your own training is fair game.',
]
