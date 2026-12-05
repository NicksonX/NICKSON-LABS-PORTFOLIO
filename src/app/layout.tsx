import type { Metadata, Viewport } from "next";
import { Fira_Code, Fira_Sans } from "next/font/google";
import type { ReactNode } from "react";

import { getSiteUrl } from "@/lib/env";
import { getSiteContent } from "@/lib/data/public";
import { THEME_COLORS, THEME_SCRIPT } from "@/lib/theme";

import "./globals.css";

const sans = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans-family",
  display: "swap",
});

const mono = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-family",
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
  themeColor: THEME_COLORS.dark,
  // Both themes are supported; the active one is set by data-theme on <html>
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is changed by the inline script before paint, hence the warning suppression
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved light/dark choice before first paint (no flash) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-bg font-sans text-fg antialiased">{children}</body>
    </html>
  );
}
