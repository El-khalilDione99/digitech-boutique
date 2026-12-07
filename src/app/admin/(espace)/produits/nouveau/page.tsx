import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BackIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { saveProduct } from "../../../actions";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Nouveau produit" };

export default function NewProductPage() {
  return (
    <>
      <div className="flex items-center gap-2">
        <Link href="/admin/produits" aria-label="Retour aux produits" className="-ml-2 flex size-11 items-center justify-center text-brand">
          <BackIcon />
        </Link>
        <h1 className="font-display text-2xl font-bold">Nouveau produit</h1>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Guarded />
      </Suspense>
    </>
  );
}

async function Guarded() {
  await requireAdmin();
  return <ProductForm action={saveProduct.bind(null, null)} product={null} />;
}
