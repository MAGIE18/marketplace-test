import { Link } from "react-router";
import type { HttpTypes } from "@medusajs/types";

export function formatPrice(
  amount: number | undefined | null,
  currency: string
) {
  if (amount == null) return "—";
  // Medusa stores prices as-is (49.99 = 49.99) — never divide by 100
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(
    amount
  );
}

/** FAB-style asset card: 16:9 thumbnail, title, seller, type badge + price. */
export function ListingCard({
  product,
  currencyCode,
}: {
  product: HttpTypes.StoreProduct;
  currencyCode: string;
}) {
  const type =
    typeof product.metadata?.type === "string" ? product.metadata.type : null;
  return (
    <Link
      to={`/listings/${product.handle}`}
      className="group block overflow-hidden rounded-lg ring-1 ring-neutral-800 transition hover:ring-neutral-600"
    >
      <div className="aspect-video overflow-hidden bg-neutral-900">
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold uppercase tracking-widest text-neutral-700">
            {type ?? "listing"}
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm font-semibold text-neutral-100 group-hover:text-primary-400">
          {product.title}
        </h3>
        <p className="mt-0.5 text-xs text-neutral-600">thob</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="rounded-sm border border-neutral-800 px-2.5 py-0.5 text-xs font-semibold text-neutral-400">
            {type ?? "listing"}
          </span>
          <span className="text-sm font-bold text-neutral-100">
            {formatPrice(
              product.variants?.[0]?.calculated_price?.calculated_amount,
              currencyCode
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
