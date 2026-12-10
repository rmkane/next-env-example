import Link from "next/link";

export default function DocsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 p-8">
      <h1 className="text-2xl font-semibold">Docs</h1>
      <p>An ordinary same-host page, reached through a link without apiLink.</p>
      <Link className="underline" href="/">
        Back home
      </Link>
    </main>
  );
}
