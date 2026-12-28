import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GIWA TREND Launchpad',
  description: 'Token launchpad for GIWA Sepolia powered by Ammora SDK 0.4.4',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#fafafa' }}>{children}</body>
    </html>
  );
}
