# Next.js runtime environment example

A minimal Next.js app whose API links are configured **when the container starts**, not when the image is built. Build one image, then point it at different APIs in each environment.

Next.js inlines `NEXT_PUBLIC_*` variables into the browser bundle during `next build`, which would tie each image to one environment. This app uses ordinary server-side variables instead, one per API:

| API | Variable |
| --- | --- |
| `users` | `USERS_API_URL` |
| `billing` | `BILLING_API_URL` |

## How it works

1. [`app/page.tsx`](next-app/app/page.tsx) calls `await connection()`, so its links render on each request rather than at build time.
2. [`config/env.ts`](next-app/config/env.ts) reads and checks the variables. It is server-only: importing it from a client component fails the build.
3. The page hands the URLs to two client-side link trees, shown side by side (see [Props or context](#props-or-context)).
4. [`resolveHref`](next-app/lib/links.ts) resolves entries that name an `api` against that API's URL. Other entries stay on the app's own host.

Links are listed in [`config/links.ts`](next-app/config/links.ts):

```ts
{ label: "Docs", path: "/docs" },                                    // this app
{ label: "Users health", path: "/actuator/health", api: "users" },   // USERS_API_URL
{ label: "Billing health", path: "/actuator/health", api: "billing" } // BILLING_API_URL
```

### Props or context

The browser cannot read the server's environment, so the server must hand the URLs over. The page shows two ways to do it, with identical links:

| | Props (left) | Context (right) |
| --- | --- | --- |
| Components | [`LinkTree`](next-app/components/props/link-tree.tsx), [`LinkItem`](next-app/components/props/link-item.tsx) | [`ContextLinkTree`](next-app/components/context/context-link-tree.tsx), [`ContextLinkItem`](next-app/components/context/context-link-item.tsx) |
| How the URLs travel | passed through every level | [`ApiUrlsProvider`](next-app/components/context/api-urls-provider.tsx) once, then `useApiUrls()` where needed |
| Good for | a few levels | deeply nested or scattered components |
| Trade-off | every level must accept the prop | fails if no provider is above it |

Every URL is visible to anyone who views the page, so do not include secrets or internal-only addresses.

### Add an API

For example, to add `orders`:

1. Add `"orders"` to `ApiName` in [`types/api.ts`](next-app/types/api.ts).
2. Add `orders: requireUrl("ORDERS_API_URL")` in [`config/env.ts`](next-app/config/env.ts). The type check fails until you do.
3. Add `ORDERS_API_URL` to [`.env.example`](next-app/.env.example), your own `next-app/.env`, [`compose.yaml`](compose.yaml) and [`compose.dev.yaml`](compose.dev.yaml).
4. Add it to [`scripts/verify.sh`](scripts/verify.sh) and to the test fixtures that list every API.
5. Use `api: "orders"` in [`config/links.ts`](next-app/config/links.ts).

The components do not change.

## Quick start

You need Node.js, pnpm, Docker and Make. On Windows, use WSL. Run `make` to list every command.

```sh
make install
make dev
```

Open <http://localhost:3000>. Each link shows where it points. No APIs are included, so their links only load if something is running at those URLs.

## Try changing the variables

| Command | Runs | URLs come from |
| --- | --- | --- |
| `make dev` | local dev server | your shell, else `next-app/.env` |
| `make start` | local production server | your shell, else `next-app/.env` |
| `make docker-dev` | dev container | your shell, else `next-app/.env` |
| `make docker-prod` | production container | your shell only |

To set them in your shell:

```sh
export USERS_API_URL=https://users.example.com
export BILLING_API_URL=https://billing.example.com
```

A real environment variable always wins over `.env`, one variable at a time, so you can override just one. `make dev`, `make start` and `make docker-dev` create `next-app/.env` from [`.env.example`](next-app/.env.example) if it is missing. All of these use port 3000; stop containers with `make docker-down`.

Building the production image never needs the variables. Running it without them starts the container, but every page returns HTTP 500 and the log names the first missing one, such as `USERS_API_URL is not configured`.

To simulate a cluster, build once and inject the variables as a pod spec would:

```sh
make docker-build
docker run --rm -p 3000:3000 \
  -e USERS_API_URL=https://users.example.com \
  -e BILLING_API_URL=https://billing.example.com \
  next-env-example:latest
```

Stop it and run it again with other URLs: the links change with no rebuild.

## Development and production containers

| | Development | Production |
| --- | --- | --- |
| Files | [`compose.dev.yaml`](compose.dev.yaml), [`Dockerfile.dev`](next-app/Dockerfile.dev) | [`compose.yaml`](compose.yaml), [`Dockerfile`](next-app/Dockerfile) |
| Source | mounted, with hot reload | built into the image |
| `.env` | read from the mounted source | never in the image |

## Test

Run the unit tests, which need no Docker:

```sh
make test
```

Test the production image end to end:

```sh
make verify
```

This builds the production image once and checks that:

- the same image serves two sets of API URLs, including in nested links
- internal links stay on the app's host
- the image has no `.env` file and the browser bundle has no reference to the variables
- if one variable is missing, the app returns HTTP 500 and logs which one

## Contributing

Run `make install-hooks` once per clone. It sets git's `core.hooksPath` to [`.githooks/`](.githooks), so `make check` (lint, type check and unit tests) runs before each commit. Undo it with `git config --local --unset core.hooksPath`.

## Limitations

- Paths are root-relative, so any path in an API URL is dropped: `https://example.com/api` plus `/health` gives `https://example.com/health`.
- Each API must be reachable from the **browser**. A Compose service name such as `http://api:8080` will not work.
