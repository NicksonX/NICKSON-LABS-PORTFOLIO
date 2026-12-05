import type { Metadata } from "next";

import { CollectionList } from "@/components/admin/collection-list";
import { TestimonialForm } from "@/components/admin/collection-forms";
import { PageHeader } from "@/components/admin/ui";
import { listTestimonials } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const [{ edit }, items] = await Promise.all([searchParams, listTestimonials()]);
  const editing = items.find((s) => s.id === edit) ?? null;

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Only real quotes from real clients. The section stays hidden on the site until one is published."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_460px]">
        <CollectionList
          collection="testimonials"
          basePath="/admin/testimonials"
          activeId={editing?.id}
          title="Testimonials"
          emptyTitle="No testimonials yet"
          emptyBody="When a client gives you a quote, add it here with their name and role."
          rows={items.map((x) => ({
            id: x.id,
            title: x.authorName,
            subtitle: x.quote,
            visible: x.isPublished,
          }))}
        />
        <div className="xl:sticky xl:top-6 xl:self-start">
          <TestimonialForm item={editing} />
        </div>
      </div>
    </>
  );
}
