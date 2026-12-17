import { ComparisonTabs } from '../components/before-after';
import { OrderForm } from '../components/order-form';
import { StickyCta } from '../components/sticky-cta';
import { site } from '../site.config';

// Each button opens the agent's texting app with a message already written for them.
const text = (body) => `sms:${site.phoneE164}?&body=${encodeURIComponent(body)}`;
const msg = {
    general: "Hi ListingReady! I found you on your website and I'd like to try my free first listing. The address is: ",
    package: "Hi ListingReady! I'd like the Full Listing Package ($99) — enhanced photos, 3 staged rooms and a walkthrough video. The address is: \n(I'll attach my photos right here.)",
    enhance: "Hi ListingReady! I'd like Photo Enhancement ($39) for my listing at: \n(I'll attach my photos right here.)",
    staging: "Hi ListingReady! I'd like Virtual Staging ($15/room). Rooms to stage: \nThe address is: \n(I'll attach photos of the empty rooms.)",
    video: "Hi ListingReady! I'd like a Walkthrough Video ($69) for my listing at: \n(I'll attach my photos right here.)",
    rush: "Hi ListingReady! I need a rush order. Deadline: \nService: \nThe address is: "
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
        caption: 'Example: an empty living room, staged in under 24 hours. Drag the handle to compare.'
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
        points: ['True-white walls and balanced light', 'Straightened verticals', 'Blue skies and green lawns', 'Works with phone photos']
    },
    {
        name: 'Virtual Staging',
        order: msg.staging,
        price: '$15',
        unit: 'per room',
        image: img('living-staged'),
        points: ['Furniture placed to scale', 'Choose a style or let us', 'Clutter and object removal', 'Labeled for MLS rules']
    },
    {
        name: 'Walkthrough Video',
        order: msg.video,
        price: '$69',
        unit: 'per listing',
        image: img('exterior'),
        points: ['30–60 second cinematic tour', 'Made from photos you already have', 'Sized for MLS, Facebook and Reels', 'Your name and number at the end']
    }
];

const steps = [
    { n: '01', title: 'Text us your photos', body: 'Send them from your phone, by email, or as a Drive or Dropbox link. Say what you need in plain words.' },
    { n: '02', title: 'We edit, stage and cut', body: 'A real editor handles every photo and checks every staged room and video before it leaves our hands.' },
    { n: '03', title: 'Listing-ready in 24 hours', body: 'Finished files come back to your texts or inbox — on time, or that order is free.' }
];

const faqs = [
    { q: 'Do I need to download an app or make an account?', a: 'No. If you can send a text or an email, you can work with us.' },
    { q: 'My photos are from my phone. Is that okay?', a: 'Yes. Most of our agents shoot on their phones. Send what you have and we’ll make it look its best.' },
    {
        q: 'Is virtual staging allowed on the MLS?',
        a: 'In most markets, yes, as long as it is disclosed. Every staged photo carries a small “Virtually Staged” label, and we always send the unstaged original too. We never hide or alter real defects.'
    },
    { q: 'What if I don’t like the result?', a: 'Tell us what to change and we redo it free. If it’s still not right, you don’t pay.' },
    { q: 'How do I pay?', a: 'We text a secure card payment link with your finished files. No contracts, no subscriptions. Your first listing is on us.' },
    { q: 'Where are you based?', a: `We work with agents across ${site.region}, and anywhere else in the U.S. by text and email.` }
];

const trust = ['24-hour turnaround', 'First listing free', 'MLS-compliant staging', 'Satisfaction guaranteed'];

function Check({ className = 'text-brand' }) {
    return (
        <svg className={`mt-0.5 h-5 w-5 flex-none ${className}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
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
            <p className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[13px] leading-snug ${me ? 'rounded-br-md bg-brand text-white' : 'rounded-bl-md bg-neutral-100 text-ink'}`}>
                {children}
            </p>
        </div>
    );
    return (
        <div className="mx-auto w-[280px] rounded-[2.6rem] bg-ink p-2.5 shadow-2xl shadow-ink/30">
            <div className="overflow-hidden rounded-[2.1rem] bg-white">
                <div className="flex flex-col items-center border-b border-neutral-100 pb-3 pt-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">LR</div>
                    <p className="mt-1 text-xs font-medium text-neutral-500">{site.name}</p>
                </div>
                <div className="space-y-2.5 px-3.5 py-4">
                    <Bubble>Hey! 18 photos for 412 Elm St. Can you brighten them and stage the living room + 2 bedrooms?</Bubble>
                    <div className="flex justify-start">
                        <div className="grid w-[80%] grid-cols-3 gap-1">
                            {['living-empty', 'kitchen-before', 'exterior'].map((n) => (
                                <img key={n} src={img(n)} alt="" className="aspect-square rounded-md object-cover" />
                            ))}
                        </div>
                    </div>
                    <Bubble me>Got them 👍 You’ll have everything back by 9am tomorrow.</Bubble>
                    <Bubble me>All done! Photos + 3 staged rooms are here: drive.link/412-elm</Bubble>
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
                        <a href="#services" className="hover:text-white">Pricing</a>
                        <a href="#how" className="hover:text-white">How it works</a>
                        <a href="#faq" className="hover:text-white">FAQ</a>
                    </nav>
                    <a href={sms} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white/90">
                        Text us
                    </a>
                </header>

                <div className="container-x pb-16 pt-12 sm:pb-24 sm:pt-20">
                    <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Now serving agents across {site.region}
                    </p>
                    <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
                        Listing photos that sell homes.{' '}
                        <span className="font-display font-normal italic text-white/90">Back by text in 24 hours.</span>
                    </h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
                        Professional photo enhancement, virtual staging and walkthrough videos for real estate agents. Send
                        a text — no apps, no logins, no software to learn.
                    </p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                        <a href={sms} className="btn">
                            Text us your photos
                            <span aria-hidden>→</span>
                        </a>
                        <a href="#work" className="btn-ghost">See examples</a>
                    </div>
                    <p className="mt-5 text-sm text-white/60">Your first listing is free. No card required.</p>
                </div>

                <div className="border-t border-white/10 bg-white/5 backdrop-blur">
                    <ul className="container-x grid grid-cols-2 gap-y-3 py-5 text-sm font-medium text-white/85 md:grid-cols-4">
                        {trust.map((t) => (
                            <li key={t} className="flex items-center gap-2">
                                <Check className="text-emerald-400" />
                                {t}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <main>
                {/* Work */}
                <section id="work" className="bg-paper py-14 sm:py-20">
                    <div className="container-x">
                        <div className="mx-auto mb-8 max-w-2xl text-center">
                            <p className="eyebrow">The difference</p>
                            <h2 className="h-section mt-3">Buyers decide in the first three photos.</h2>
                            <p className="mt-4 text-lg text-neutral-600">
                                Empty rooms and dim phone shots get scrolled past. We make every listing look like it was shot by a pro.
                            </p>
                        </div>
                        <div className="mx-auto max-w-4xl">
                            <ComparisonTabs items={comparisons} />
                        </div>
                    </div>
                </section>

                {/* Services */}
                <section id="services" className="py-14 sm:py-20">
                    <div className="container-x">
                        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <div className="max-w-xl">
                                <p className="eyebrow">Services & pricing</p>
                                <h2 className="h-section mt-3">Simple, flat pricing. No subscriptions.</h2>
                            </div>
                            <p className="max-w-sm text-neutral-600">Pay per listing, only when you order. Rush delivery available on every service.</p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-3">
                            {services.map((s) => (
                                <article key={s.name} className="group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-neutral-900/5">
                                    <div className="aspect-[3/2] overflow-hidden">
                                        <img src={s.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                                    </div>
                                    <div className="flex grow flex-col p-6">
                                        <h3 className="text-lg font-semibold">{s.name}</h3>
                                        <p className="mt-2 flex items-baseline gap-2">
                                            <span className="text-4xl font-semibold tracking-tight">{s.price}</span>
                                            <span className="text-sm text-neutral-500">{s.unit}</span>
                                        </p>
                                        <ul className="mt-5 grow space-y-2.5 text-[15px] text-neutral-700">
                                            {s.points.map((p) => (
                                                <li key={p} className="flex gap-2.5">
                                                    <Check />
                                                    {p}
                                                </li>
                                            ))}
                                        </ul>
                                        <a href={text(s.order)} className="mt-6 inline-flex items-center justify-center rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink ring-1 ring-neutral-200 transition hover:bg-ink hover:text-white">
                                            Order {s.name.toLowerCase()} by text →
                                        </a>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                            <div className="relative overflow-hidden rounded-2xl bg-ink p-8 text-white sm:p-10">
                                <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand/40 blur-3xl" />
                                <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-gold">Most popular</p>
                                <h3 className="relative mt-3 text-3xl font-semibold tracking-tight">Full Listing Package</h3>
                                <p className="relative mt-2 text-white/70">Every photo enhanced, three rooms staged, and a walkthrough video.</p>
                                <div className="relative mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
                                    <span className="text-5xl font-semibold tracking-tight">$99</span>
                                    <span className="pb-1.5 text-white/60 line-through">$153</span>
                                    <span className="mb-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">Save $54</span>
                                </div>
                                <a href={text(msg.package)} className="relative mt-8 inline-flex rounded-full bg-white px-6 py-3 font-semibold text-ink transition hover:bg-white/90">
                                    Order by text →
                                </a>
                            </div>
                            <div className="rounded-2xl bg-paper p-8 ring-1 ring-neutral-200 sm:p-10">
                                <h3 className="text-lg font-semibold">Need it sooner?</h3>
                                <dl className="mt-5 space-y-4 text-[15px]">
                                    {[
                                        ['Standard', '24 hours', 'Included'],
                                        ['Priority', '12 hours', '+$10'],
                                        ['Rush', '6 hours', '+$20']
                                    ].map(([n, t, p]) => (
                                        <div key={n} className="flex items-center justify-between border-b border-neutral-200 pb-4 last:border-0 last:pb-0">
                                            <dt>
                                                <span className="font-semibold">{n}</span>
                                                <span className="ml-2 text-neutral-500">{t}</span>
                                            </dt>
                                            <dd className="font-semibold">{p}</dd>
                                        </div>
                                    ))}
                                </dl>
                                <a href={text(msg.rush)} className="mt-6 inline-flex text-sm font-semibold text-brand hover:underline">
                                    Text us a rush order →
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section id="how" className="bg-paper py-14 sm:py-20">
                    <div className="container-x grid items-center gap-14 lg:grid-cols-2">
                        <div>
                            <p className="eyebrow">How it works</p>
                            <h2 className="h-section mt-3">As easy as sending a text. Because it is one.</h2>
                            <ol className="mt-10 space-y-8">
                                {steps.map((s) => (
                                    <li key={s.n} className="flex gap-5">
                                        <span className="font-display text-3xl italic text-brand">{s.n}</span>
                                        <div>
                                            <h3 className="text-lg font-semibold">{s.title}</h3>
                                            <p className="mt-1 text-neutral-600">{s.body}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                        <PhoneMock />
                    </div>
                </section>

                {/* Guarantee */}
                <section className="py-14 sm:py-20">
                    <div className="container-x">
                        <div className="grid gap-px overflow-hidden rounded-2xl bg-neutral-200 ring-1 ring-neutral-200 md:grid-cols-3">
                            {[
                                ['Your first listing is free', 'Send us one listing. If you love it, great. If not, you owe nothing.'],
                                ['Love it or it’s free', 'Not happy? We redo it. Still not right? You don’t pay. Simple.'],
                                ['A real person, every time', 'Text or call and you reach a person who knows your listing — not a ticket system.']
                            ].map(([t, b]) => (
                                <div key={t} className="bg-white p-8 sm:p-10">
                                    <h3 className="text-xl font-semibold tracking-tight">{t}</h3>
                                    <p className="mt-3 text-neutral-600">{b}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Order + FAQ */}
                <section id="order" className="bg-paper py-14 sm:py-20">
                    <div className="container-x grid gap-14 lg:grid-cols-2">
                        <div id="faq">
                            <p className="eyebrow">Questions</p>
                            <h2 className="h-section mt-3">Everything agents ask us.</h2>
                            <div className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200">
                                {faqs.map((f) => (
                                    <details key={f.q} className="group py-5">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                                            {f.q}
                                            <span className="text-2xl font-light text-neutral-400 transition group-open:rotate-45">+</span>
                                        </summary>
                                        <p className="mt-3 text-neutral-600">{f.a}</p>
                                    </details>
                                ))}
                            </div>
                        </div>
                        <div className="rounded-2xl bg-white p-6 shadow-xl shadow-neutral-900/5 ring-1 ring-neutral-200 sm:p-10">
                            <h2 className="text-2xl font-semibold tracking-tight">Start your first listing — free</h2>
                            <p className="mb-8 mt-2 text-neutral-600">Prefer a form? Fill this out and we’ll text you within the hour.</p>
                            <OrderForm />
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="relative isolate overflow-hidden bg-ink py-20 sm:py-24">
                    <img src={img('living-staged')} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
                    <div className="container-x text-center">
                        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                            Your next listing deserves to <span className="font-display font-normal italic">look its best.</span>
                        </h2>
                        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                            <a href={sms} className="btn">Text us your photos →</a>
                            <a href={mail} className="btn-ghost">Email us instead</a>
                        </div>
                        <p className="mt-5 text-sm text-white/60">
                            {site.phoneDisplay} · {site.email}
                        </p>
                    </div>
                </section>
            </main>

            <footer className="bg-ink pb-28 pt-10 text-sm text-white/50 sm:pb-10">
                <div className="container-x flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
                    <Logo light />
                    <p>© {new Date().getFullYear()} {site.name} · Example images are illustrative.</p>
                </div>
            </footer>

            <StickyCta href={sms} />
        </>
    );
}
