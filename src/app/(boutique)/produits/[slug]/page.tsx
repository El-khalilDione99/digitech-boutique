import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/gallery";
import { CashIcon, CheckIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { categoryLabel } from "@/lib/catalog";
import { getVisibleProductBySlug, listRelatedProducts, type PublicProduct } from "@/lib/data/shop";
import { formatFCFA } from "@/lib/format";

/** Titre et image de partage : c'est ce que montre WhatsApp quand on colle le lien. */
export async function generateMetadata({ params }: PageProps<"/produits/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getVisibleProductBySlug(slug);
  if (!product) return { title: "Produit introuvable" };
  const description = `${formatFCFA(product.price)} · Paiement à la livraison partout au Sénégal.`;
  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.images[0] ? [product.images[0]] : undefined,
    },
  };
}

export default function ProductPage({ params }: PageProps<"/produits/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-[70vh] max-w-5xl animate-pulse bg-surface" aria-busy="true" />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/produits/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getVisibleProductBySlug(slug);
  if (!product) notFound();
  const soldOut = product.stock <= 0;

  return (
    <main className="mx-auto max-w-5xl md:grid md:grid-cols-2 md:gap-8 md:px-4 md:py-6">
      <div className="px-4 pt-3 md:px-0 md:pt-0">
        <Gallery images={product.images} alt={product.name} />
      </div>

      <div className="flex flex-col gap-4 p-4 md:p-0">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold tracking-wider text-brand uppercase">
            {product.tagline || categoryLabel(product.category)}
          </span>
          <h1 className="font-display text-[26px] leading-tight font-bold">{product.name}</h1>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-[28px] font-bold text-brand">{formatFCFA(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-muted line-through">{formatFCFA(product.compareAtPrice)}</span>
            ) : null}
          </div>
        </div>

        {product.benefits.length > 0 ? (
          <ul className="flex flex-col gap-2.5">
            {product.benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckIcon className="mt-0.5 flex-none text-brand" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {soldOut ? (
          <p className="rounded-xl bg-surface p-4 text-center font-semibold text-muted">
            Bientôt disponible. Revenez dans quelques jours.
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Link href={`/commander/${product.slug}`} className="btn-primary min-h-14 text-lg">
              Commander maintenant
            </Link>
            <p className="text-center text-sm text-muted">Vous payez à la réception. Aucune carte bancaire.</p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface p-3.5 text-center text-xs font-semibold">
          <div className="flex flex-col items-center gap-1.5">
            <TruckIcon className="text-brand" />
            Livraison partout au Sénégal
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <CashIcon className="text-brand" />
            Paiement à la livraison
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <ShieldIcon className="text-brand" />
            Produit neuf et garanti
          </div>
        </div>

        {product.description ? (
          <section className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-bold">Description</h2>
            <p className="whitespace-pre-line text-ink/90">{product.description}</p>
          </section>
        ) : null}

        <Suspense fallback={null}>
          <Related product={product} />
        </Suspense>
      </div>
    </main>
  );
}

async function Related({ product }: { product: PublicProduct }) {
  const related = await listRelatedProducts(product);
  if (related.length === 0) return null;
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="font-display text-xl font-bold">Vous aimerez aussi</h2>
      <div className="grid grid-cols-2 gap-2.5">
        {related.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <Link href="/" className="btn-outline">
        Voir tous les produits
      </Link>
    </section>
  );
}
