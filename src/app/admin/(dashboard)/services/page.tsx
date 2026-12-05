import type { Metadata } from "next";

import { CollectionList } from "@/components/admin/collection-list";
import { ServiceForm } from "@/components/admin/collection-forms";
import { PageHeader } from "@/components/admin/ui";
import { ServiceIcon } from "@/components/ui/service-icon";
import { listServices } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const [{ edit }, services] = await Promise.all([searchParams, listServices()]);
  const editing = services.find((s) => s.id === edit) ?? null;

  return (
    <>
      <PageHeader title="Services" description="What you offer, in the order shown on the home page." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <CollectionList
          collection="services"
          basePath="/admin/services"
          activeId={editing?.id}
          title="All services"
          emptyTitle="No services yet"
          emptyBody="Add the services you offer. Hidden services are kept here but not shown on the site."
          rows={services.map((s) => ({
            id: s.id,
            title: s.title,
            subtitle: s.description,
            visible: s.isPublished,
            leading: (
              <span className="plate inline-flex size-8 shrink-0 items-center justify-center rounded-control border border-line text-fg-2">
                <ServiceIcon name={s.icon} className="size-4" />
              </span>
            ),
          }))}
        />
        <div className="xl:sticky xl:top-6 xl:self-start">
          <ServiceForm service={editing} />
        </div>
      </div>
    </>
  );
}
