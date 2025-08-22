import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Watchlist',
  description: 'Houd je films en series bij',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px' }}>
          <h1 style={{ marginBottom: 16 }}>🎬 Watchlist</h1>
          {children}
          <footer style={{ marginTop: 32, fontSize: 12, opacity: 0.7 }}>
            Gemaakt met Next.js + Prisma (SQLite)
          </footer>
        </div>
      </body>
    </html>
  );
}
