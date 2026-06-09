# Storefront design — market.thob.studio

**Reference:** [FAB](https://fab.com) (Epic Games' asset marketplace) — imitate the browse/detail
patterns, slightly adapted. **Design system:** thob.studio (thob-site) tokens — not a new theme.

## Tokens (from thob-site `app.css`)

| Token | Value | Use |
|---|---|---|
| `--font-sans` | Nunito, Inter fallback (Google Fonts) | everything |
| `primary-500` | `#ee6d11` thob orange | CTAs, active states, hover accents |
| `primary-400` | `#f28d45` | CTA hover, link hover |
| `neutral-950` | `#020203` | page background (dark-only, like thob.studio) |
| `neutral-900` | `#161618` | cards, inputs, surfaces |
| `neutral-800` | `#3d3d42` | borders, dividers |
| `neutral-100/300/500/600` | — | headings / body / muted / faint |

Headings: `text-neutral-100 font-bold tracking-tight` (marketplace scale, NOT the landing-page
60px scale). Buttons: `rounded-md h-9/h-10 font-medium`, primary = orange bg + `text-neutral-950`.
Badges: `rounded-sm border px-2.5 py-0.5 text-xs font-semibold`, outline = `border-neutral-800
text-neutral-300`.

## Layout (FAB imitation)

- **Header (sticky):** wordmark `market` in orange + `.thob.studio` muted · centered pill search
  (`bg-neutral-900`, `border-neutral-800`, rounded-full) · right: muted placeholder nav.
- **Category chips row:** horizontally scrollable pills under the header — All + the 5 inventory
  types (template, asset, component, material, registry). Active chip = filled neutral-100.
- **Browse grid:** dense 2/3/4-col cards. Card = 16:9 thumbnail (`bg-neutral-900` fallback),
  `rounded-lg`, `ring-1 ring-neutral-800`; hover: ring lightens + thumbnail `scale-105`.
  Body: title (semibold, 1-line clamp), seller muted, bottom row type badge + bold price.
- **Listing detail:** breadcrumb · two-col 5/7: left 16:9 viewer surface (`#viewer`, MKT-007
  embeds the widget iframe); right rail: type/version badges, h1, seller, price, orange
  **Add to cart** CTA (disabled until MKT-205 cart), description, "Parts of this listing"
  mini-cards, part-of-whole backlink.
- **Footer:** thin `border-neutral-900` top border, muted single line.

## Rules

- Dark-only (no `prefers-color-scheme` switching) — matches thob.studio.
- "thob" lowercase everywhere in copy.
- Type chips filter in the loader for now (tiny catalog); move to a custom store route
  when the catalog grows (same pattern as `/store/listings/:id/parts`).
- No new UI deps for the scaffold — plain Tailwind classes mirroring thob-site's
  tailwind-variants recipes; adopt `tailwind-variants` when components multiply.
