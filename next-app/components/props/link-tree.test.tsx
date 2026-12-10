import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LinkTree } from "@/components/props/link-tree";
import type { ApiUrls } from "@/types/api";
import type { LinkEntry } from "@/types/link";

const USERS = "https://users.example.com";
const BILLING = "https://billing.example.com";

function renderTree(entries: LinkEntry[], apiUrls: ApiUrls = { users: USERS, billing: BILLING }) {
  render(<LinkTree entries={entries} apiUrls={apiUrls} />);
}

function getLink(label: string) {
  return screen.getByRole("link", { name: new RegExp(label) });
}

afterEach(cleanup);

describe("LinkTree", () => {
  it("points each API link at its own host, in a new tab", () => {
    renderTree([
      { label: "Users", path: "/health", api: "users" },
      { label: "Billing", path: "/health", api: "billing" },
    ]);

    expect(getLink("Users").getAttribute("href")).toBe(`${USERS}/health`);
    expect(getLink("Billing").getAttribute("href")).toBe(`${BILLING}/health`);
    expect(getLink("Users").getAttribute("target")).toBe("_blank");
  });

  it("keeps links without an API same-host", () => {
    renderTree([{ label: "Docs", path: "/docs" }]);

    expect(getLink("Docs").getAttribute("href")).toBe("/docs");
    expect(getLink("Docs").getAttribute("target")).toBeNull();
  });

  it("resolves nested links at every level", () => {
    renderTree([
      {
        label: "Docs",
        path: "/docs",
        children: [
          {
            label: "Swagger",
            path: "/swagger",
            api: "users",
            children: [
              { label: "Schema", path: "/schema", api: "billing" },
              { label: "Guide", path: "/guide" },
            ],
          },
        ],
      },
    ]);

    expect(getLink("Docs").getAttribute("href")).toBe("/docs");
    expect(getLink("Swagger").getAttribute("href")).toBe(`${USERS}/swagger`);
    expect(getLink("Schema").getAttribute("href")).toBe(`${BILLING}/schema`);
    expect(getLink("Guide").getAttribute("href")).toBe("/guide");
  });

  it("drops any path in the API URL", () => {
    renderTree([{ label: "Users", path: "/health", api: "users" }], {
      users: `${USERS}/base`,
      billing: BILLING,
    });

    expect(getLink("Users").getAttribute("href")).toBe(`${USERS}/health`);
  });
});
