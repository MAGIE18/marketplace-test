# Agent guide — thob/marketplace

Instructions for AI coding agents (Antigravity, Gemini CLI, Claude Code, etc.) working in this repo.

## Repo facts

- Turborepo: `apps/backend` (Medusa 2.15.5 + Postgres 16) and `apps/storefront` (React Router v7 + Tailwind v4 + `@medusajs/js-sdk`).
- **yarn only** (yarn 4, Node 22 — see `.nvmrc`). npm/pnpm lockfiles are rejected by CI.
- Workflow: branch `mkt-<nnn>-<slug>` → PR with `Closes #<n>` → squash-merge. See [CONTRIBUTING.md](CONTRIBUTING.md).
- Local dev: `docker compose up -d` (Postgres) → `cd apps/backend && yarn medusa db:migrate` (first run) → `yarn backend:dev` / `yarn storefront:dev` from the root.
- `.env` files live **inside each app** (`apps/backend/.env`, `apps/storefront/.env`) — templates: `.env.template` / `.env.example`. They are gitignored; never commit secrets.
- Storage rules: [docs/storage-standard.md](docs/storage-standard.md). Product model: [docs/product-model.md](docs/product-model.md). Storefront design: [docs/storefront-design.md](docs/storefront-design.md).
- The brand name "thob" is lowercase in all prose.

## Medusa skills (read before writing code)

Vendored from the official `medusa-dev` agent toolkit into `.agents/skills/medusa/`.
**Before implementing, read the relevant `SKILL.md` — and the reference files it points to — for the area you're touching:**

| Task | Read first |
|---|---|
| ANY backend work (modules, workflows, API routes, links, queries, auth) | [.agents/skills/medusa/building-with-medusa/SKILL.md](.agents/skills/medusa/building-with-medusa/SKILL.md) + its `reference/*.md` for your component |
| Storefront calling Medusa (SDK, loaders, custom routes) | [.agents/skills/medusa/building-storefronts/SKILL.md](.agents/skills/medusa/building-storefronts/SKILL.md) |
| Admin dashboard UI (widgets, pages, forms) | [.agents/skills/medusa/building-admin-dashboard-customizations/SKILL.md](.agents/skills/medusa/building-admin-dashboard-customizations/SKILL.md) |
| Internal admin-facing AI agents | [.agents/skills/medusa/creating-internal-agents/SKILL.md](.agents/skills/medusa/creating-internal-agents/SKILL.md) |
| Generate / run DB migrations | [.agents/skills/medusa/db-generate/SKILL.md](.agents/skills/medusa/db-generate/SKILL.md), [.agents/skills/medusa/db-migrate/SKILL.md](.agents/skills/medusa/db-migrate/SKILL.md) |
| Create an admin user | [.agents/skills/medusa/new-user/SKILL.md](.agents/skills/medusa/new-user/SKILL.md) |

Non-negotiable rules from those skills (they apply even if you skip the read):

- **Architecture:** Module → Workflow → API Route. ALL mutations go through workflows. Only GET/POST/DELETE (never PUT/PATCH).
- **Prices are stored as-is** (49.99 = 49.99, not cents). Never multiply/divide by 100.
- **Storefront:** always the JS SDK (`sdk.store.*` / `sdk.client.fetch`), never raw `fetch()`; pass plain objects as `body` (no `JSON.stringify`).
- The store API rejects `metadata` filters — cross-listing queries go through custom store routes (see `apps/backend/src/api/store/listings/[id]/parts/route.ts`).
- After implementing: run `yarn build` and fix errors before calling it done.

Note: the skills mention a "MedusaDocs MCP server" — it is behind a paid Medusa Cloud account; we don't use it. Rely on the skills + https://docs.medusajs.com.
