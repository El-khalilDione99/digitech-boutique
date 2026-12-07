import Link from "next/link";
import { categoryLabel } from "@/lib/catalog";
import type { PublicProduct } from "@/lib/data/shop";
import { formatFCFA } from "@/lib/format";
import { ProductImage } from "./product-image";

export function ProductCard({ product, eager = false }: { product: PublicProduct; eager?: boolean }) {
  const soldOut = product.stock <= 0;
  return (
    <article className="card flex flex-col gap-1.5 p-2.5">
      <Link href={`/produits/${product.slug}`} className="flex flex-1 flex-col gap-1.5 text-ink">
        <ProductImage src={product.images[0]} alt={product.name} eager={eager} className="aspect-square w-full rounded-lg" />
        <span className="text-xs font-bold tracking-wide text-brand uppercase">{categoryLabel(product.category)}</span>
        <span className="text-sm leading-snug font-semibold">{product.name}</span>
        <span className="mt-auto flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-brand">{formatFCFA(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-xs text-muted line-through">{formatFCFA(product.compareAtPrice)}</span>
          ) : null}
        </span>
      </Link>
      {soldOut ? (
        <span className="flex min-h-11 items-center justify-center rounded-xl bg-surface text-sm font-semibold text-muted">
          Bientôt disponible
        </span>
      ) : (
        <Link href={`/commander/${product.slug}`} className="btn-primary text-sm">
          Commander
        </Link>
      )}
    </article>
  );
}
