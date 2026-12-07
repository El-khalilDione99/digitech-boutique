import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BackIcon } from "@/components/icons";
import { listProductChoices } from "@/lib/data/admin";
import { ManualOrderForm } from "./manual-order-form";

export const metadata: Metadata = { title: "Nouvelle commande" };

export default function NewOrderPage() {
  return (
    <>
      <div className="flex items-center gap-2">
        <Link href="/admin/commandes" aria-label="Retour aux commandes" className="-ml-2 flex size-11 items-center justify-center text-brand">
          <BackIcon />
        </Link>
        <h1 className="font-display text-2xl font-bold">Nouvelle commande</h1>
      </div>
      <p className="-mt-2 text-sm text-muted">Pour une commande reçue par téléphone, WhatsApp ou en boutique.</p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <FormLoader />
      </Suspense>
    </>
  );
}

async function FormLoader() {
  const products = await listProductChoices();
  if (products.length === 0) {
    return (
      <p className="card p-4 text-sm">
        Ajoutez d&apos;abord un produit.{" "}
        <Link href="/admin/produits/nouveau" className="font-semibold text-brand">
          Nouveau produit
        </Link>
      </p>
    );
  }
  return <ManualOrderForm products={products} />;
}
