# marketplace

**market.thob.studio** — internal-first marketplace for thob's 3D-commerce building blocks (T23).

## What

An internal "app store / warehouse" for the five thob inventory types:

1. Builder templates
2. Assets
3. Registry / extensions
4. Builder components
5. Materials / textures

Three personas: **Merchant**, **Creator**, **Developer**. Build once, use everywhere.
Internal-first; an external creator/buyer ecosystem is a future phase.

## Why

thob's building blocks today live scattered across repos and buckets. The marketplace gives them
a catalog (Medusa.js + Postgres), immutable versioned storage (S3 `thob-marketplace`, DO Spaces blr1,
CDN `cdn-market.thob.studio`), and a storefront (React Router v7 + Tailwind). See the T23 handbook
target and ADR-T23-001..005 for the locked architecture.

## Stack

- **Catalog:** Medusa.js + Postgres, self-hosted on DOKS (ADR-T23-002)
- **Binaries:** S3 `thob-marketplace` via presigned upload — no bytes through the API (ADR-T23-001, idea-018)
- **Product model:** flat individual SKUs; whole↔sub linked via `metadata.wholeListingId` (ADR-T23-003)
- **Storefront:** React Router v7 (framework/SSR mode) + Tailwind + `@medusajs/js-sdk` (ADR-T23-004)

## Repo layout

Turborepo (the layout `create-medusa-app` ships):

```
├── docker-compose.yml   # local Postgres 16
├── turbo.json
└── apps/
    ├── backend/         # Medusa server (@thob/backend)
    └── storefront/      # React Router v7 + Tailwind storefront (@thob/storefront)
```

## Local dev quickstart

```sh
# prerequisites: Node 22 (see .nvmrc), yarn 4, Docker (for Postgres)
git clone https://git.bopconsultancy.com/thob/marketplace.git
cd marketplace
yarn install
docker compose up -d             # postgres on localhost:5432 (medusa/medusa, db: marketplace)
cd apps/backend && yarn medusa db:migrate && cd ../..   # first run only
yarn backend:dev                 # admin at http://localhost:9000/app
```

First run: create yourself an admin user —
`cd apps/backend && yarn medusa user -e you@consultbop.com -p <password>`.

**Package manager: yarn only.** npm/pnpm lockfiles are rejected by CI.

## Repo standards

- [CONTRIBUTING.md](CONTRIBUTING.md) — branch-per-issue → PR → squash-merge → close
- [docs/storage-standard.md](docs/storage-standard.md) — S3 key layout, immutable versions, CDN rules
- CI: Drone (`.drone.yml`, `type: digitalocean`)

## Tracking

Milestone **M1 — Marketplace Foundations** on Gitea (`thob/marketplace`), issues MKT-001..007 (ENG),
MKT-101..107 (PRODUCT), MKT-201..206 (DEV).
