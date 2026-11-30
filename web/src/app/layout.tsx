import type {Metadata, Viewport} from 'next';
import {Geist, Geist_Mono} from 'next/font/google';
import {Suspense} from 'react';
import {AccountsProvider} from '@/components/AccountsProvider';
import {THEME_SCRIPT} from '@/components/ThemeToggle';
import {TopBar} from '@/components/TopBar';
import {VideosProvider} from '@/components/VideosProvider';
import './globals.css';

const geistSans = Geist({variable: '--font-geist-sans', subsets: ['latin']});
const geistMono = Geist_Mono({variable: '--font-geist-mono', subsets: ['latin']});

export const metadata: Metadata = {
  title: 'Reel Engine',
  description: 'Paste a story, get a finished reel.',
};

export const viewport: Viewport = {
  themeColor: [
    {media: '(prefers-color-scheme: light)', color: '#f7f7f5'},
    {media: '(prefers-color-scheme: dark)', color: '#050506'},
  ],
};

export default function RootLayout({children}: LayoutProps<'/'>) {
  return (
    // The theme script sets the `dark` class before paint, so <html>'s class differs from the server's.
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{__html: THEME_SCRIPT}} />
      </head>
      <body className="min-h-full bg-canvas text-fg">
        <AccountsProvider>
        <VideosProvider>
          <Suspense fallback={<div className="h-14 border-b border-line" />}>
            <TopBar />
          </Suspense>
          {/* Room for the phone tab bar */}
          <main className="pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0">{children}</main>
        </VideosProvider>
        </AccountsProvider>
      </body>
    </html>
  );
}
