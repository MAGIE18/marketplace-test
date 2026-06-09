# Storage Standard — thob-marketplace

Authoritative rules for marketplace binary storage. Derived from **ADR-T23-001** (handbook:
targets/thob/T23-marketplace/decisions). If this doc and the ADR disagree, the ADR wins —
fix this doc.

## Bucket

- **Bucket:** `thob-marketplace` (DigitalOcean Spaces, region **blr1**,
  endpoint `https://blr1.digitaloceanspaces.com`)
- **Listing:** restricted (no public bucket listing)
- **Object versioning:** ON
- **CORS origins:** `https://*.thob.studio`, `http://localhost:3000`, `http://localhost:5173`
- **Lifecycle:** abort incomplete multipart uploads after 7 days
- **CDN:** `cdn-market.thob.studio`, 7-day edge TTL
- Access logs: deferred

## Key layout

```
marketplace/sellers/{sellerId}/listings/{listingId}/v{n}/source/...
marketplace/sellers/{sellerId}/listings/{listingId}/v{n}/preview/...
marketplace/sellers/{sellerId}/listings/{listingId}/v{n}/thumbnails/...
marketplace/sellers/{sellerId}/listings/{listingId}/v{n}/manifest.json
marketplace/sellers/{sellerId}/listings/{listingId}/listing.json   ← mutable pointer
```

- `v{n}` directories hold one published version of one listing.
- `manifest.json` describes the version's contents (files, hashes, sizes, inventory type).
- `listing.json` is the only mutable object per listing: a pointer to the current version
  plus lightweight listing metadata.

## Rules

1. **Published versions are IMMUTABLE.** Never overwrite anything under a published `v{n}`.
   Re-publishing a listing always writes `v{n+1}` and then updates `listing.json`.
2. **Publish-copy.** Uploads land in a staging location first; publishing copies objects
   into the final `v{n}` prefix (pipeline: MKT-006). Nothing is published in place.
3. **Presigned upload only.** Clients upload via presigned PUT URLs. Binary bytes never
   pass through the Medusa API (idea-018).
4. **Purchases pin to a version.** A purchase records `{listingId, n}` — later re-publishes
   never change what a buyer received.
5. **Reads go through the CDN.** Serve `cdn-market.thob.studio` URLs to clients; direct
   bucket URLs are for internal tooling only. Remember the 7-day TTL: immutable `v{n}` keys
   make cache invalidation a non-issue — another reason rule 1 is absolute.
