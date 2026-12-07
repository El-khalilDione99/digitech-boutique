"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Tableau de bord", short: "Accueil" },
  { href: "/admin/commandes", label: "Commandes", short: "Commandes" },
  { href: "/admin/produits", label: "Produits", short: "Produits" },
  { href: "/admin/depenses", label: "Dépenses", short: "Dépenses" },
  { href: "/admin/reglages", label: "Réglages", short: "Réglages" },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

type Variant = { variant: "top" | "bottom" };

/** Lit l'adresse courante pour surligner l'onglet actif. */
export function AdminNav({ variant }: Variant) {
  return <AdminNavView variant={variant} pathname={usePathname()} />;
}

/**
 * Barre du haut sur ordinateur, barre fixe du bas sur téléphone (à portée de pouce).
 * Sans `pathname` (pendant le chargement), aucun onglet n'est surligné.
 */
export function AdminNavView({ variant, pathname }: Variant & { pathname: string }) {

  if (variant === "top") {
    return (
      <nav aria-label="Administration" className="mx-auto hidden max-w-5xl gap-1 px-4 md:flex">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(pathname, l.href) ? "page" : undefined}
            className={`border-b-[3px] px-3 py-2.5 text-sm font-semibold ${
              isActive(pathname, l.href) ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Administration"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={isActive(pathname, l.href) ? "page" : undefined}
          className={`border-t-[3px] px-1 py-3 text-center text-[11px] font-semibold ${
            isActive(pathname, l.href) ? "border-brand text-brand" : "border-transparent text-muted"
          }`}
        >
          {l.short}
        </Link>
      ))}
    </nav>
  );
}
