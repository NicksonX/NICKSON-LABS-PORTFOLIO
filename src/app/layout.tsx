import type { Metadata, Viewport } from "next";
import { Anton, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";

import { getSiteUrl } from "@/lib/env";
import { getSiteContent } from "@/lib/data/public";
import { themeScript } from "@/lib/theme";

import "./globals.css";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans-family",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-family",
  display: "swap",
});

const display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display-family",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  variable: "--font-serif-family",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings, profile } = await getSiteContent();
  const siteUrl = getSiteUrl();
  const xHandle = settings.socialLinks
    .map((l) => l.url.match(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})/i)?.[1])
    .find(Boolean);

  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: { default: settings.siteTitle, template: `%s | ${profile.brandName}` },
    description: settings.metaDescription,
    keywords: settings.seoKeywords,
    applicationName: profile.brandName,
    authors: [{ name: profile.name }],
    creator: profile.name,
    openGraph: {
      type: "website",
      siteName: profile.brandName,
      title: settings.siteTitle,
      description: settings.metaDescription,
      images: [{ url: "/api/og", width: 1200, height: 630, alt: `${profile.name}, ${profile.brandName}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.siteTitle,
      description: settings.metaDescription,
      images: ["/api/og"],
      creator: xHandle ? `@${xHandle}` : undefined,
    },
    icons: {
      icon: settings.faviconUrl ?? "/icons/favicon.svg",
      apple: "/icons/apple-touch-icon.png",
    },
    formatDetection: { email: false, telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable} ${serif.variable} ${display.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="grain min-h-dvh bg-bg font-sans text-fg antialiased">{children}</body>
    </html>
  );
}
