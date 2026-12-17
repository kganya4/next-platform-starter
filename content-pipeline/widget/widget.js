// Kganya content: cuts waiting for review, what posts next. A scheduled task writes data.json each morning.
const STUDIO = "https://claude.ai/artifact/EeoTkZ61Tyi4tWhGnssQKh";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, pill, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const GOLD = P("#7A5C22", "#D8C39A");
const { t, second, pill, round, hero, ink, ground, gray, root } = system({ ground: P("#FFFFFF", "#141415"), ink: P("#121212", "#F2EFE9"), gray: P("#121212B3", "#F2EFE9B3"), well: P("#F3F0EA", "#1F1F21"), accent: GOLD });
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const text = v => (typeof v === "string" ? v.trim() : "");
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };

const clock = (hhmm, ctx) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || ""); if (!m) return ""; return formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, +m[1], +m[2]))); };
const dayWord = (p, ctx) => { const d = dayOf(p.day, ctx.timeZone), n = d - dayOf(ctx.now, ctx.timeZone); if (isNaN(d)) return ""; return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n > 1 && n < 7 ? sayDay(d, ctx.locale, { weekday: "long" }) : sayDay(d, ctx.locale, { month: "short", day: "numeric" }); };
const when = (p, ctx) => [dayWord(p, ctx), clock(p.time, ctx)].filter(Boolean).join(" · ");
// what still counts: posts from today on
const live = ctx => ctx.state.posts.filter(p => !(dayOf(p.day, ctx.timeZone) < dayOf(ctx.now, ctx.timeZone)));
const heroValue = s => (s.at ? (s.review > 0 ? count(s.review, "cut") : "All set") : "–");
const nextLine = (ctx, short) => { const p = live(ctx)[0]; if (!ctx.state.at) return "Arrives 7 AM"; if (!p) return "Nothing scheduled"; return short ? when(p, ctx) : "Next: " + when(p, ctx); };
const openBtn = (label, h, o = {}) => Link(STUDIO, pill(label, ground, { icon: "arrow-square-out", height: h, padding: { horizontal: 14 }, background: ink, ...o }));
const old = ctx => ctx.state.at > 0 && ctx.now - ctx.state.at > 2 * DAY;
const meta = (ctx, z) => old(ctx) ? HStack({ spacing: 4, ...LEFT }, second("From", z), Text({ date: ctx.state.at, style: "relative", font: z, color: gray, lineLimit: 1, ...LEFT })) : second(nextLine(ctx), z, { minScale: 0.85, ...LEFT });
// one line (large and up): title, then the day and time, then the state
const row1 = (p, ctx, h) => Link(STUDIO, HStack({ spacing: 10, height: h, ...LEFT },
  t(p.title, 15, "semibold", LEFT), second(when(p, ctx), 15, { fixedSize: true }),
  Icon(p.ready ? "check-circle" : "circle", { font: 17, color: p.ready ? GOLD : gray, style: p.ready ? "fill" : undefined, label: p.ready ? "Approved" : "Needs review" })));
// two lines (medium): title over day and time
const row2 = (p, ctx, h) => Link(STUDIO, VStack({ align: "leading", spacing: 4, height: h, ...LEFT }, t(p.title, 13, "semibold", LEFT), second(when(p, ctx), 13, LEFT)));
const headOf = (ctx, normal) => old(ctx) ? "From " + sayDay(dayOf(ctx.state.at, ctx.timeZone), ctx.locale, { month: "short", day: "numeric" }) : normal;
const list = (ctx, row, h, head, keep) => {
  const ps = live(ctx);
  return ZStack({ align: "topTrailing", ...FULL },
    ps.length ? List({ id: "posts", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t(keep ? head : headOf(ctx, head), 15, "semibold", { minScale: 0.9, ...LEFT })), ps.map(p => row(p, ctx, h)))
      : VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" }, t(head, 15, "semibold", { height: 32 }), Spacer({ minLength: 0 }), Icon("calendar-blank", { font: 28, style: "duotone", color: gray, fill: GOLD }), second(ctx.state.at ? "Nothing scheduled" : "Arrives at 7 AM", 15)),
    round("arrow-clockwise", "Refresh", "refresh", {}, { height: 32, frameAlign: "trailing" }));
};
const week = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), w = Array.isArray(ctx.state.week) ? ctx.state.week : [];
  return VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("This week", 15),
    HStack({ spacing: 0, maxWidth: "infinity" }, Array.from({ length: 7 }, (_, i) => VStack({ spacing: 6, maxWidth: "infinity" },
      second(sayDay(today + i, ctx.locale, { weekday: "narrow" }), 13, { color: i === 0 ? ink : gray, weight: i === 0 ? "semibold" : "regular" }),
      Circle({ fill: (w[i] || 0) > 0 ? GOLD : { color: ink, opacity: 0.15 }, width: 16, height: 16, label: (w[i] || 0) > 0 ? "Post" : "No post" })))));
};

widget = {
  layout: 2,
  initialState: { at: 0, review: 0, fresh: 0, posts: [], week: [] },
  refreshMinutes: 120,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN, s = ctx.state;
    s.at = isNaN(at) ? 0 : at;
    s.review = d && Number.isFinite(d.review) ? Math.max(0, Math.round(d.review)) : 0;
    s.fresh = d && Number.isFinite(d.fresh) ? Math.max(0, Math.round(d.fresh)) : 0;
    s.posts = (d && Array.isArray(d.posts) ? d.posts : []).filter(p => p && text(p.title) && typeof p.day === "string").slice(0, 6).map(p => ({ title: text(p.title), day: p.day, time: text(p.time), ready: !!p.ready }));
    s.week = (d && Array.isArray(d.week) ? d.week : []).slice(0, 7).map(n => (Number.isFinite(n) ? n : 0));
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, s = ctx.state, base = { ...root, align: "leading", spacing: 0 };
    const full = { maxWidth: "infinity", margin: { leading: -4, trailing: -4 } };
    if (f === "small") {
      const ps = live(ctx);
      if (!ps.length) return VStack({ ...base, padding: { horizontal: 4, top: 4, bottom: 0 } }, hero("To review", heroValue(s), 28), Spacer({ minLength: 4 }), second(nextLine(ctx, true), 13, { lineLimit: 2, ...LEFT }), Spacer({ minLength: 8 }), openBtn("Studio", 36, full));
      const page = p => VStack({ align: "leading", spacing: 0, height: ctx.height - 68, ...LEFT, frameAlign: "topLeading" }, t(p.title, 15, "semibold", LEFT), second(dayWord(p, ctx), 15, { ...LEFT, padding: { top: 6 } }), second(clock(p.time, ctx), 15, { ...LEFT, padding: { top: 4 } }), Spacer({ minLength: 0 }), Link(STUDIO, HStack({ spacing: 6, height: 32 }, t("Studio", 15, "semibold", { color: GOLD }), Icon("arrow-square-out", { font: 17, color: GOLD }))));
      return VStack({ ...base, padding: { horizontal: 4, bottom: 0 } }, List({ id: "posts", spacing: 0 }, Header({ height: 32 }, t(old(ctx) ? sayDay(dayOf(s.at, ctx.timeZone), ctx.locale, { month: "short", day: "numeric" }) : s.at && s.review ? count(s.review, "draft") : "Up next", 15, "semibold", { minScale: 0.9, ...LEFT })), ps.map(page)));
    }
    if (f === "medium") return HStack({ ...base, align: "top", spacing: 16, padding: { horizontal: 4, bottom: 0 } },
      VStack({ align: "leading", spacing: 0, width: 100, maxHeight: "infinity", padding: { top: 4 } }, hero("To review", heroValue(s), 28, { minScale: 0.7 }), old(ctx) ? Text({ date: s.at, style: "relative", font: 13, color: gray, lineLimit: 1, minScale: 0.8, padding: { top: 4 } }) : null, Spacer({ minLength: 6 }),
        Link(STUDIO, pill("Open", ground, { height: 36, padding: { horizontal: 14 }, background: ink, margin: { leading: -4 } }))),
      list(ctx, row2, 45, "Next", true));
    const wide = f === "extraWide", xl = f === "extraLarge";
    const top = HStack({ align: "bottom", spacing: 12, maxWidth: "infinity" }, hero("To review", heroValue(s), 34), Spacer(), openBtn("Studio", 40, { margin: { trailing: -4 } }));
    if (wide) return HStack({ ...base, align: "top", spacing: 32, padding: { horizontal: 4 } },
      VStack({ align: "leading", spacing: 24, ...FULL }, top, week(ctx), Spacer({ minLength: 0 })), VStack({ ...FULL }, list(ctx, row1, (ctx.height - 40 - 32) / 7, "Up next")));
    const avail = ctx.height - 40 - 61 - 16 - (xl ? 76 : 0) - 32, n = Math.max(1, Math.min(7, Math.floor(avail / 34)));
    return VStack({ ...base, spacing: 16, padding: { horizontal: 4 } }, top, xl ? week(ctx) : null, list(ctx, row1, avail / n, "Up next"));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("film-strip", { font: 15, label: "Cuts to review" }), Text(ctx.state.at ? String(ctx.state.review) : "–", { font: 20, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Content", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(ctx.state.at ? (ctx.state.review ? count(ctx.state.review, "cut") + " to review" : "All approved") : "First update 7 AM", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(ctx.state.at && live(ctx)[0] ? when(live(ctx)[0], ctx) : "Nothing scheduled", { font: 15, lineLimit: 1, color: "secondary", minScale: 0.6 })),
    inline: ctx => Text(ctx.state.at ? (ctx.state.review ? count(ctx.state.review, "cut") + " to review" : "All cuts approved") : "Content studio", { lineLimit: 1 }),
  },
};
