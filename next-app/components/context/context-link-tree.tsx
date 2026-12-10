"use client";

import { ContextLinkItem } from "@/components/context/context-link-item";
import type { LinkEntry } from "@/types/link";

interface ContextLinkTreeProps {
  entries: LinkEntry[];
}

/** Like LinkTree, but without the API URLs prop: ContextLinkItem reads them from context. */
export function ContextLinkTree({ entries }: ContextLinkTreeProps) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {entries.map((entry) => (
        <li key={entry.label} className="space-y-2">
          <ContextLinkItem entry={entry} />
          {entry.children && <ContextLinkTree entries={entry.children} />}
        </li>
      ))}
    </ul>
  );
}
