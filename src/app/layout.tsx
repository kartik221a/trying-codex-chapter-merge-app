import './globals.css';
import type { Metadata } from 'next';
import { AppProviders } from '@/components/providers';

export const metadata: Metadata = {
  title: 'KDP Formatter AI Desktop',
  description: 'Offline-first chapter merge and formatting tool',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
