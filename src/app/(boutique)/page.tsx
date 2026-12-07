import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { CATEGORIES, isCategory } from "@/lib/catalog";
import { listVisibleProducts } from "@/lib/data/shop";

export default function CataloguePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-bold">L&apos;électroménager pour toute la maison</h1>
        <p className="text-sm text-muted">Produits neufs et garantis. Vous payez à la livraison.</p>
      </div>
      <Suspense fallback={<CatalogueSkeleton />}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Catalogue({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const rawCategory = typeof params.categorie === "string" ? params.categorie : undefined;
  const category = rawCategory && isCategory(rawCategory) ? rawCategory : undefined;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const products = await listVisibleProducts({ category, q: q || undefined });

  const chip = (active: boolean) =>
    `inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-semibold ${
      active ? "bg-brand text-white" : "border border-field bg-white text-ink"
    }`;

  return (
    <>
      <form role="search" action="/" className="flex gap-2">
        {category ? <input type="hidden" name="categorie" value={category} /> : null}
        <label htmlFor="q" className="sr-only">
          Rechercher un produit
        </label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Rechercher un produit" className="field" />
        <button type="submit" className="btn-primary">
          OK
        </button>
      </form>

      <nav aria-label="Catégories" className="flex flex-wrap gap-2">
        <Link href={q ? `/?q=${encodeURIComponent(q)}` : "/"} className={chip(!category)}>
          Tout
        </Link>
        {CATEGORIES.map((c) => {
          const href = `/?categorie=${c.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
          return (
            <Link key={c.key} href={href} className={chip(category === c.key)}>
              {c.label}
            </Link>
          );
        })}
      </nav>

      {products.length === 0 ? (
        <p className="py-10 text-center text-muted">
          Aucun produit trouvé.{" "}
          <Link href="/" className="font-semibold text-brand">
            Voir tous les produits
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} eager={i < 4} />
          ))}
        </div>
      )}
    </>
  );
}

function CatalogueSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Chargement des produits">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card h-72 animate-pulse bg-surface" />
      ))}
    </div>
  );
}
