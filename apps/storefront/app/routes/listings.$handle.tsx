import { Link } from "react-router";
import type { Route } from "./+types/listings.$handle";
import { sdk, LISTING_FIELDS } from "../lib/medusa.server";
import { getDefaultRegion } from "../lib/region.server";
import { formatPrice } from "../components/listing-card";

export function meta({ data }: Route.MetaArgs) {
  return [
    { title: `${data?.product.title ?? "Listing"} — market.thob.studio` },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const region = await getDefaultRegion();
  const { products } = await sdk.store.product.list({
    handle: params.handle,
    region_id: region.id,
    fields: LISTING_FIELDS,
    limit: 1,
  });
  const product = products[0];
  if (!product) {
    throw new Response("Listing not found", { status: 404 });
  }

  // Subs of this whole (flat-SKU model, docs/product-model.md) — custom route,
  // since the store products endpoint doesn't accept metadata filters
  const { parts: subs } = await sdk.client.fetch<{
    parts: { id: string; title: string; handle: string }[];
  }>(`/store/listings/${product.id}/parts`);

  return { product, subs, currencyCode: region.currency_code };
}

export default function Listing({ loaderData }: Route.ComponentProps) {
  const { product, subs, currencyCode } = loaderData;
  const meta = (product.metadata ?? {}) as unknown as Record<
    string,
    string | undefined
  >;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <nav className="text-sm text-neutral-600">
        <Link to="/" className="hover:text-neutral-300">
          all listings
        </Link>
        {meta.type && (
          <>
            <span className="mx-2">/</span>
            <Link to={`/?type=${meta.type}`} className="hover:text-neutral-300">
              {meta.type}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-neutral-400">{product.title}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 3D viewer slot — MKT-007 embeds the widget iframe here via metadata.projectId */}
        <div className="lg:col-span-7">
          <div
            id="viewer"
            className="flex aspect-video items-center justify-center rounded-lg bg-neutral-900 ring-1 ring-neutral-800"
          >
            <span className="text-sm font-medium text-neutral-700">
              3D viewer — MKT-007
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-sm border border-neutral-800 px-2.5 py-0.5 text-xs font-semibold text-neutral-400">
              {meta.type ?? "listing"}
            </span>
            {meta.version && (
              <span className="rounded-sm border border-neutral-800 px-2.5 py-0.5 text-xs font-semibold text-neutral-400">
                {meta.version}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold text-neutral-100">
            {product.title}
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            by <span className="text-neutral-400">thob</span>
          </p>

          <p className="mt-6 text-3xl font-bold text-neutral-100">
            {formatPrice(
              product.variants?.[0]?.calculated_price?.calculated_amount,
              currencyCode
            )}
          </p>

          <button
            type="button"
            disabled
            title="Cart lands with MKT-205"
            className="mt-4 h-10 w-full rounded-md bg-primary-500 px-8 text-sm font-semibold text-neutral-950 transition-colors hover:bg-primary-400 disabled:pointer-events-none disabled:opacity-50"
          >
            Add to cart
          </button>

          {product.description && (
            <p className="mt-6 text-sm leading-relaxed text-neutral-500">
              {product.description}
            </p>
          )}

          {subs.length > 0 && (
            <section className="mt-8">
              <h2 className="text-sm font-bold text-neutral-100">
                Parts of this listing
              </h2>
              <ul className="mt-3 space-y-2">
                {subs.map((s) => (
                  <li key={s.id}>
                    <Link
                      to={`/listings/${s.handle}`}
                      className="block rounded-md border border-neutral-800 px-4 py-3 text-sm font-medium text-neutral-300 transition-colors hover:border-neutral-600 hover:text-primary-400"
                    >
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {meta.wholeListingId && (
            <p className="mt-8 text-xs text-neutral-600">
              Part of a larger listing — sold and versioned independently
              (flat-SKU model).
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
