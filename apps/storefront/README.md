# @thob/storefront

market.thob.studio storefront — React Router v7 (framework mode, SSR) + Tailwind v4,
consuming Medusa via `@medusajs/js-sdk` (ADR-T23-004).

## Conventions (read before adding routes)

- **Data fetching in `loader`s, mutations in `action`s** — server-side, via the SDK
  instance in `app/lib/medusa.server.ts`. Never call the Medusa API with raw `fetch()`:
  store routes need the `x-publishable-api-key` header the SDK injects.
- **Built-in endpoints:** use SDK methods (`sdk.store.product.list(...)`).
  **Custom endpoints:** use `sdk.client.fetch("/store/...")` — pass plain objects as
  `body`, never `JSON.stringify`.
- **Prices are stored as-is** (49.99 = 49.99) — format with `Intl.NumberFormat`,
  never divide by 100.
- **Region:** `app/lib/region.server.ts` pins the seed region until MKT-203 lands
  real regions and post-M1 adds buyer region selection.
- The listing route reserves `#viewer` for the 3D widget embed (MKT-007).

## Routes

- `/` — listings index
- `/listings/:handle` — listing detail; fetches sub-SKUs from the custom
  backend route `GET /store/listings/:id/parts` (flat-SKU model, ADR-T23-003)

## Dev

```sh
cp .env.example .env   # set MEDUSA_PUBLISHABLE_KEY (admin → Settings → Publishable API Keys)
yarn storefront:dev    # from repo root; backend must be running on :9000
```
