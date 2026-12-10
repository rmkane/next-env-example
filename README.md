# Next.js runtime environment example

A minimal Next.js app whose API links are configured **when the container starts**, not when the image is built. Build one image, then point it at a different API in each environment.

Next.js inlines `NEXT_PUBLIC_*` variables into the browser bundle during `next build`, which would tie each image to one API. This app uses an ordinary server-side variable, `EXTERNAL_API_URL`, instead.

## How it works

1. [`app/page.tsx`](next-app/app/page.tsx) calls `await connection()`, so its links render on each request rather than at build time.
2. [`config/env.ts`](next-app/config/env.ts) reads `EXTERNAL_API_URL`. It is server-only: importing it from a client component fails the build.
3. The page passes the URL as a prop to the client-side [`LinkTree`](next-app/components/link-tree.tsx).
4. [`LinkItem`](next-app/components/link-item.tsx) resolves entries marked `apiLink: true` against that URL. Other entries stay on the app's own host.

Links are listed in [`config/links.ts`](next-app/config/links.ts):

```ts
{ label: "Docs", path: "/docs" },                                // this app
{ label: "API health", path: "/actuator/health", apiLink: true } // EXTERNAL_API_URL
```

The URL is visible to anyone who views the page, so do not put secrets in it.

## Quick start

You need Node.js, pnpm, Docker and Make. Run `make` to list every command.

```sh
make install
make dev
```

Open <http://localhost:3000>. Each link shows where it points. No API is included, so the API links only load if something is running at `EXTERNAL_API_URL`.

## Try changing the variable

| Where | Command | API URL comes from |
| --- | --- | --- |
| Local | `make dev` | `next-app/.env` |
| Local | `EXTERNAL_API_URL=https://api.example.com make dev` | your shell |
| Dev container | `make docker-dev` | `next-app/.env` |
| Dev container | `EXTERNAL_API_URL=https://api.example.com make docker-dev` | your shell |
| Production container | `EXTERNAL_API_URL=https://api.example.com make docker-prod` | your shell only |

A real environment variable always wins over `.env`. `make dev` and `make docker-dev` create `next-app/.env` from [`.env.example`](next-app/.env.example) if it is missing. All of these use port 3000; stop containers with `make docker-down`.

Building the production image never needs the variable. Running it without one starts the container, but every page returns HTTP 500 and the log says `EXTERNAL_API_URL is not configured`.

To simulate a cluster, build once and inject the variable as a pod spec would:

```sh
make docker-build
docker run --rm -p 3000:3000 -e EXTERNAL_API_URL=https://api.example.com next-env-example:latest
```

Stop it and run it again with another URL: the links change with no rebuild.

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

- the same image serves two different API URLs, including in nested links
- internal links stay on the app's host
- the image has no `.env` file and the browser bundle has no reference to the variable
- without the variable, the app returns HTTP 500 and logs `EXTERNAL_API_URL is not configured`

## Contributing

Run `make install-hooks` once per clone. It sets git's `core.hooksPath` to [`.githooks/`](.githooks), so `make check` (lint, type check and unit tests) runs before each commit. Undo it with `git config --local --unset core.hooksPath`.

## Limitations

- Paths are root-relative, so any path in `EXTERNAL_API_URL` is dropped: `https://example.com/api` plus `/health` gives `https://example.com/health`.
- The API must be reachable from the **browser**. A Compose service name such as `http://api:8080` will not work.
