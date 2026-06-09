import { sdk } from "./medusa.server"
import type { HttpTypes } from "@medusajs/types"

/**
 * Region context, scaffold edition: the seed's single region (EUR) until
 * MKT-203 lands real regions/currencies and post-M1 adds buyer region
 * selection (cookie/session — LLD §Storefront).
 */
let cached: HttpTypes.StoreRegion | undefined

export async function getDefaultRegion(): Promise<HttpTypes.StoreRegion> {
  if (!cached) {
    const { regions } = await sdk.store.region.list({ limit: 1 })
    if (!regions.length) {
      throw new Response("No region configured in Medusa", { status: 500 })
    }
    cached = regions[0]
  }
  return cached
}
