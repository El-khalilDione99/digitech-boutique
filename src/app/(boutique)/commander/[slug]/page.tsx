import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { getSettings, getVisibleProductBySlug } from "@/lib/data/shop";
import { formatFCFA } from "@/lib/format";
import { placeOrder } from "./actions";
import { OrderForm } from "./order-form";

export const metadata: Metadata = {
  title: "Finaliser la commande",
  robots: { index: false },
};

export default function OrderPage({ params }: PageProps<"/commander/[slug]">) {
  return (
    <main className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-4">
      <Suspense fallback={<div className="h-[60vh] animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Checkout params={params} />
      </Suspense>
    </main>
  );
}

async function Checkout({ params }: Pick<PageProps<"/commander/[slug]">, "params">) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getVisibleProductBySlug(slug), getSettings()]);
  if (!product) notFound();

  return (
    <>
      <div className="flex items-center gap-2">
        <Link href={`/produits/${product.slug}`} aria-label="Retour au produit" className="-ml-2 flex size-11 items-center justify-center text-brand">
          <BackIcon />
        </Link>
        <h1 className="font-display text-xl font-bold text-brand">Finaliser la commande</h1>
      </div>

      <div className="card flex items-center gap-3 p-3">
        <ProductImage src={product.images[0]} alt="" className="size-16 flex-none rounded-lg" />
        <div className="flex flex-col">
          <span className="text-sm font-semibold">{product.name}</span>
          <span className="font-bold text-brand">{formatFCFA(product.price)}</span>
        </div>
      </div>

      {product.stock <= 0 ? (
        <p className="rounded-xl bg-surface p-4 text-center font-semibold text-muted">
          Ce produit est en rupture de stock pour le moment.
        </p>
      ) : (
        <OrderForm
          action={placeOrder.bind(null, product.id)}
          unitPrice={product.price}
          maxQuantity={product.stock}
          fees={{ dakar: settings.deliveryFeeDakar, regions: settings.deliveryFeeRegions }}
        />
      )}
    </>
  );
}
