import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["latin", "arabic"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "AgroSense DZ - الزراعة بالذكاء الاصطناعي",
  description: "Présentation animée du projet AgroSense DZ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} antialiased`} style={{ fontFamily: 'var(--font-cairo), Arial, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
