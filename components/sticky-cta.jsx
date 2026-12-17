'use client';

import { useEffect, useState } from 'react';

export function StickyCta({ href }) {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <div
            className={`fixed inset-x-3 bottom-16 z-50 transition duration-300 sm:hidden ${
                show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
            }`}
        >
            <a href={href} className="btn w-full py-4 shadow-2xl">Text us your photos →</a>
        </div>
    );
}
