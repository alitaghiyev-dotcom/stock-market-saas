import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { PreferencesProvider } from '../context/PreferencesContext';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PulseTrade — Real-Time Stock Market Tracking & Analytics Platform',
  description:
    'Real-time global market data, multi-timeframe candlestick charts, portfolio P&L tracking, and AI-powered market intelligence.',
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('pulsetrade_theme');
    if (t === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    }
    var l = localStorage.getItem('pulsetrade_lang');
    if (l === 'tr' || l === 'en') {
      document.documentElement.lang = l;
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${inter.className} min-h-full bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 flex flex-col antialiased selection:bg-zinc-300 selection:text-zinc-950 dark:selection:bg-zinc-700 dark:selection:text-white`}
      >
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
