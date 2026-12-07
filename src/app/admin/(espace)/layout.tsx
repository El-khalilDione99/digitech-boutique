import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavView } from "./admin-nav";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s – Admin DigiT'ech" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col bg-page pb-16 md:pb-0">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex flex-col leading-tight">
            <Link href="/admin" className="font-display text-[17px] font-bold text-brand">
              DigiT&apos;ech Business
            </Link>
            <span className="text-xs text-muted">Espace administrateur</span>
          </div>
          <Link href="/" target="_blank" className="py-2 text-sm font-semibold text-brand">
            Voir la boutique
          </Link>
        </div>
        <Suspense fallback={<AdminNavView variant="top" pathname="" />}>
          <AdminNav variant="top" />
        </Suspense>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-4">{children}</main>
      <Suspense fallback={<AdminNavView variant="bottom" pathname="" />}>
        <AdminNav variant="bottom" />
      </Suspense>
    </div>
  );
}
