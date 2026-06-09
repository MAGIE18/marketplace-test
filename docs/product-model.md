# Product model — flat individual SKUs

Per [ADR-T23-003](https://git.bopconsultancy.com/thob/thob-handbook): the whole product (e.g. a shirt)
**and** each attribute-option (e.g. a French collar) are **each their own Medusa product/SKU**.
The whole↔sub relationship lives in `metadata` — not Medusa variants, not bundles.
Configurable composites ("build a shirt from parts", priced live) are a future layer, not M1.

## Why not variants

- Variant matrices explode combinatorially and can't sell an option standalone.
- A collar is an independently reusable, versionable, sellable asset — a first-class catalog citizen.

## Product `metadata` schema (LLD §Data model)

| Field | Example | Notes |
|---|---|---|
| `type` | `asset` \| `template` \| `material` \| `component` \| `registry` | one of the 5 inventory types |
| `s3Key` | `marketplace/sellers/s_12/listings/l_88` | listing storage prefix (no version) |
| `version` | `v1` | pinned published version (set by the publish pipeline, MKT-006) |
| `projectId` | `proj_abc` | builder project for the 3D widget (templates: real; standalone: generated preview-project, MKT-007) |
| `wholeListingId` | `prod_…` | on a sub-SKU only: links the attribute-option back to its whole product |

Each product carries exactly **one variant** (its SKU). Order line items snapshot
`{ listingId, version }` at purchase → version pinning.

## Sample data

`apps/backend/src/scripts/create-sample-listing.ts` creates the canonical pair:

- `sample-shirt` (`type: template`) — the whole
- `sample-french-collar` (`type: component`, `wholeListingId` → sample-shirt) — the sub

```sh
cd apps/backend && yarn medusa exec ./src/scripts/create-sample-listing.ts
```

Idempotent — re-running skips existing handles. Prices are seed-default EUR until MKT-203
lands real regions/currencies.

## Query patterns

- Subs of a whole: filter products by `metadata.wholeListingId = <whole product id>`.
- Whole of a sub: read the sub's `metadata.wholeListingId`, retrieve that product.
