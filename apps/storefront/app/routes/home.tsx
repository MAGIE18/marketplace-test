import type { Route } from "./+types/home";
import { sdk, LISTING_FIELDS } from "../lib/medusa.server";
import { getDefaultRegion } from "../lib/region.server";
import { TypeChips } from "../components/header";
import { ListingCard } from "../components/listing-card";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "market.thob.studio" },
    {
      name: "description",
      content: "thob marketplace — 3D-commerce building blocks",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const type = new URL(request.url).searchParams.get("type") ?? undefined;
  const region = await getDefaultRegion();
  const { products } = await sdk.store.product.list({
    region_id: region.id,
    fields: LISTING_FIELDS,
    limit: 100,
  });
  // Loader-side type filter — fine while the catalog is tiny; becomes a custom
  // store route (like /store/listings/:id/parts) when it grows.
  const filtered = type
    ? products.filter((p) => p.metadata?.type === type)
    : products;
  return { products: filtered, type, currencyCode: region.currency_code };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products, type, currencyCode } = loaderData;
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <TypeChips active={type} />

      <div className="mt-6 flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-neutral-100">
          {type ? `${type}s` : "Discover building blocks"}
        </h1>
        <span className="text-sm text-neutral-600">
          {products.length} {products.length === 1 ? "listing" : "listings"}
        </span>
      </div>

      {products.length === 0 ? (
        <p className="mt-12 text-sm text-neutral-500">
          Nothing published under this type yet.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p.id}>
              <ListingCard product={p} currencyCode={currencyCode} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
