import "server-only";
import { isHttpUrl } from "@/lib/url";
import type { ApiUrls } from "@/types/api";

/** Read on every call so values come from the running server, not the build. */
export function getApiUrls(): ApiUrls {
  return {
    users: requireUrl("USERS_API_URL"),
    billing: requireUrl("BILLING_API_URL"),
  };
}

function requireUrl(name: string): string {
  const url = process.env[name];

  if (!url) {
    throw new Error(`${name} is not configured`);
  }

  if (!isHttpUrl(url)) {
    throw new Error(`${name} must be an http(s) URL: "${url}"`);
  }

  return url;
}
