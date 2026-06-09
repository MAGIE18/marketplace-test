import Medusa from "@medusajs/js-sdk"

/**
 * Server-side Medusa SDK instance — use ONLY in loaders/actions (LLD §Storefront).
 * The SDK injects x-publishable-api-key on every store request; never call the
 * store API with raw fetch().
 */
export const sdk = new Medusa({
  baseUrl: process.env.MEDUSA_BACKEND_URL ?? "http://localhost:9000",
  publishableKey: process.env.MEDUSA_PUBLISHABLE_KEY,
})

/** Fields every listing surface needs; metadata carries the thob schema (docs/product-model.md). */
export const LISTING_FIELDS =
  "id,title,handle,description,thumbnail,metadata,*variants.calculated_price"
