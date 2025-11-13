import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradingView Clone - Advanced Financial Charts",
  description: "Interactive financial charts with technical indicators",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#131722]">
        {children}
      </body>
    </html>
  );
}
