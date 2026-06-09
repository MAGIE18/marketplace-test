import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { resolveNextVersionStep } from "./steps/resolve-next-version"
import { copyListingFilesStep } from "./steps/copy-listing-files"
import { writeManifestStep } from "./steps/write-manifest"
import { updateListingMetadataStep } from "./steps/update-listing-metadata"
import { listingRoot } from "../lib/marketplace-s3"

export type PublishListingInput = {
  product_id: string // Medusa product backing the listing
  seller_id: string
  source_bucket: string // builder project location (e.g. thob-alpha)
  source_prefix: string
}

/**
 * MKT-006 — publish-copy pipeline.
 * Freezes a builder project into the marketplace bucket as an immutable,
 * versioned listing (in-region blr1→blr1 server-side copy), then pins the
 * key + version on the product's metadata. Re-publishing creates v{n+1};
 * earlier versions are never modified (docs/storage-standard.md).
 */
export const publishListingWorkflow = createWorkflow(
  "publish-listing",
  function (input: PublishListingInput) {
    const versionInfo = resolveNextVersionStep(
      transform({ input }, ({ input }) => ({
        seller_id: input.seller_id,
        listing_id: input.product_id,
      }))
    )

    const copied = copyListingFilesStep(
      transform({ input, versionInfo }, ({ input, versionInfo }) => ({
        source_bucket: input.source_bucket,
        source_prefix: input.source_prefix,
        version_prefix: versionInfo.version_prefix,
      }))
    )

    const manifest = writeManifestStep(
      transform(
        { input, versionInfo, copied },
        ({ input, versionInfo, copied }) => ({
          seller_id: input.seller_id,
          listing_id: input.product_id,
          version: versionInfo.version,
          version_prefix: versionInfo.version_prefix,
          source_bucket: input.source_bucket,
          source_prefix: input.source_prefix,
          files: copied.files,
        })
      )
    )

    const metadata = updateListingMetadataStep(
      transform({ input, versionInfo }, ({ input, versionInfo }) => ({
        product_id: input.product_id,
        // LLD §Data model: s3Key is the listing prefix without trailing slash or version
        s3_key: listingRoot(input.seller_id, input.product_id).replace(/\/$/, ""),
        version: versionInfo.version,
      }))
    )

    return new WorkflowResponse(
      transform(
        { versionInfo, manifest, metadata },
        ({ versionInfo, manifest, metadata }) => ({
          version: versionInfo.version,
          version_prefix: versionInfo.version_prefix,
          manifest_key: manifest.manifest_key,
          manifest: manifest.manifest,
          product_metadata: metadata.metadata,
        })
      )
    )
  }
)
