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
  openGraph: {
    title: 'SyncBoard — Collaborative Workspace',
    description: 'Real-time collaborative project management SaaS',
    type: 'website',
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
