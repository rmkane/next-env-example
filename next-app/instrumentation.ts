import { getExternalApiUrl } from "@/config/env";

/**
 * Runs at server startup, not during the build. If this throws, Next.js logs the
 * error and answers every request with a 500 instead of rendering a broken page.
 */
export function register() {
  getExternalApiUrl();
}
