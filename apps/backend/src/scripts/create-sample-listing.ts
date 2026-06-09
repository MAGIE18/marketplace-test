import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

/**
 * MKT-005 — flat individual-SKU sample data (ADR-T23-003).
 * Creates the whole product ("Sample Shirt") and an attribute-option
 * ("French Collar") as their OWN products/SKUs, linked sub→whole via
 * metadata.wholeListingId. No variants matrix — one variant per product.
 *
 * Run: yarn medusa exec ./src/scripts/create-sample-listing.ts
 * Idempotent: skips products whose handle already exists.
 */
export default async function createSampleListing({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const salesChannelModule = container.resolve(Modules.SALES_CHANNEL)

  const [defaultChannel] = await salesChannelModule.listSalesChannels(
    { name: "Default Sales Channel" },
    { take: 1 }
  )

  const existing = async (handle: string) => {
    const { data } = await query.graph({
      entity: "product",
      fields: ["id", "handle", "metadata"],
      filters: { handle },
    })
    return data[0]
  }

  // 1. Whole product — the shirt itself is a SKU
  let shirtId: string
  const shirt = await existing("sample-shirt")
  if (shirt) {
    shirtId = shirt.id
    logger.info(`sample-shirt exists (${shirt.id}), skipping create`)
  } else {
    const { result } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: "Sample Shirt",
            handle: "sample-shirt",
            status: "published",
            description:
              "Whole-product sample for the flat individual-SKU model (ADR-T23-003).",
            options: [{ title: "Default", values: ["Default"] }],
            variants: [
              {
                title: "Sample Shirt",
                sku: "LISTING-SAMPLE-SHIRT",
                options: { Default: "Default" },
                prices: [{ amount: 49, currency_code: "eur" }], // seed default currency; real regions land in MKT-203
              },
            ],
            sales_channels: defaultChannel ? [{ id: defaultChannel.id }] : [],
            metadata: {
              type: "template", // one of the 5 inventory types (LLD §Data model)
            },
          },
        ],
      },
    })
    shirtId = result[0].id
    logger.info(`created whole product sample-shirt (${shirtId})`)
  }

  // 2. Attribute-option — the French collar is its own product/SKU,
  //    linked back to the whole via metadata.wholeListingId
  const collar = await existing("sample-french-collar")
  if (collar) {
    logger.info(`sample-french-collar exists (${collar.id}), skipping create`)
  } else {
    const { result } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: "French Collar",
            handle: "sample-french-collar",
            status: "published",
            description:
              "Attribute-option sample: an independently sellable, versionable part of Sample Shirt.",
            options: [{ title: "Default", values: ["Default"] }],
            variants: [
              {
                title: "French Collar",
                sku: "LISTING-SAMPLE-FRENCH-COLLAR",
                options: { Default: "Default" },
                prices: [{ amount: 9, currency_code: "eur" }],
              },
            ],
            sales_channels: defaultChannel ? [{ id: defaultChannel.id }] : [],
            metadata: {
              type: "component",
              wholeListingId: shirtId,
            },
          },
        ],
      },
    })
    logger.info(
      `created sub product sample-french-collar (${result[0].id}) → wholeListingId=${shirtId}`
    )
  }

  // 3. Verify the link round-trips
  const { data: subs } = await query.graph({
    entity: "product",
    fields: ["id", "title", "metadata"],
    filters: { handle: "sample-french-collar" },
  })
  logger.info(
    `verify: ${subs[0].title} metadata=${JSON.stringify(subs[0].metadata)}`
  )
}
