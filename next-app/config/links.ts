import type { LinkEntry } from "@/types/link";

export const links: LinkEntry[] = [
  { label: "Home", path: "/" },
  {
    label: "Docs",
    path: "/docs",
    children: [
      {
        label: "Users API",
        path: "/swagger-ui/index.html",
        api: "users",
        children: [{ label: "OpenAPI JSON", path: "/v3/api-docs", api: "users" }],
      },
      {
        label: "Billing API",
        path: "/swagger-ui/index.html",
        api: "billing",
        children: [{ label: "OpenAPI JSON", path: "/v3/api-docs", api: "billing" }],
      },
    ],
  },
  { label: "Users health", path: "/actuator/health", api: "users" },
  { label: "Billing health", path: "/actuator/health", api: "billing" },
];
