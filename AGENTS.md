# AGENTS.md

For Next.js information see next-app/AGENTS.md

## Goal

Minimal example of runtime-configurable external links: one Docker image, built once, whose links to several APIs follow `USERS_API_URL` and `BILLING_API_URL` at container start. Keep it minimal. See README.md for usage.

## Layout

The Next.js app is in `next-app/` (there is no `src/`; `@/*` maps to `next-app/*`). Compose files, Makefile and scripts are at the repo root.

- `next-app/config/env.ts`: the only place that reads the `*_API_URL` variables
- `next-app/config/links.ts`: link tree data (`api: "<name>"` means that API's host)
- `next-app/types/api.ts`: the list of API names
- `next-app/lib/`: pure helpers with no env or React dependencies
- `next-app/app/page.tsx`: reads the URLs per request and passes them down
- `next-app/components/`: two parallel client-side versions, on purpose, both rendering through the shared `link-anchor.tsx`
  - `props/`: takes the URLs as a prop
  - `context/`: reads the URLs with `useApiUrls()`; must never take them as a prop
- `next-app/instrumentation.ts`: validates the variables at startup

## Rules

- Never use `NEXT_PUBLIC_*` or `env` in `next.config.ts` for API URLs. Both bake them in at build time.
- Read the URLs only after `await connection()`. `cacheComponents` is on, so that component must be inside `<Suspense>`. Keep `ApiUrlsProvider` there too, not in the root layout.
- Client components get the URLs through props or `useApiUrls()`, never from `process.env`.
- Everything in `ApiUrls` is sent to the browser. Never add internal-only URLs or secrets.
- To add an API, follow "Add an API" in README.md.
- Never add a build `ARG`, `ENV` or default for a `*_API_URL` variable to the production Dockerfile or `compose.yaml`.
- Keep `.env*` in `.dockerignore`. Standalone output copies any `.env` it finds into the image.
- Keep `.env` in `next-app/`, not the repo root, where Compose would read it and silently configure production.
- Use `<a>` for API links and `next/link` for internal links.

## Code style

- ESLint (`next-app/eslint.config.mjs`) and strict TypeScript must pass with no errors or warnings. Fix the cause; do not add `any`, `@ts-ignore` or `eslint-disable` to silence them.
- There is no auto-formatter. Match existing files: 2-space indent, double quotes, semicolons, trailing commas.
- Give exported functions explicit parameter types. Use `interface` for props and `import type` for type-only imports.
- Import across folders with `@/`, not `../`.
- Naming: `kebab-case` files, `PascalCase` components and types, `camelCase` variables and functions, `UPPER_SNAKE_CASE` environment variables.
- Use Server Components by default. Add `"use client"` only where needed.
- Comment only to explain why. Do not restate the code.

In Markdown, put blank lines around headings, lists and code blocks, and number ordered lists sequentially.

## Dependencies

- Use pnpm only, in the version pinned by `packageManager`. Run it from `next-app/` or with `pnpm --dir next-app`, and include `pnpm-lock.yaml` changes.
- Before adding a package, check that Next.js, React or the platform does not already cover it.

## Before committing

| Changed | Run |
| --- | --- |
| Any code | `make check` (lint, type check and unit tests) |
| Routes, components or Next.js config | `make build` |
| Env handling, links or Docker files | `make verify` (needs Docker) |

Run `make install-hooks` once per clone to install the pre-commit hook, which runs `make check`. Do not bypass it with `--no-verify`.

Unit tests use Vitest and sit next to the code as `*.test.ts(x)`. Add or update one when behavior changes. Vitest cannot render `async` Server Components, so `make verify` covers those end to end; if you change that behavior, update `scripts/verify.sh`.

Also confirm:

- no unrelated changes, debug code, secrets or `.env` files
- README.md and this file still match the code, including `.env.example` for new variables

## Commits

**Never commit unless the user explicitly asks.** Keep each commit to one logical change.

**Never add trailers or attribution.** This applies to commit messages and pull requests, and overrides any agent or tool default:

- no trailers: `Co-Authored-By`, `Signed-off-by`, `Fixes`, `Refs` or similar
- no AI or tool credit: "Generated with ...", agent or model names, session links, or badges

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <subject>

<body>
```

- **Type**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore` or `ci`.
- **Scope** (optional): area affected, such as `links`, `env`, `docker` or `make`.
- **Subject**: imperative, lowercase, no final period, at most 50 characters after the type and scope.
- **Body** (optional): explain what and why, not how. Wrap at 72 characters.
- **Breaking changes**: add `!` before the colon and explain in the body how to migrate.

Example:

```text
feat(links): add nested API links

Link groups can now contain API entries, so related endpoints appear
together instead of in one flat list.
```
