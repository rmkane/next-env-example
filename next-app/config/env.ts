import "server-only";
import { isHttpUrl } from "@/lib/url";

/** Read on every call so the value comes from the running server, not the build. */
export function getExternalApiUrl(): string {
  const url = process.env.EXTERNAL_API_URL;

  if (!url) {
    throw new Error("EXTERNAL_API_URL is not configured");
  }

  if (!isHttpUrl(url)) {
    throw new Error(`EXTERNAL_API_URL must be an http(s) URL: "${url}"`);
  }

  return url;
}
