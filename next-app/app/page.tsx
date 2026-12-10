import { Suspense } from "react";
import { connection } from "next/server";
import { ApiUrlsProvider } from "@/components/context/api-urls-provider";
import { ContextLinkTree } from "@/components/context/context-link-tree";
import { LinkTree } from "@/components/props/link-tree";
import { getApiUrls } from "@/config/env";
import { links } from "@/config/links";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-8">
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

  const apiUrls = getApiUrls();

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Using props</h2>
        <LinkTree entries={links} apiUrls={apiUrls} />
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Using context</h2>
        <ApiUrlsProvider urls={apiUrls}>
          <ContextLinkTree entries={links} />
        </ApiUrlsProvider>
      </section>
    </div>
  );
}
