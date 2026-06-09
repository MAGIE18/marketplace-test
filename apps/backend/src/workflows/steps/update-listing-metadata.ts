import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { IProductModuleService } from "@medusajs/framework/types"

type Input = {
  product_id: string
  s3_key: string // listing prefix, no version: marketplace/sellers/{sellerId}/listings/{listingId}
  version: number // published version number, stored as "v{n}"
}

/**
 * Pins the published storage location on the Medusa product:
 * metadata.s3Key + metadata.version per the LLD §Data model (ADR-T23-003).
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
      s3Key: product.metadata?.s3Key ?? null,
      version: product.metadata?.version ?? null,
    }

    const updated = await productModule.updateProducts(input.product_id, {
      metadata: {
        ...product.metadata,
        s3Key: input.s3_key,
        version: `v${input.version}`,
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
