"use client";

import { LinkAnchor } from "@/components/link-anchor";
import { resolveHref } from "@/lib/links";
import type { ApiUrls } from "@/types/api";
import type { LinkEntry } from "@/types/link";

interface LinkItemProps {
  entry: LinkEntry;
  apiUrls: ApiUrls;
}

export function LinkItem({ entry, apiUrls }: LinkItemProps) {
  return <LinkAnchor entry={entry} href={resolveHref(entry, apiUrls)} />;
}
