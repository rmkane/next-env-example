import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiUrlsProvider } from "@/components/context/api-urls-provider";
import { ContextLinkTree } from "@/components/context/context-link-tree";
import type { ApiUrls } from "@/types/api";
import type { LinkEntry } from "@/types/link";

const apiUrls: ApiUrls = {
  users: "https://users.example.com",
  billing: "https://billing.example.com",
};

const entries: LinkEntry[] = [
  {
    label: "Docs",
    path: "/docs",
    children: [
      { label: "Users", path: "/swagger", api: "users" },
      { label: "Billing", path: "/swagger", api: "billing" },
    ],
  },
];

function getHref(label: string) {
  return screen.getByRole("link", { name: new RegExp(label) }).getAttribute("href");
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ContextLinkTree", () => {
  it("resolves nested links for each API from the provider", () => {
    render(
      <ApiUrlsProvider urls={apiUrls}>
        <ContextLinkTree entries={entries} />
      </ApiUrlsProvider>,
    );

    expect(getHref("Docs")).toBe("/docs");
    expect(getHref("Users")).toBe("https://users.example.com/swagger");
    expect(getHref("Billing")).toBe("https://billing.example.com/swagger");
  });

  it("throws a clear error without a provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // React logs the throw.

    expect(() => render(<ContextLinkTree entries={entries} />)).toThrow(
      "useApiUrls must be used inside ApiUrlsProvider",
    );
  });
});
