import Link from "next/link";
import type { ReactNode } from "react";

import { CollectionRowActions } from "@/components/admin/actions";
import { EmptyState, Panel, StatusPill } from "@/components/admin/ui";
import type { CollectionKey } from "@/lib/actions/collections";
import { cn } from "@/lib/utils";

export interface CollectionRow {
  id: string;
  title: string;
  subtitle?: ReactNode;
  visible: boolean;
  leading?: ReactNode;
}

/** Ordered list with show/hide, reorder, edit and delete for one collection. */
export function CollectionList({
  collection,
  rows,
  basePath,
  activeId,
  title,
  description,
  emptyTitle,
  emptyBody,
  hiddenLabel = "Hidden",
}: {
  collection: CollectionKey;
  rows: CollectionRow[];
  basePath: string;
  activeId?: string;
  title: string;
  description?: ReactNode;
  emptyTitle: string;
  emptyBody?: ReactNode;
  hiddenLabel?: string;
}) {
  return (
    <Panel title={title} description={description}>
      {rows.length === 0 ? (
        <EmptyState title={emptyTitle}>{emptyBody}</EmptyState>
      ) : (
        <ul className="-my-1 flex flex-col gap-1">
          {rows.map((row, i) => (
            <li
              key={row.id}
              className={cn(
                "flex items-center gap-3 rounded-control px-2 py-1.5 transition-colors duration-150 ease-soft",
                row.id === activeId ? "bg-raised-2 shadow-[0_0_0_1px_rgb(192_192_192/0.16)]" : "hover:bg-raised",
              )}
            >
              {row.leading}
              <Link href={`${basePath}?edit=${row.id}`} className="min-w-0 flex-1 py-1">
                <span className={cn("block truncate text-sm", row.visible ? "text-fg" : "text-fg-3")}>{row.title}</span>
                {row.subtitle && <span className="block truncate text-label text-fg-3">{row.subtitle}</span>}
              </Link>
              {!row.visible && <StatusPill tone="draft">{hiddenLabel}</StatusPill>}
              <CollectionRowActions
                collection={collection}
                id={row.id}
                name={row.title}
                visible={row.visible}
                isFirst={i === 0}
                isLast={i === rows.length - 1}
              />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
