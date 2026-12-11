import './globals.css';
import Provider from '@/components/Provider';
import Navbar from '@/components/Navbar';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'PeterMandi | Dalu Raziq Hidayatullah, POCO X3 Pro Kernel Developer',
  description:
    'Portfolio of Dalu Raziq Hidayatullah (PeterMandi): Android custom kernel engineering for POCO X3 Pro (vayu/bhima, Qualcomm Snapdragon 860), ReSukiSU and SuSFS integration, eBPF subsystem tuning, and AnyKernel3 packaging.',
  keywords: [
    'PeterMandi',
    'Dalu Raziq Hidayatullah',
    'POCO X3 Pro',
    'vayu',
    'bhima',
    'Android Kernel Developer',
    'Custom Kernel',
    'KernelSU',
    'ReSukiSU',
    'SuSFS',
    'Snapdragon 860',
    'sm8150',
    'AnyKernel3'
  ],
  authors: [{ name: 'Dalu Raziq Hidayatullah (PeterMandi)' }],
  robots: 'index, follow',
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: 'PeterMandi | Dalu Raziq Hidayatullah, POCO X3 Pro Kernel Developer',
    description:
      'Android custom kernel engineering portfolio for POCO X3 Pro (vayu/bhima, Qualcomm Snapdragon 860).',
    type: 'website',
    locale: 'en_US',
    siteName: 'PeterMandi Kernel Portfolio',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased min-h-screen transition-colors duration-200 selection:bg-emerald-500 selection:text-slate-950">
        <Provider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="outline-none">
            {children}
          </main>
        </Provider>
      </body>
    </html>
  );
}
