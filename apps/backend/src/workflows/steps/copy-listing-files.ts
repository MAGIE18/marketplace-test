import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  CopyObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3"
import { getMarketplaceS3, MARKETPLACE_BUCKET } from "../../lib/marketplace-s3"

type Input = {
  source_bucket: string
  source_prefix: string
  version_prefix: string
}

export type CopiedFile = {
  key: string
  size: number
  etag?: string
}

/**
 * Server-side (in-region blr1→blr1) copy of a builder project into the
 * frozen version prefix: {version_prefix}source/<relative path>.
 * No bytes flow through the API (idea-018).
 *
 * Compensation deletes ONLY the keys this step wrote — earlier published
 * versions are never touched (docs/storage-standard.md).
 */
export const copyListingFilesStep = createStep(
  "copy-listing-files",
  async (input: Input) => {
    const s3 = getMarketplaceS3()
    const srcPrefix = input.source_prefix.endsWith("/")
      ? input.source_prefix
      : `${input.source_prefix}/`

    // Collect every object under the builder project prefix
    const sources: { key: string; size: number }[] = []
    let token: string | undefined
    do {
      const page = await s3.send(
        new ListObjectsV2Command({
          Bucket: input.source_bucket,
          Prefix: srcPrefix,
          ContinuationToken: token,
        })
      )
      for (const obj of page.Contents ?? []) {
        if (obj.Key && !obj.Key.endsWith("/")) {
          sources.push({ key: obj.Key, size: obj.Size ?? 0 })
        }
      }
      token = page.NextContinuationToken
    } while (token)

    if (!sources.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `No objects found at s3://${input.source_bucket}/${srcPrefix}`
      )
    }

    const copied: CopiedFile[] = []
    for (const src of sources) {
      const destKey = `${input.version_prefix}source/${src.key.slice(srcPrefix.length)}`
      const result = await s3.send(
        new CopyObjectCommand({
          Bucket: MARKETPLACE_BUCKET,
          Key: destKey,
          CopySource: `${input.source_bucket}/${encodeURIComponent(src.key).replace(/%2F/g, "/")}`,
        })
      )
      copied.push({
        key: destKey,
        size: src.size,
        etag: result.CopyObjectResult?.ETag?.replace(/"/g, ""),
      })
    }

    return new StepResponse(
      { files: copied },
      copied.map((f) => f.key) // compensation input: exactly what we wrote
    )
  },
  async (keys, _context) => {
    if (!keys?.length) return
    const s3 = getMarketplaceS3()
    for (let i = 0; i < keys.length; i += 1000) {
      await s3.send(
        new DeleteObjectsCommand({
          Bucket: MARKETPLACE_BUCKET,
          Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })) },
        })
      )
    }
  }
)
