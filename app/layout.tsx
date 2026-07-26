import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: { default: 'Islamic MFI CBS', template: '%s | Islamic MFI CBS' },
  description: 'Islamic Microfinance Core Banking System — 28 Modules',
  keywords: ['Islamic Finance', 'Microfinance', 'CBS', 'Somalia'],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="so" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
