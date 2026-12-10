import "server-only";

/** Read on every call so the value comes from the running server, not the build. */
export function getExternalApiUrl(): string {
  const url = process.env.EXTERNAL_API_URL;

  if (!url) {
    throw new Error("EXTERNAL_API_URL is not configured");
  }

  if (!URL.canParse(url)) {
    throw new Error(`EXTERNAL_API_URL is not a valid absolute URL: "${url}"`);
  }

  return url;
}
