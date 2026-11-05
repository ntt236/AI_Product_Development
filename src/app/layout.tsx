import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EngRise — Học Tiếng Anh Cá Nhân Hóa',
  description: 'Nền tảng học tiếng Anh thực chiến theo lộ trình cá nhân hóa chuẩn CEFR & TOEIC.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
