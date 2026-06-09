import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/**
 * GET /store/listings/:id/parts
 * Sub-SKUs of a whole listing (flat-SKU model, ADR-T23-003): published
 * products whose metadata.wholeListingId points at :id.
 * Read-only — query directly, no workflow needed.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: parts } = await query.graph({
    entity: "product",
    fields: ["id", "title", "handle", "metadata"],
    filters: {
      status: "published",
      metadata: { wholeListingId: req.params.id },
    } as Record<string, unknown>,
  })

  res.json({ parts })
}
