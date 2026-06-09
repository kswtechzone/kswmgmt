import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/providers/theme-provider';
import { QueryProvider } from '@/providers/query-provider';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    default: 'KSWMS - Intelligent Warehouse Management System',
    template: '%s | KSWMS',
  },
  description:
    'A modern warehouse management system built for efficiency, scalability, and real-time visibility. Streamline your operations from stockroom to shipment.',
  keywords: ['warehouse management', 'WMS', 'inventory management', 'supply chain', 'logistics'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'KSWMS',
    title: 'KSWMS - Intelligent Warehouse Management System',
    description:
      'A modern warehouse management system built for efficiency, scalability, and real-time visibility.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KSWMS - Intelligent Warehouse Management System',
    description:
      'A modern warehouse management system built for efficiency, scalability, and real-time visibility.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <QueryProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            {children}
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
