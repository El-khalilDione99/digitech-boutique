import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductImage } from "@/components/product-image";
import { SubmitButton } from "@/components/submit-button";
import { categoryLabel } from "@/lib/catalog";
import { listAllProducts } from "@/lib/data/admin";
import { formatFCFA } from "@/lib/format";
import { deleteProduct, toggleProductVisibility } from "../../actions";

export const metadata: Metadata = { title: "Produits" };

export default function ProductsPage() {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold">Produits</h1>
        <Link href="/admin/produits/nouveau" className="btn-primary text-sm">
          + Nouveau produit
        </Link>
      </div>
      <p className="-mt-2 text-sm text-muted">« Cacher » retire un produit de la boutique sans le supprimer.</p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <ProductList />
      </Suspense>
    </>
  );
}

async function ProductList() {
  const products = await listAllProducts();
  if (products.length === 0) {
    return <p className="card p-6 text-center text-sm text-muted">Aucun produit pour l&apos;instant.</p>;
  }
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {products.map((p) => {
        const margin = p.price - p.costPrice;
        return (
          <article key={p.id} className="card flex flex-col gap-3 p-3">
            <div className="flex items-center gap-3">
              <ProductImage src={p.images[0]} alt="" className="size-14 flex-none rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col leading-snug">
                <strong className="text-sm">{p.name}</strong>
                <span className="text-[13px] text-muted">
                  {categoryLabel(p.category)} · {formatFCFA(p.price)} · marge {formatFCFA(margin)}
                </span>
                <span className={`text-[13px] font-semibold ${p.stock <= 2 ? "text-danger" : "text-muted"}`}>
                  Stock : {p.stock === 0 ? "rupture" : p.stock}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  p.visible ? "bg-brand-soft text-brand" : "bg-surface text-muted"
                }`}
              >
                {p.visible ? "Visible dans la boutique" : "Caché"}
              </span>
              <div className="flex flex-wrap gap-2">
                <form action={toggleProductVisibility}>
                  <input type="hidden" name="productId" value={p.id} />
                  <SubmitButton className="btn-ghost text-[13px]">{p.visible ? "Cacher" : "Afficher"}</SubmitButton>
                </form>
                <Link href={`/admin/produits/${p.id}`} className="btn-ghost text-[13px]">
                  Modifier
                </Link>
                <form action={deleteProduct}>
                  <input type="hidden" name="productId" value={p.id} />
                  <SubmitButton className="btn-danger text-[13px]" confirmLabel="Oui, supprimer" pendingLabel="…">
                    Supprimer
                  </SubmitButton>
                </form>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
