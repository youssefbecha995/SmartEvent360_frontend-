import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { I18nProvider } from '@/lib/i18n';
import { StoreProvider } from '@/lib/store';
import { AuthProvider } from '@/lib/auth';
import { Toaster } from '@/components/ui/toaster';
import { Sidebar } from '@/components/sidebar';
import { RouteGuard } from '@/components/route-guard';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SmartEvent360',
  description: 'Gestion d\'événements, d\'équipements et de relation client',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <I18nProvider>
          <AuthProvider>
            <StoreProvider>
              <div className="min-h-screen bg-background">
                <Sidebar />
                <main className="lg:pl-64">
                  <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
                    <RouteGuard>{children}</RouteGuard>
                  </div>
                </main>
              </div>
              <Toaster />
            </StoreProvider>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
