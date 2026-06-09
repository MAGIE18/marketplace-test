import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { getMarketplaceS3, MARKETPLACE_BUCKET } from "../../lib/marketplace-s3"
import type { CopiedFile } from "./copy-listing-files"

type Input = {
  seller_id: string
  listing_id: string
  version: number
  version_prefix: string
  source_bucket: string
  source_prefix: string
  files: CopiedFile[]
}

/**
 * Writes {version_prefix}manifest.json describing the frozen version.
 * Compensation removes the manifest (the copy step's compensation
 * removes the files themselves).
 */
export const writeManifestStep = createStep(
  "write-manifest",
  async (input: Input) => {
    const s3 = getMarketplaceS3()
    const manifestKey = `${input.version_prefix}manifest.json`

    const manifest = {
      schema: "thob.marketplace.listing-manifest/v1",
      listing_id: input.listing_id,
      seller_id: input.seller_id,
      version: input.version,
      published_at: new Date().toISOString(),
      source: {
        bucket: input.source_bucket,
        prefix: input.source_prefix,
      },
      files: input.files,
      total_bytes: input.files.reduce((sum, f) => sum + f.size, 0),
    }

    await s3.send(
      new PutObjectCommand({
        Bucket: MARKETPLACE_BUCKET,
        Key: manifestKey,
        Body: JSON.stringify(manifest, null, 2),
        ContentType: "application/json",
      })
    )

    return new StepResponse({ manifest_key: manifestKey, manifest }, manifestKey)
  },
  async (manifestKey) => {
    if (!manifestKey) return
    const s3 = getMarketplaceS3()
    await s3.send(
      new DeleteObjectCommand({ Bucket: MARKETPLACE_BUCKET, Key: manifestKey })
    )
  }
)
