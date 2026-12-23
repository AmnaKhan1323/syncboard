import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SessionProvider } from '@/components/providers/SessionProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'SyncBoard — Collaborative Workspace',
  description:
    'Real-time collaborative project management with live cursors, Kanban boards, and team chat.',
  keywords: ['project management', 'kanban', 'collaboration', 'real-time', 'team chat'],
  authors: [{ name: 'Amna Khan' }],
  metadataBase: new URL('https://syncboard-ten-phi.vercel.app'),
  openGraph: {
    title: 'SyncBoard — Collaborative Workspace',
    description: 'Real-time collaborative project management SaaS',
    url: 'https://syncboard-ten-phi.vercel.app/',
    siteName: 'SyncBoard',
    images: [{ url: 'https://syncboard-ten-phi.vercel.app/og.png', width: 1200, height: 630, alt: 'SyncBoard preview' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SyncBoard — Collaborative Workspace',
    description: 'Real-time collaborative project management SaaS',
    images: ['https://syncboard-ten-phi.vercel.app/og.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans bg-surface-950 text-white antialiased`}
      >
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
