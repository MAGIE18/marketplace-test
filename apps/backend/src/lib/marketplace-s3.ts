import { S3Client } from "@aws-sdk/client-s3"

/**
 * S3 client for the thob-marketplace bucket (DO Spaces, blr1).
 * Shares the credentials/endpoint already configured for the file provider
 * (see medusa-config.ts and docs/storage-standard.md).
 */
let client: S3Client | undefined

export const MARKETPLACE_BUCKET = process.env.S3_BUCKET!

export function getMarketplaceS3(): S3Client {
  if (!client) {
    client = new S3Client({
      region: process.env.S3_REGION,
      endpoint: process.env.S3_ENDPOINT,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: false,
    })
  }
  return client
}

/** Immutable listing key root: marketplace/sellers/{sellerId}/listings/{listingId}/ */
export function listingRoot(sellerId: string, listingId: string): string {
  return `marketplace/sellers/${sellerId}/listings/${listingId}/`
}
