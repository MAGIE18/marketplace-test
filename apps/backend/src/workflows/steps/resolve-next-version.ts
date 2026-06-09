import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { ListObjectsV2Command } from "@aws-sdk/client-s3"
import {
  getMarketplaceS3,
  listingRoot,
  MARKETPLACE_BUCKET,
} from "../../lib/marketplace-s3"

type Input = {
  seller_id: string
  listing_id: string
}

/**
 * Read-only: lists existing v{n}/ prefixes under the listing root and
 * returns the next version number. First publish => 1.
 * Published versions are immutable — we only ever add a new v{n}/.
 */
export const resolveNextVersionStep = createStep(
  "resolve-next-version",
  async (input: Input) => {
    const s3 = getMarketplaceS3()
    const root = listingRoot(input.seller_id, input.listing_id)

    let maxVersion = 0
    let token: string | undefined
    do {
      const page = await s3.send(
        new ListObjectsV2Command({
          Bucket: MARKETPLACE_BUCKET,
          Prefix: root,
          Delimiter: "/",
          ContinuationToken: token,
        })
      )
      for (const cp of page.CommonPrefixes ?? []) {
        const m = cp.Prefix?.slice(root.length).match(/^v(\d+)\/$/)
        if (m) {
          maxVersion = Math.max(maxVersion, parseInt(m[1], 10))
        }
      }
      token = page.NextContinuationToken
    } while (token)

    const version = maxVersion + 1
    return new StepResponse({
      version,
      version_prefix: `${root}v${version}/`,
    })
  }
)
