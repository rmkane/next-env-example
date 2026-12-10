"use client";

import { LinkItem } from "@/components/props/link-item";
import type { ApiUrls } from "@/types/api";
import type { LinkEntry } from "@/types/link";

interface LinkTreeProps {
  entries: LinkEntry[];
  apiUrls: ApiUrls;
}

export function LinkTree({ entries, apiUrls }: LinkTreeProps) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {entries.map((entry) => (
        <li key={entry.label} className="space-y-2">
          <LinkItem entry={entry} apiUrls={apiUrls} />
          {entry.children && (
            <LinkTree entries={entry.children} apiUrls={apiUrls} />
          )}
        </li>
      ))}
    </ul>
  );
}
