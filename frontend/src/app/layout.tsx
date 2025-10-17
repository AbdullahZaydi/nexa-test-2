import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import QueryProvider from '@/lib/query-provider';
import Layout from '@/components/layout/layout';
import { NotificationToast } from '@/components/ui/notification-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Nexa MVP - Order Management System',
  description: 'Complete order management system with AI-powered assignment and photo evidence',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <QueryProvider>
          <Layout>
            {children}
          </Layout>
          <NotificationToast />
        </QueryProvider>
      </body>
    </html>
  );
}