"use client";

import Link from "next/link";
import type { LinkEntry } from "@/types/link";

interface LinkItemProps {
  entry: LinkEntry;
  apiBaseUrl: string;
}

export function LinkItem({ entry, apiBaseUrl }: LinkItemProps) {
  if (entry.apiLink) {
    const href = new URL(entry.path, apiBaseUrl).href;

    return (
      <a className="underline" href={href} target="_blank" rel="noopener noreferrer">
        {entry.label} <code className="text-sm opacity-60">{href}</code>
      </a>
    );
  }

  return (
    <Link className="underline" href={entry.path}>
      {entry.label} <code className="text-sm opacity-60">{entry.path}</code>
    </Link>
  );
}
