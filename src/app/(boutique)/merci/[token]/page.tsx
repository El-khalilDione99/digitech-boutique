import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckIcon } from "@/components/icons";
import { getOrderByToken, getSettings } from "@/lib/data/shop";
import { formatFCFA } from "@/lib/format";
import { displayPhone } from "@/lib/phone";

export const metadata: Metadata = {
  title: "Commande reçue",
  robots: { index: false },
};

export default function ThankYouPage({ params }: PageProps<"/merci/[token]">) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-5 px-5 py-8 text-center">
      <Suspense fallback={<div className="h-80 w-full animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Confirmation params={params} />
      </Suspense>
    </main>
  );
}

async function Confirmation({ params }: Pick<PageProps<"/merci/[token]">, "params">) {
  const { token } = await params;
  const [order, settings] = await Promise.all([getOrderByToken(token), getSettings()]);
  if (!order) notFound();

  return (
    <>
      <div className="flex size-20 items-center justify-center rounded-full bg-brand-soft text-brand">
        <CheckIcon size={40} />
      </div>
      <h1 className="font-display text-[28px] leading-tight font-bold">Merci, votre commande est bien reçue !</h1>
      <p className="text-muted">
        Nous vous appelons très vite pour confirmer l&apos;adresse et l&apos;heure de livraison. Gardez votre téléphone
        à portée de main.
      </p>

      <dl className="flex w-full flex-col gap-2 rounded-xl bg-surface p-4 text-left text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">N° de commande</dt>
          <dd className="font-bold">{order.id}</dd>
        </div>
        {order.items.map((item) => (
          <div key={item.productName} className="flex justify-between gap-3">
            <dt className="text-muted">Produit</dt>
            <dd className="text-right font-bold">
              {item.productName} × {item.quantity}
            </dd>
          </div>
        ))}
        <div className="flex justify-between gap-3">
          <dt className="text-muted">À payer à la livraison</dt>
          <dd className="font-bold text-brand">{formatFCFA(order.total)}</dd>
        </div>
      </dl>

      <Link href="/" className="btn-primary w-full">
        Continuer mes achats
      </Link>
      {settings.shopPhone ? (
        <p className="text-sm text-muted">
          Une question ? Appelez-nous au{" "}
          <a href={`tel:${settings.shopPhone}`} className="font-semibold text-brand">
            {displayPhone(settings.shopPhone)}
          </a>
        </p>
      ) : null}
    </>
  );
}
