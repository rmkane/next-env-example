"use client";

import { useApiUrls } from "@/components/context/api-urls-provider";
import { LinkAnchor } from "@/components/link-anchor";
import { resolveHref } from "@/lib/links";
import type { LinkEntry } from "@/types/link";

interface ContextLinkItemProps {
  entry: LinkEntry;
}

export function ContextLinkItem({ entry }: ContextLinkItemProps) {
  const apiUrls = useApiUrls();

  return <LinkAnchor entry={entry} href={resolveHref(entry, apiUrls)} />;
}
