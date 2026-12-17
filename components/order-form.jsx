'use client';

import { useState } from 'react';

export function OrderForm() {
    const [status, setStatus] = useState(null);

    async function onSubmit(event) {
        event.preventDefault();
        setStatus('sending');
        try {
            const res = await fetch('/__forms.html', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams(new FormData(event.target)).toString()
            });
            setStatus(res.ok ? 'sent' : 'error');
            if (res.ok) event.target.reset();
        } catch {
            setStatus('error');
        }
    }

    if (status === 'sent') {
        return (
            <div role="status" className="rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200">
                <p className="text-2xl font-semibold text-emerald-800">Got it — thank you!</p>
                <p className="mt-2 text-lg">We'll text or email you within the hour to confirm your order.</p>
            </div>
        );
    }

    return (
        <form name="order" onSubmit={onSubmit} className="grid gap-5">
            <input type="hidden" name="form-name" value="order" />
            <p className="hidden">
                <label>
                    Leave this empty: <input name="company" tabIndex={-1} autoComplete="off" />
                </label>
            </p>
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className="label" htmlFor="name">Your name</label>
                    <input id="name" name="name" required className="field" autoComplete="name" />
                </div>
                <div>
                    <label className="label" htmlFor="phone">Cell phone</label>
                    <input id="phone" name="phone" type="tel" required className="field" autoComplete="tel" />
                </div>
            </div>
            <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" className="field" autoComplete="email" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className="label" htmlFor="service">What do you need?</label>
                    <select id="service" name="service" className="field" defaultValue="Full listing package ($99)">
                        <option>Photo touch-up</option>
                        <option>Virtual staging</option>
                        <option>Walkthrough video</option>
                        <option>Full listing package ($99)</option>
                        <option>More than one / not sure</option>
                    </select>
                </div>
                <div>
                    <label className="label" htmlFor="speed">How fast?</label>
                    <select id="speed" name="speed" className="field" defaultValue="24 hours">
                        <option>24 hours</option>
                        <option>12 hours (+$10)</option>
                        <option>6 hours (+$20)</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="label" htmlFor="photos_link">
                    Link to your photos <span className="font-normal text-neutral-600">(optional — Google Drive, Dropbox, or your listing)</span>
                </label>
                <input id="photos_link" name="photos_link" className="field" placeholder="Or just text us the photos after" />
            </div>
            <div>
                <label className="label" htmlFor="notes">Anything we should know?</label>
                <textarea id="notes" name="notes" rows={3} className="field" placeholder="e.g. Stage the living room as modern, remove the clutter in the kitchen" />
            </div>
            <button type="submit" className="btn w-full" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send my order'}
            </button>
            {status === 'error' && (
                <p role="alert" className="text-lg font-semibold text-red-700">
                    That didn't go through. Please text or email us instead — we'll take care of it.
                </p>
            )}
        </form>
    );
}
