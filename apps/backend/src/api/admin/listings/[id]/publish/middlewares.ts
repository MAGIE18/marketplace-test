import { MiddlewareRoute, validateAndTransformBody } from "@medusajs/framework"
import { z } from "zod"

export const PublishListingSchema = z.object({
  seller_id: z.string().min(1),
  source_bucket: z.string().min(1),
  source_prefix: z.string().min(1),
})

export type PublishListingSchema = z.infer<typeof PublishListingSchema>

export const publishListingMiddlewares: MiddlewareRoute[] = [
  {
    matcher: "/admin/listings/:id/publish",
    method: "POST",
    middlewares: [validateAndTransformBody(PublishListingSchema)],
  },
]
