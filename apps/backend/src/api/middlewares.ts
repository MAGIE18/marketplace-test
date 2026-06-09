import { defineMiddlewares } from "@medusajs/framework/http"
import { publishListingMiddlewares } from "./admin/listings/[id]/publish/middlewares"

export default defineMiddlewares({
  routes: [...publishListingMiddlewares],
})
