import type { ApiName } from "@/types/api";

export interface LinkEntry {
  label: string;
  /** Root-relative path, e.g. `/docs`. */
  path: string;
  /** API whose host `path` belongs to. Omit for a link within this app. */
  api?: ApiName;
  children?: LinkEntry[];
}
