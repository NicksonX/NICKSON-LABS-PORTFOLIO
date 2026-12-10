import type { Metadata } from "next";

import { ContactSection } from "@/components/portfolio/contact-section";
import { getSiteContent } from "@/lib/data/public";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Caleb at NICKSON LABS about a freelance build, a full-time role, or a project that needs a developer.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { profile, settings } = await getSiteContent();
  return (
    <div className="pt-4">
      <ContactSection profile={profile} settings={settings} />
    </div>
  );
}
