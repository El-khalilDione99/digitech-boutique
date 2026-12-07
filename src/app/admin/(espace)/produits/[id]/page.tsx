import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackIcon } from "@/components/icons";
import { getProductForAdmin } from "@/lib/data/admin";
import { saveProduct } from "../../../actions";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Modifier le produit" };

export default function EditProductPage({ params }: PageProps<"/admin/produits/[id]">) {
  return (
    <>
      <div className="flex items-center gap-2">
        <Link href="/admin/produits" aria-label="Retour aux produits" className="-ml-2 flex size-11 items-center justify-center text-brand">
          <BackIcon />
        </Link>
        <h1 className="font-display text-2xl font-bold">Modifier le produit</h1>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Editor params={params} />
      </Suspense>
    </>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/produits/[id]">, "params">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const product = await getProductForAdmin(id);
  if (!product) notFound();
  return (
    <>
      <Link href={`/produits/${product.slug}`} target="_blank" className="-mt-2 text-sm font-semibold text-brand">
        Voir la page dans la boutique (lien à mettre dans vos pubs)
      </Link>
      <ProductForm action={saveProduct.bind(null, product.id)} product={product} />
    </>
  );
}
