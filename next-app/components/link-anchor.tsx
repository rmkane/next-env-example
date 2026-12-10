"use client";

import Link from "next/link";
import type { LinkEntry } from "@/types/link";

interface LinkAnchorProps {
  entry: LinkEntry;
  /** Final link target, already resolved. */
  href: string;
}

/** How a link looks. Knows nothing about where API URLs come from. */
export function LinkAnchor({ entry, href }: LinkAnchorProps) {
  const content = (
    <>
      {entry.label} <code className="text-sm break-all opacity-60">{href}</code>
    </>
  );

  if (entry.api) {
    return (
      <a className="underline" href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return (
    <Link className="underline" href={href}>
      {content}
    </Link>
  );
}
