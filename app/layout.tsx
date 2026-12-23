import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { CampusLinkProvider } from '@/lib/store/campuslink-store';
import { AppShell } from '@/components/AppShell';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'SWIGGY CAMPUSLINK — The smarter food network for residential campuses',
  description:
    'Campus-aware food discovery, AI meal budget assistant, and proposed campus fulfilment prototype for a residential technical campus in Jirania, West Tripura.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#FFFDFB] text-[#202124]">
        <CampusLinkProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#FFFDFB]" />}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </CampusLinkProvider>
      </body>
    </html>
  );
}
