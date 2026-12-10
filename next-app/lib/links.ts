import type { ApiUrls } from "@/types/api";
import type { LinkEntry } from "@/types/link";

/** API links resolve against their API's host; other links stay on this host. */
export function resolveHref(entry: LinkEntry, apiUrls: ApiUrls): string {
  if (!entry.api) {
    return entry.path;
  }

  return new URL(entry.path, apiUrls[entry.api]).href;
}
