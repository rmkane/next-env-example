"use client";

import { LinkItem } from "@/components/link-item";
import type { LinkEntry } from "@/types/link";

interface LinkTreeProps {
  entries: LinkEntry[];
  apiBaseUrl: string;
}

export function LinkTree({ entries, apiBaseUrl }: LinkTreeProps) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {entries.map((entry) => (
        <li key={entry.path} className="space-y-2">
          <LinkItem entry={entry} apiBaseUrl={apiBaseUrl} />
          {entry.children && (
            <LinkTree entries={entry.children} apiBaseUrl={apiBaseUrl} />
          )}
        </li>
      ))}
    </ul>
  );
}
