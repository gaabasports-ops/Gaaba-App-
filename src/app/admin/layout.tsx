import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Admin — Gaaba Sport', template: '%s · Gaaba Admin' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-ink text-bone">{children}</div>;
}
