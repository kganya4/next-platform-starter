import '../styles/globals.css';
import { site } from '../site.config';

export const metadata = {
    title: `${site.name} — Listing photos, virtual staging & walkthrough videos in 24 hours`,
    description:
        'Text or email us your listing photos. We send back polished photos, virtual staging, or a walkthrough video within 24 hours. No apps, no logins.'
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <head>
                <link rel="icon" href="/favicon.svg" sizes="any" />
            </head>
            <body className="bg-white text-ink antialiased">{children}</body>
        </html>
    );
}
