import { ComparisonTabs } from '../components/before-after';
import { OrderForm } from '../components/order-form';
import { StickyCta } from '../components/sticky-cta';
import { site } from '../site.config';

// Each button opens the agent's texting app with a message already written for them.
const text = (body) => `sms:${site.phoneE164}?&body=${encodeURIComponent(body)}`;
const order = (service) => `Hi ListingReady! I'd like ${service} for my listing at: `;
const msg = {
    general: "Hi ListingReady! I have a listing I'd like help with. The address is: ",
    package: order('the Full Listing Package ($99)'),
    enhance: order('Photo Enhancement ($39)'),
    staging: order('Virtual Staging ($15/room, 2-room minimum). Rooms: '),
    video: order('a Walkthrough Video ($69)'),
    rush: order('a rush order (6 hours, +$20)')
};
const sms = text(msg.general);
const mail = `mailto:${site.email}?subject=${encodeURIComponent('New listing order')}&body=${encodeURIComponent("Hi ListingReady,\n\nI'd like to order:\nProperty address:\nServices:\nDeadline:\n\nMy photos are attached (or here's a link):\n\nThanks,\n")}`;
const img = (n) => `/images/examples/${n}.jpg`;

const comparisons = [
    {
        label: 'Virtual staging',
        before: img('living-empty'),
        after: img('living-staged'),
        alt: 'Empty living room, virtually staged',
        caption: 'Example: an empty living room, staged in under 24 hours. Drag to compare.'
    },
    {
        label: 'Photo enhancement',
        before: img('kitchen-before'),
        after: img('kitchen-after'),
        alt: 'Dim, tilted kitchen photo, corrected and brightened',
        caption: 'Example: a dim, tilted phone photo, corrected for light, color and straight lines.'
    }
];

const services = [
    {
        name: 'Photo Enhancement',
        order: msg.enhance,
        price: '$39',
        unit: 'per listing · up to 30 photos',
        image: img('kitchen-after'),
        points: ['Bright, true color, straight lines', 'Blue skies, green lawns', 'Phone photos welcome']
    },
    {
        name: 'Virtual Staging',
        order: msg.staging,
        price: '$15',
        unit: 'per room · 2-room min',
        image: img('living-staged'),
        points: ['Furniture placed to scale', 'Pick a style, or we choose', 'Labeled for MLS rules']
    },
    {
        name: 'Walkthrough Video',
        order: msg.video,
        price: '$69',
        unit: 'per listing',
        image: img('exterior'),
        video: '/images/examples/walkthrough-demo.mp4',
        points: ['30–60 second tour', 'Made from your photos', 'Sized for MLS, Facebook, Reels']
    }
];

const steps = [
    { n: '01', title: 'Text us your photos', body: 'Phone photos are fine. Tell us what you need in plain words.' },
    { n: '02', title: 'We edit, stage and check', body: 'A real person works on every photo and checks it before it goes out.' },
    { n: '03', title: 'Back in 24 hours', body: 'Finished files come straight to your texts or inbox, ready for the MLS.' }
];

const promises = [
    ['Your first listing is free', 'No card, no catch. See the quality first.'],
    ['On time and loved, or it’s free', 'Late, or not right after a redo? You don’t pay.'],
    ['A real person, every time', 'Text or call and you reach someone who knows your listing.']
];

const faqs = [
    { q: 'Do I need an app or an account?', a: 'No. If you can send a text, you can work with us.' },
    { q: 'My photos are from my phone. Is that okay?', a: 'Yes. Most agents we work with shoot on their phones. Send what you have.' },
    { q: 'Is virtual staging allowed on the MLS?', a: 'Yes, when it’s disclosed. Every staged photo is labeled, and we always send the unstaged original too. We never hide real defects.' },
    { q: 'What if I don’t like it?', a: 'We redo it free. Still not right? You don’t pay.' },
    { q: 'How do I pay?', a: 'A secure card payment link comes with your finished files. No contracts or subscriptions. Your first listing is free.' }
];

const trust = ['24-hour turnaround', 'First listing free', 'MLS-compliant staging', 'A real person, not a bot'];

function Check({ className = 'h-5 w-5 text-brand' }) {
    return (
        <svg className={`mt-0.5 flex-none ${className}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd" />
        </svg>
    );
}

function Logo({ light = false }) {
    return (
        <span className={`flex items-center gap-2.5 text-lg font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
                <rect width="32" height="32" rx="8" fill="#1d4ed8" />
                <path d="M8 17l8-7 8 7v7a1 1 0 0 1-1 1h-4v-5h-6v5H9a1 1 0 0 1-1-1z" fill="#fff" />
            </svg>
            {site.name}
        </span>
    );
}

function PhoneMock() {
    const Bubble = ({ me, children }) => (
        <div className={`flex ${me ? 'justify-end' : 'justify-start'}`}>
            <p className={`max-w-[82%] rounded-2xl px-3 py-1.5 text-[13px] leading-snug ${me ? 'rounded-br-md bg-brand text-white' : 'rounded-bl-md bg-neutral-100 text-ink'}`}>
                {children}
            </p>
        </div>
    );
    return (
        <div className="mx-auto w-[250px] rounded-[2.2rem] bg-ink p-2 shadow-2xl shadow-ink/30">
            <div className="overflow-hidden rounded-[1.8rem] bg-white">
                <p className="border-b border-neutral-100 py-2.5 text-center text-xs font-medium text-neutral-500">{site.name}</p>
                <div className="space-y-2 px-3 py-3">
                    <Bubble>18 photos for 412 Elm St. Brighten them + stage the living room?</Bubble>
                    <div className="flex justify-start">
                        <div className="grid w-[82%] grid-cols-3 gap-1">
                            {['living-empty', 'kitchen-before', 'exterior'].map((n) => (
                                <img key={n} src={img(n)} alt="" className="aspect-square rounded-md object-cover" />
                            ))}
                        </div>
                    </div>
                    <Bubble me>All done! Everything’s here: drive.link/412-elm</Bubble>
                    <Bubble>Wow. These look amazing 🙌</Bubble>
                </div>
            </div>
        </div>
    );
}

export default function Page() {
    return (
        <>
            {/* Hero */}
            <section className="relative isolate overflow-hidden bg-ink">
                <img src={img('exterior')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/80 via-ink/55 to-ink/85" />

                <header className="container-x flex items-center justify-between py-5">
                    <Logo light />
                    <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 md:flex">
                        <a href="#work" className="hover:text-white">Work</a>
                        <a href="#pricing" className="hover:text-white">Pricing</a>
                        <a href="#how" className="hover:text-white">How it works</a>
                        <a href="#faq" className="hover:text-white">FAQ</a>
                    </nav>
                    <a href={sms} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/90">
                        Text us
                    </a>
                </header>

                <div className="container-x pb-12 pt-8 sm:pb-20 sm:pt-16">
                    <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Now serving agents across {site.region}
                    </p>
                    <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
                        Listing photos that sell homes.{' '}
                        <span className="font-display font-normal italic text-white/90">Back by text in 24 hours.</span>
                    </h1>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
                        Photo enhancement, virtual staging and walkthrough videos. Just send a text — no apps, no logins.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <a href={sms} className="btn">
                            Text us your photos <span aria-hidden>→</span>
                        </a>
                        <a href="#work" className="btn-ghost">See examples</a>
                    </div>
                    <p className="mt-4 text-sm text-white/60">Your first listing is free. No card required.</p>
                </div>

                <div className="border-t border-white/10 bg-white/5 backdrop-blur">
                    <ul className="container-x grid grid-cols-2 gap-y-2 py-4 text-sm font-medium text-white/85 md:grid-cols-4">
                        {trust.map((t) => (
                            <li key={t} className="flex items-center gap-2">
                                <Check className="h-5 w-5 text-emerald-400" />
                                {t}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <main>
                {/* Work */}
                <section id="work" className="bg-paper py-12 sm:py-16">
                    <div className="container-x">
                        <div className="mx-auto mb-7 max-w-3xl text-center">
                            <h2 className="h-section">Buyers decide in the first three photos.</h2>
                            <p className="mt-3 text-lg text-neutral-600">73% of buyers’ agents say listing photos are highly important to their clients (NAR, 2025). Drag the slider to see the difference.</p>
                        </div>
                        <div className="mx-auto max-w-4xl">
                            <ComparisonTabs items={comparisons} />
                        </div>
                    </div>
                </section>

                {/* Pricing */}
                <section id="pricing" className="py-12 sm:py-16">
                    <div className="container-x">
                        <div className="mb-8 text-center">
                            <h2 className="h-section">Simple, flat pricing.</h2>
                            <p className="mt-3 text-lg text-neutral-600">Pay per listing. No subscriptions, no contracts.</p>
                        </div>

                        <div className="relative grid overflow-hidden rounded-3xl bg-ink text-white shadow-2xl shadow-ink/20 lg:grid-cols-[1.1fr_1fr]">
                            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand/40 blur-3xl" />
                            <div className="relative p-7 sm:p-10">
                                <p className="inline-flex rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-gold">Best value · Most popular</p>
                                <h3 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Full Listing Package</h3>
                                <p className="mt-2 text-lg text-white/75">Everything a listing needs to stand out, in one text.</p>
                                <ul className="mt-6 space-y-3 text-[17px]">
                                    {[
                                        ['Every photo enhanced', 'up to 30', '$39'],
                                        ['3 rooms virtually staged', '', '$45'],
                                        ['Walkthrough video', '30–60 sec', '$69']
                                    ].map(([t, d, v]) => (
                                        <li key={t} className="flex items-center gap-3">
                                            <Check className="h-5 w-5 text-emerald-400" />
                                            <span className="grow">{t} {d && <span className="hidden text-white/50 sm:inline">· {d}</span>}</span>
                                            <span className="text-white/40 line-through">{v}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">
                                    <p className="flex items-baseline gap-3">
                                        <span className="text-5xl font-semibold tracking-tight">$99</span>
                                        <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-sm font-semibold text-emerald-300">Save $54</span>
                                    </p>
                                    <a href={text(msg.package)} className="btn bg-white text-ink shadow-none hover:bg-white/90">
                                        Order the package by text →
                                    </a>
                                </div>
                            </div>
                            <div className="relative hidden lg:block">
                                <div className="absolute inset-0 grid grid-cols-2 grid-rows-[3fr_2fr] gap-1.5 p-1.5">
                                <img src={img('living-staged')} alt="Virtually staged living room" className="col-span-2 h-full min-h-0 w-full rounded-tr-[1.2rem] object-cover" />
                                <img src={img('kitchen-after')} alt="Enhanced kitchen photo" className="h-full min-h-0 w-full object-cover" />
                                <div className="relative min-h-0">
                                    <video src="/images/examples/walkthrough-demo.mp4" poster={img('exterior')} autoPlay muted loop playsInline aria-label="Example walkthrough video" className="h-full w-full rounded-br-[1.2rem] object-cover" />
                                    <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">▶ Video</span>
                                </div>
                                </div>
                            </div>
                        </div>

                        <p className="mb-4 mt-10 text-center font-semibold text-neutral-500">Or order just what you need</p>
                        <div className="grid gap-4 md:grid-cols-3">
                            {services.map((s) => (
                                <article key={s.name} className="flex overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200 md:flex-col">
                                    {s.video ? (
                                        <video src={s.video} poster={s.image} autoPlay muted loop playsInline aria-label="Example walkthrough video" className="w-28 flex-none object-cover sm:w-40 md:aspect-[16/9] md:w-full" />
                                    ) : (
                                        <img src={s.image} alt="" className="w-28 flex-none object-cover sm:w-40 md:aspect-[16/9] md:w-full" />
                                    )}
                                    <div className="flex grow flex-col p-4 sm:p-5">
                                        <h3 className="text-lg font-semibold">{s.name}</h3>
                                        <p className="mt-1">
                                            <span className="text-3xl font-semibold tracking-tight">{s.price}</span>
                                            <span className="text-sm text-neutral-500"> {s.unit}</span>
                                        </p>
                                        <ul className="mt-3 hidden grow space-y-1.5 text-[15px] text-neutral-700 md:block">
                                            {s.points.map((p) => (
                                                <li key={p} className="flex gap-2"><Check className="h-5 w-5 text-brand" />{p}</li>
                                            ))}
                                        </ul>
                                        <a href={text(s.order)} className="mt-3 inline-flex items-center justify-center rounded-full bg-paper px-4 py-2.5 font-semibold md:mt-4 md:px-5 md:py-3 text-ink ring-1 ring-neutral-200 transition hover:bg-ink hover:text-white">
                                            Order by text →
                                        </a>
                                    </div>
                                </article>
                            ))}
                        </div>
                        <p className="mt-5 text-center text-neutral-600">
                            Standard delivery is 24 hours. Need it sooner? 12 hours +$10 · 6 hours +$20 ·{' '}
                            <a href={text(msg.rush)} className="font-semibold text-brand hover:underline">Text a rush order</a>
                        </p>
                    </div>
                </section>

                {/* How it works + promise */}
                <section id="how" className="bg-paper py-12 sm:py-16">
                    <div className="container-x grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
                        <div>
                            <h2 className="h-section">As easy as sending a text.</h2>
                            <ol className="mt-8 space-y-6">
                                {steps.map((s) => (
                                    <li key={s.n} className="flex gap-5">
                                        <span className="font-display text-3xl italic text-brand">{s.n}</span>
                                        <div>
                                            <h3 className="text-lg font-semibold">{s.title}</h3>
                                            <p className="mt-0.5 text-neutral-600">{s.body}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                        <PhoneMock />
                    </div>
                </section>

                {/* Promise */}
                <section className="py-12 sm:py-14">
                    <div className="container-x">
                        <div className="grid gap-px overflow-hidden rounded-2xl bg-neutral-200 ring-1 ring-neutral-200 md:grid-cols-3">
                            {promises.map(([t, b]) => (
                                <div key={t} className="flex gap-4 bg-white p-6">
                                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-brand/10">
                                        <Check className="h-5 w-5 text-brand" />
                                    </span>
                                    <div>
                                        <h3 className="text-lg font-semibold tracking-tight">{t}</h3>
                                        <p className="mt-1 text-neutral-600">{b}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Reviews — only real ones, from site.config.js */}
                {site.reviews.length > 0 && (
                    <section className="pb-12 sm:pb-16">
                        <div className="container-x">
                            <h2 className="h-section mb-6 text-center">What agents say</h2>
                            <div className="grid gap-4 md:grid-cols-3">
                                {site.reviews.map((r) => (
                                    <figure key={r.name} className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
                                        <p className="text-gold">★★★★★</p>
                                        <blockquote className="mt-2 text-neutral-700">“{r.quote}”</blockquote>
                                        <figcaption className="mt-3 text-sm font-semibold">{r.name} <span className="font-normal text-neutral-500">· {r.detail}</span></figcaption>
                                    </figure>
                                ))}
                            </div>
                            {site.googleReviewUrl && (
                                <p className="mt-4 text-center text-sm">
                                    <a href={site.googleReviewUrl} className="font-semibold text-brand hover:underline">See all reviews on Google →</a>
                                </p>
                            )}
                        </div>
                    </section>
                )}

                {/* FAQ + form */}
                <section id="order" className="bg-paper py-12 sm:py-16">
                    <div className="container-x grid gap-10 lg:grid-cols-2">
                        <div id="faq">
                            <h2 className="h-section">Questions</h2>
                            <div className="mt-5 divide-y divide-neutral-200 border-y border-neutral-200">
                                {faqs.map((f) => (
                                    <details key={f.q} className="group py-4">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                                            {f.q}
                                            <span className="text-xl font-light text-neutral-400 transition group-open:rotate-45">+</span>
                                        </summary>
                                        <p className="mt-2 text-neutral-600">{f.a}</p>
                                    </details>
                                ))}
                            </div>
                        </div>
                        <div className="rounded-2xl bg-white p-5 shadow-xl shadow-neutral-900/5 ring-1 ring-neutral-200 sm:p-7">
                            <h2 className="text-xl font-semibold tracking-tight">Prefer a form?</h2>
                            <p className="mb-5 mt-1 text-neutral-600">Start your free first listing. We’ll text you back within the hour.</p>
                            <OrderForm />
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="relative isolate overflow-hidden bg-ink py-14 sm:py-16">
                    <img src={img('living-staged')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
                    <div className="container-x text-center">
                        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                            Your next listing deserves to <span className="font-display font-normal italic">look its best.</span>
                        </h2>
                        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                            <a href={sms} className="btn">Text us your photos →</a>
                            <a href={mail} className="btn-ghost">Email us instead</a>
                        </div>
                        <p className="mt-4 text-sm text-white/60">
                            {site.phoneDisplay} · {site.email}
                        </p>
                    </div>
                </section>
            </main>

            <footer className="bg-ink pb-28 pt-6 text-sm text-white/50 sm:pb-8">
                <div className="container-x flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
                    <Logo light />
                    <p>© {new Date().getFullYear()} {site.name} · Example images are illustrative.</p>
                </div>
            </footer>

            <StickyCta href={sms} />
        </>
    );
}
