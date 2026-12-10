import { Suspense } from "react";
import { connection } from "next/server";
import { LinkTree } from "@/components/link-tree";
import { getExternalApiUrl } from "@/config/env";
import { links } from "@/config/links";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 p-8">
      <h1 className="text-2xl font-semibold">Runtime-configurable API links</h1>
      {/* cacheComponents requires request-time content to sit inside Suspense. */}
      <Suspense fallback={<p>Loading links…</p>}>
        <RuntimeLinks />
      </Suspense>
    </main>
  );
}

async function RuntimeLinks() {
  await connection(); // Everything below runs per request, never at build time.

  return <LinkTree entries={links} apiBaseUrl={getExternalApiUrl()} />;
}
