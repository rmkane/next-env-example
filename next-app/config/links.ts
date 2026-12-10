import type { LinkEntry } from "@/types/link";

export const links: LinkEntry[] = [
  { label: "Home", path: "/" },
  {
    label: "Docs",
    path: "/docs",
    children: [
      {
        label: "Swagger UI",
        path: "/swagger-ui/index.html",
        apiLink: true,
        children: [
          { label: "OpenAPI JSON", path: "/v3/api-docs", apiLink: true },
        ],
      },
    ],
  },
  { label: "API health", path: "/actuator/health", apiLink: true },
];
