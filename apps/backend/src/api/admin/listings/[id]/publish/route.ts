import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { publishListingWorkflow } from "../../../../../workflows/publish-listing"
import { PublishListingSchema } from "./middlewares"

/**
 * POST /admin/listings/:id/publish
 * Freezes a builder project into an immutable v{n} under the listing's
 * storage root and pins it on the product metadata (MKT-006).
 */
export async function POST(
  req: AuthenticatedMedusaRequest<PublishListingSchema>,
  res: MedusaResponse
) {
  const { id } = req.params
  const { seller_id, source_bucket, source_prefix } = req.validatedBody

  const { result } = await publishListingWorkflow(req.scope).run({
    input: {
      product_id: id,
      seller_id,
      source_bucket,
      source_prefix,
    },
  })

  res.status(200).json(result)
}
