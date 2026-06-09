import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { IProductModuleService } from "@medusajs/framework/types"

type Input = {
  product_id: string
  listing_key: string // marketplace/sellers/{sellerId}/listings/{listingId}/
  version: number // pinned published version
}

/**
 * Pins the published storage location on the Medusa product:
 * metadata.listing_key + metadata.pinned_version (ADR-T23-003 metadata model).
 * Compensation restores the previous metadata values.
 */
export const updateListingMetadataStep = createStep(
  "update-listing-metadata",
  async (input: Input, { container }) => {
    const productModule = container.resolve<IProductModuleService>(
      Modules.PRODUCT
    )

    const product = await productModule.retrieveProduct(input.product_id)
    const previous = {
      listing_key: product.metadata?.listing_key ?? null,
      pinned_version: product.metadata?.pinned_version ?? null,
    }

    const updated = await productModule.updateProducts(input.product_id, {
      metadata: {
        ...product.metadata,
        listing_key: input.listing_key,
        pinned_version: input.version,
      },
    })

    return new StepResponse(
      { metadata: updated.metadata },
      { product_id: input.product_id, previous }
    )
  },
  async (comp, { container }) => {
    if (!comp) return
    const productModule = container.resolve<IProductModuleService>(
      Modules.PRODUCT
    )
    const product = await productModule.retrieveProduct(comp.product_id)
    await productModule.updateProducts(comp.product_id, {
      metadata: { ...product.metadata, ...comp.previous },
    })
  }
)
