import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LinkTree } from "@/components/link-tree";
import type { LinkEntry } from "@/types/link";

const API = "https://api.example.com";

function renderTree(entries: LinkEntry[], apiBaseUrl = API) {
  render(<LinkTree entries={entries} apiBaseUrl={apiBaseUrl} />);
}

function getLink(label: string) {
  return screen.getByRole("link", { name: new RegExp(label) });
}

afterEach(cleanup);

describe("LinkTree", () => {
  it("points API links at the API host, in a new tab", () => {
    renderTree([{ label: "Health", path: "/health", apiLink: true }]);

    expect(getLink("Health").getAttribute("href")).toBe(`${API}/health`);
    expect(getLink("Health").getAttribute("target")).toBe("_blank");
  });

  it.each([undefined, false])("keeps links same-host when apiLink is %j", (apiLink) => {
    renderTree([{ label: "Docs", path: "/docs", apiLink }]);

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
            apiLink: true,
            children: [
              { label: "Schema", path: "/schema", apiLink: true },
              { label: "Guide", path: "/guide" },
            ],
          },
        ],
      },
    ]);

    expect(getLink("Docs").getAttribute("href")).toBe("/docs");
    expect(getLink("Swagger").getAttribute("href")).toBe(`${API}/swagger`);
    expect(getLink("Schema").getAttribute("href")).toBe(`${API}/schema`);
    expect(getLink("Guide").getAttribute("href")).toBe("/guide");
  });

  it("drops any path in the API URL", () => {
    renderTree([{ label: "Health", path: "/health", apiLink: true }], `${API}/base`);

    expect(getLink("Health").getAttribute("href")).toBe(`${API}/health`);
  });
});
