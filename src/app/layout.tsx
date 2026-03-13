import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dynamic Portfolio Dashboard | Indian Equity",
  description:
    "Real-time Indian equity portfolio tracker with live CMP from Yahoo Finance, P/E Ratio and EPS from Google Finance, sector grouping, and visual analytics.",
  keywords: ["portfolio", "stocks", "NSE", "BSE", "India", "equity", "dashboard"],
};

export const viewport: Viewport = {
  themeColor: "#020617",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-slate-950 text-slate-50">
        {children}
      </body>
    </html>
  );
}
