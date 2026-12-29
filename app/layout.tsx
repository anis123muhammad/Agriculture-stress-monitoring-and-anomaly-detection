import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { FilterProvider } from '@/lib/filters';
import { Navbar } from '@/components/site/navbar';
import { Footer } from '@/components/site/footer';
import { DisclaimerBanner } from '@/components/site/disclaimer-banner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'AgriSense — Agriculture Stress Monitoring & Anomaly Detection',
    template: '%s · AgriSense',
  },
  description:
    'Research prototype for wheat water-stress monitoring and anomaly detection. Phase 1 frontend with mock demonstration data.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <FilterProvider>
          <DisclaimerBanner />
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </FilterProvider>
      </body>
    </html>
  );
}
