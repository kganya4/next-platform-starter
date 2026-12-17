import { OrderForm } from '../components/order-form';
import { site } from '../site.config';

const sms = `sms:${site.phoneE164}`;
const mail = `mailto:${site.email}?subject=${encodeURIComponent('New listing order')}`;

const services = [
    {
        name: 'Photo Touch-Up',
        price: '$39',
        unit: 'per listing (up to 30 photos)',
        points: [
            'Brighter rooms, true-white walls',
            'Straight lines, no tilted shots',
            'Blue skies and green lawns',
            'Works great with phone photos'
        ]
    },
    {
        name: 'Virtual Staging',
        price: '$15',
        unit: 'per room',
        points: [
            'Empty rooms filled with furniture',
            'Pick a style or let us choose',
            'Clutter removal available',
            'You get the before and after'
        ]
    },
    {
        name: 'Walkthrough Video',
        price: '$69',
        unit: 'per listing',
        points: [
            'Smooth 30–60 second video tour',
            'Made from the photos you already have',
            'Ready for Facebook and the MLS',
            'Your name and phone number at the end'
        ]
    }
];

const steps = [
    { title: 'Send your photos', body: `Text them to ${site.phoneDisplay} or email them. Tell us what you need in plain words.` },
    { title: 'We do the work', body: 'Our team edits, stages, or builds your video. You don’t download or learn anything.' },
    { title: 'Get them back', body: 'Finished files land in your texts or inbox — in 24 hours, or faster if you need it.' }
];

const faqs = [
    {
        q: 'Do I need to download an app or make an account?',
        a: 'No. If you can send a text or an email, you can use us. That’s the whole point.'
    },
    {
        q: 'My photos are from my phone. Is that OK?',
        a: 'Yes. Most of our agents shoot on their phone. Send what you have and we’ll make it look its best.'
    },
    {
        q: 'Is virtual staging allowed on the MLS?',
        a: 'In most areas, yes — as long as it’s labeled. We add a small “Virtually Staged” note to every staged photo and always send the original too. Check your local MLS rules.'
    },
    {
        q: 'What if I don’t like the result?',
        a: 'Tell us what to change and we’ll redo it free. If it’s still not right, you don’t pay.'
    },
    {
        q: 'How do I pay?',
        a: 'We text you a simple payment link with your finished files. Pay by card — no contracts, no subscriptions. Your first listing is free.'
    }
];

function ContactButtons({ center = false }) {
    return (
        <div className={`flex flex-col gap-3 sm:flex-row ${center ? 'sm:justify-center' : ''}`}>
            <a href={sms} className="btn">💬 Text us your photos</a>
            <a href={mail} className="btn-outline">✉️ Email us instead</a>
        </div>
    );
}

export default function Page() {
    return (
        <>
            <header className="border-b border-neutral-200 bg-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
                    <span className="font-[family-name:var(--font-sans)] text-2xl font-bold text-brand">{site.name}</span>
                    <a href={`tel:${site.phoneE164}`} className="text-lg font-semibold text-brand no-underline">
                        📞 <span className="hidden sm:inline">{site.phoneDisplay}</span>
                        <span className="sm:hidden">Call</span>
                    </a>
                </div>
            </header>

            <main>
                {/* Hero */}
                <section className="bg-cream">
                    <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
                        <p className="mb-4 inline-block rounded-full bg-accent/20 px-4 py-1 font-semibold text-ink">
                            For busy real estate agents
                        </p>
                        <h1 className="max-w-3xl">
                            Text us your listing photos.
                            <br />
                            <span className="text-brand">Get them back listing-ready in 24 hours.</span>
                        </h1>
                        <p className="mt-6 max-w-2xl text-xl leading-relaxed text-neutral-700">
                            Polished photos, virtual staging, and walkthrough videos — no apps, no logins, no software to
                            learn. Just send a text.
                        </p>
                        <div className="mt-8">
                            <ContactButtons />
                        </div>
                        <p className="mt-4 text-neutral-600">
                            Or call {site.phoneDisplay}. Your first listing is free — no card needed.
                        </p>
                    </div>
                </section>

                {/* How it works */}
                <section className="mx-auto max-w-5xl px-6 py-16">
                    <h2 className="text-center">How it works</h2>
                    <ol className="mt-10 grid gap-8 sm:grid-cols-3">
                        {steps.map((s, i) => (
                            <li key={s.title} className="text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">
                                    {i + 1}
                                </div>
                                <h3 className="mt-4">{s.title}</h3>
                                <p className="mt-2 text-lg text-neutral-700">{s.body}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* Services */}
                <section id="pricing" className="bg-cream">
                    <div className="mx-auto max-w-5xl px-6 py-16">
                        <h2 className="text-center">Simple, flat prices</h2>
                        <p className="mt-3 text-center text-lg text-neutral-700">No subscriptions. Pay only when you order.</p>
                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {services.map((s) => (
                                <div key={s.name} className="flex flex-col rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
                                    <h3>{s.name}</h3>
                                    <p className="mt-3">
                                        <span className="text-4xl font-bold text-brand">{s.price}</span>{' '}
                                        <span className="text-neutral-600">{s.unit}</span>
                                    </p>
                                    <ul className="mt-5 grow space-y-2 text-lg">
                                        {s.points.map((p) => (
                                            <li key={p} className="flex gap-2">
                                                <span className="text-green-700" aria-hidden>✓</span>
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 rounded-xl bg-brand p-6 text-center text-white sm:p-8">
                            <p className="text-sm font-semibold uppercase tracking-wide text-accent">Most popular</p>
                            <p className="mt-2 font-[family-name:var(--font-sans)] text-3xl font-bold">Full Listing Package — $99</p>
                            <p className="mt-2 text-lg">All photos touched up + 3 rooms staged + walkthrough video. Save $54.</p>
                        </div>
                        <div className="mt-6 rounded-xl border-2 border-accent bg-white p-6 text-center text-lg">
                            <strong>Need it faster?</strong> 24 hours is standard. <strong>12-hour</strong> rush is +$10,
                            <strong> 6-hour</strong> rush is +$20 per order.
                        </div>
                    </div>
                </section>

                {/* Promise */}
                <section className="mx-auto max-w-5xl px-6 py-16">
                    <h2 className="text-center">Try us free. No risk.</h2>
                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        {[
                            ['Your first listing is free', 'Send us one listing. If you like it, great. If not, you owe nothing.'],
                            ['Love it or it’s free', 'Not happy? We redo it. Still not right? You don’t pay.'],
                            ['A real person answers', 'Text or call and you get a human — not a robot, not a ticket system.']
                        ].map(([t, b]) => (
                            <div key={t} className="rounded-xl border border-neutral-200 p-6 text-center">
                                <h3>{t}</h3>
                                <p className="mt-2 text-lg text-neutral-700">{b}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Order form */}
                <section id="order" className="mx-auto max-w-3xl px-6 py-16">
                    <h2 className="text-center">Prefer a form? Start here.</h2>
                    <p className="mt-3 mb-8 text-center text-lg text-neutral-700">
                        Fill this out and we’ll text you back to get your photos.
                    </p>
                    <OrderForm />
                </section>

                {/* FAQ */}
                <section className="bg-cream">
                    <div className="mx-auto max-w-3xl px-6 py-16">
                        <h2 className="text-center">Questions agents ask us</h2>
                        <div className="mt-8 space-y-4">
                            {faqs.map((f) => (
                                <details key={f.q} className="rounded-xl border border-neutral-200 bg-white p-5">
                                    <summary className="cursor-pointer text-lg font-semibold">{f.q}</summary>
                                    <p className="mt-3 text-lg text-neutral-700">{f.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="mx-auto max-w-3xl px-6 py-16 text-center">
                    <h2>Your next listing deserves better photos.</h2>
                    <p className="mt-3 mb-8 text-lg text-neutral-700">Send them over. We’ll handle the rest.</p>
                    <ContactButtons center />
                </section>
            </main>

            <footer className="border-t border-neutral-200 py-8 pb-44 text-center text-neutral-600 sm:pb-8">
                © {new Date().getFullYear()} {site.name} · {site.serviceArea} · {site.email}
            </footer>

            {/* Sticky text button on phones */}
            <div className="fixed inset-x-0 bottom-0 border-t border-neutral-200 bg-white px-3 pt-3 pb-20 sm:hidden">
                <a href={sms} className="btn w-full">💬 Text us your photos</a>
            </div>
        </>
    );
}
