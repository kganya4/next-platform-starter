'use client';

import { useState } from 'react';

export function BeforeAfter({ before, after, alt, beforeLabel = 'Before', afterLabel = 'After' }) {
    const [pos, setPos] = useState(50);
    return (
        <div className="relative aspect-[3/2] w-full select-none overflow-hidden rounded-2xl bg-neutral-200 shadow-2xl shadow-neutral-900/10 ring-1 ring-black/5">
            <img src={after} alt={`${alt} — after`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
            <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                <img src={before} alt={`${alt} — before`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
            </div>
            <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
                {beforeLabel}
            </span>
            <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ink backdrop-blur">
                {afterLabel}
            </span>
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }}>
                <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lg">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
                    </svg>
                </div>
            </div>
            <input
                type="range"
                min="0"
                max="100"
                value={pos}
                onChange={(e) => setPos(Number(e.target.value))}
                aria-label={`Drag to compare before and after: ${alt}`}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
        </div>
    );
}

export function ComparisonTabs({ items }) {
    const [active, setActive] = useState(0);
    const item = items[active];
    return (
        <div>
            <div className="mb-6 flex flex-wrap justify-center gap-2" role="tablist">
                {items.map((it, i) => (
                    <button
                        key={it.label}
                        role="tab"
                        aria-selected={i === active}
                        onClick={() => setActive(i)}
                        className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                            i === active ? 'bg-ink text-white shadow' : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:text-ink'
                        }`}
                    >
                        {it.label}
                    </button>
                ))}
            </div>
            <BeforeAfter key={item.label} before={item.before} after={item.after} alt={item.alt} />
            <p className="mt-4 text-center text-sm text-neutral-500">{item.caption}</p>
        </div>
    );
}
