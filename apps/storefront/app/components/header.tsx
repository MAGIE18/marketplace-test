import { Link } from "react-router";

/**
 * FAB-style sticky header: wordmark · centered pill search · muted right nav.
 * Search is a visual placeholder until catalog search lands post-M1.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-900 bg-neutral-950/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="shrink-0 text-base font-bold tracking-tight">
          <span className="text-primary-500">market</span>
          <span className="text-neutral-100">.thob.studio</span>
        </Link>

        <div className="hidden flex-1 justify-center sm:flex">
          <input
            type="search"
            placeholder="Search templates, assets, materials…"
            disabled
            title="Search lands post-M1"
            className="h-9 w-full max-w-md rounded-full border border-neutral-800 bg-neutral-900 px-4 text-sm text-neutral-300 placeholder:text-neutral-600 focus:border-neutral-600 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>

        <nav className="ml-auto flex shrink-0 items-center gap-4 text-sm font-medium text-neutral-500">
          <span title="Seller portal lands later (T23 phase 2)">sell</span>
          <span
            className="rounded-md border border-neutral-800 px-3 py-1.5"
            title="Auth lands post-M1"
          >
            sign in
          </span>
        </nav>
      </div>
    </header>
  );
}

const TYPES = ["template", "asset", "component", "material", "registry"];

/** Horizontally scrollable category chips (FAB-style), driven by ?type=. */
export function TypeChips({ active }: { active?: string }) {
  return (
    <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
      <Chip to="/" label="All" active={!active} />
      {TYPES.map((t) => (
        <Chip key={t} to={`/?type=${t}`} label={t} active={active === t} />
      ))}
    </div>
  );
}

function Chip({
  to,
  label,
  active,
}: {
  to: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      preventScrollReset
      className={
        active
          ? "shrink-0 rounded-full bg-neutral-100 px-4 py-1.5 text-sm font-semibold text-neutral-950"
          : "shrink-0 rounded-full border border-neutral-800 px-4 py-1.5 text-sm font-medium text-neutral-400 transition-colors hover:border-neutral-500 hover:text-neutral-200"
      }
    >
      {label}
    </Link>
  );
}
