import { Inter, Instrument_Serif } from 'next/font/google';
import '../styles/globals.css';
import { site } from '../site.config';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });

export const metadata = {
    title: `${site.name} — Listing photos, virtual staging & walkthrough videos in 24 hours`,
    description:
        'Text us your listing photos. Get back polished photos, virtual staging and walkthrough videos within 24 hours. Built for Oklahoma real estate agents. No apps, no logins.',
    openGraph: {
        title: `${site.name} — Listing media in 24 hours, by text`,
        description: 'Polished photos, virtual staging and walkthrough videos for real estate agents. First listing free.',
        images: ['/images/examples/exterior.jpg']
    }
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${inter.variable} ${serif.variable}`}>
            <head>
                <link rel="icon" href="/favicon.svg" sizes="any" />
            </head>
            <body>{children}</body>
        </html>
    );
}
