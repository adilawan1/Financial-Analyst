import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Financial Analyst AI",
  description:
    "Upload Excel workbooks and receive institutional-grade financial analysis with executive PDF reports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-base text-text-primary antialiased">{children}</body>
    </html>
  );
}
