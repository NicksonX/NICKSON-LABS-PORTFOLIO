import type { Metadata } from "next";

import { DocumentsManager } from "@/components/admin/documents-manager";
import { PageHeader } from "@/components/admin/ui";
import { listDocuments } from "@/lib/data/admin";
import { HAS_STATIC_CV } from "@/lib/env";

export const metadata: Metadata = { title: "CV and documents" };

export default async function DocumentsPage() {
  const documents = await listDocuments();
  return (
    <>
      <PageHeader
        title="CV and documents"
        description="Upload, preview and replace your CV. The public Download CV link always points at the one marked Published."
      />
      <DocumentsManager documents={documents} staticFallback={HAS_STATIC_CV} />
    </>
  );
}
