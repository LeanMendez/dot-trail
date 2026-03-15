import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getSiteUrl } from "@/lib/seo/site-url";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Dot-Trail",
    template: "%s | Dot-Trail",
  },
  description: "Build your creator trail with powerful link pages.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Dot-Trail",
    description: "Build your creator trail with powerful link pages.",
    url: "/",
    siteName: "Dot-Trail",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dot-Trail",
    description: "Build your creator trail with powerful link pages.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
