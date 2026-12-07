import Link from "next/link";
import { Suspense } from "react";
import { getSettings } from "@/lib/data/shop";
import { displayPhone } from "@/lib/phone";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="font-display text-lg font-bold text-brand">
            DigiT&apos;ech Business
          </Link>
          <Link href="/" className="py-2 text-sm font-semibold text-brand">
            Tous les produits
          </Link>
        </div>
      </header>
      <div className="bg-brand-soft px-3 py-2 text-center text-[13px] font-semibold text-brand">
        Paiement à la livraison · Livraison partout au Sénégal
      </div>
      <div className="flex-1">{children}</div>
      <footer className="mt-10 border-t border-line bg-page">
        <div className="mx-auto max-w-5xl px-4 py-6 text-center text-sm text-muted">
          <Suspense fallback={<p>DigiT&apos;ech Business</p>}>
            <FooterContact />
          </Suspense>
        </div>
      </footer>
    </>
  );
}

async function FooterContact() {
  const { shopPhone } = await getSettings();
  return (
    <p>
      DigiT&apos;ech Business · Électroménager livré au Sénégal
      {shopPhone ? (
        <>
          {" · "}
          <a href={`tel:${shopPhone}`} className="font-semibold text-brand">
            {displayPhone(shopPhone)}
          </a>
        </>
      ) : null}
    </p>
  );
}
