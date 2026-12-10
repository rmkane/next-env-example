export interface LinkEntry {
  label: string;
  /** Root-relative path, e.g. `/docs`. */
  path: string;
  /** Resolve `path` against EXTERNAL_API_URL instead of this app's host. */
  apiLink?: boolean;
  children?: LinkEntry[];
}
