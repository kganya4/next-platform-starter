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
        <form name="order" onSubmit={onSubmit} className="grid gap-4">
            <input type="hidden" name="form-name" value="order" />
            <p className="hidden">
                <label>
                    Leave this empty: <input name="company" tabIndex={-1} autoComplete="off" />
                </label>
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="label" htmlFor="name">Your name</label>
                    <input id="name" name="name" required className="field" autoComplete="name" />
                </div>
                <div>
                    <label className="label" htmlFor="phone">Cell phone</label>
                    <input id="phone" name="phone" type="tel" required className="field" autoComplete="tel" />
                </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="label" htmlFor="service">What do you need?</label>
                    <select id="service" name="service" className="field" defaultValue="Full package ($99)">
                        <option>Photos ($39)</option>
                        <option>Staging ($15/room, 2+)</option>
                        <option>Video ($69)</option>
                        <option>Full package ($99)</option>
                        <option>Not sure yet</option>
                    </select>
                </div>
                <div>
                    <label className="label" htmlFor="photos_link">Photos link <span className="font-normal text-neutral-500">(optional)</span></label>
                    <input id="photos_link" name="photos_link" className="field" placeholder="Drive, Dropbox or listing" />
                </div>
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
