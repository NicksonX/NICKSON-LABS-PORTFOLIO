import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

/**
 * The CMS always renders in the dark theme, whatever a visitor chose on the
 * public site: this subtree re-declares the dark values.
 */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div data-theme="dark" className="min-h-dvh bg-bg text-fg">
      {children}
    </div>
  );
}
