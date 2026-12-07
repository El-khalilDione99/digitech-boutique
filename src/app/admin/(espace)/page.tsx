import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge } from "@/components/status-badge";
import { getDashboard } from "@/lib/data/admin";
import { formatFCFA } from "@/lib/format";
import { isPeriod, PERIOD_LABELS, type Period } from "@/lib/metrics";

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Tableau de bord</h1>
      <Suspense fallback={<div className="h-[70vh] animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const raw = (await searchParams).periode;
  const period: Period = typeof raw === "string" && isPeriod(raw) ? raw : "mois";
  const { dashboard: d, toHandle, lowStock } = await getDashboard(period);
  const maxDay = Math.max(1, ...d.last7Days.map((x) => x.revenue));

  return (
    <>
      <nav aria-label="Période" className="card grid grid-cols-4 gap-1 p-1">
        {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
          <Link
            key={p}
            href={`/admin?periode=${p}`}
            aria-current={p === period ? "true" : undefined}
            className={`flex min-h-10 items-center justify-center rounded-lg text-[13px] font-semibold ${
              p === period ? "bg-brand text-white" : "text-ink hover:bg-surface"
            }`}
          >
            {PERIOD_LABELS[p]}
          </Link>
        ))}
      </nav>

      <section className="rounded-2xl bg-brand p-5 text-white">
        <p className="text-sm text-[#d7ede0]">Chiffre d&apos;affaires (commandes livrées)</p>
        <p className="font-display text-[32px] font-bold">{formatFCFA(d.revenue)}</p>
        <div className="mt-2 flex items-center justify-between border-t border-[#3c7a5b] pt-3">
          <span className="text-sm text-[#d7ede0]">Bénéfice net</span>
          <strong className="text-lg">{formatFCFA(d.profit)}</strong>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        <Kpi label="Commandes reçues" value={String(d.ordersReceived)} />
        <Kpi label="Livrées" value={String(d.deliveredCount)} tone="text-brand" />
        <Kpi label="Taux de livraison" value={d.deliveryRate === null ? "—" : `${d.deliveryRate} %`} />
        <Kpi label="Panier moyen" value={formatFCFA(d.averageBasket)} />
        <Kpi label="En attente" value={String(d.pendingCount)} tone="text-info" />
        <Kpi label="Annulées / refusées" value={String(d.cancelledCount)} tone="text-danger" />
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card flex flex-col gap-3 p-4">
          <h2 className="font-semibold">Ventes des 7 derniers jours</h2>
          <div className="flex h-32 items-end gap-2 border-b border-field" role="img" aria-label="Graphique des ventes des 7 derniers jours">
            {d.last7Days.map((day) => (
              <div
                key={day.day}
                title={`${day.day} : ${formatFCFA(day.revenue)}`}
                className="flex-1 rounded-t bg-brand"
                style={{ height: `${Math.max(2, (day.revenue / maxDay) * 100)}%`, opacity: day.revenue ? 1 : 0.2 }}
              />
            ))}
          </div>
          <div className="flex gap-2 text-center text-[11px] text-muted">
            {d.last7Days.map((day) => (
              <span key={day.day} className="flex-1">
                {new Date(`${day.day}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", timeZone: "UTC" })}
              </span>
            ))}
          </div>
        </section>

        <section className="card flex flex-col gap-2 p-4 text-sm">
          <h2 className="font-semibold">Comment le bénéfice est calculé</h2>
          <Row label="Ventes livrées" value={formatFCFA(d.revenue)} />
          <Row label="Prix d'achat des produits" value={`− ${formatFCFA(d.costOfGoods)}`} negative />
          <Row label="Publicité" value={`− ${formatFCFA(d.expensesByCategory.publicite)}`} negative />
          <Row label="Livraison" value={`− ${formatFCFA(d.expensesByCategory.livraison)}`} negative />
          <Row label="Autres dépenses" value={`− ${formatFCFA(d.expensesByCategory.autre)}`} negative />
          <div className="flex justify-between border-t border-line pt-2 font-bold">
            <span>Bénéfice net</span>
            <span className={d.profit < 0 ? "text-danger" : "text-brand"}>{formatFCFA(d.profit)}</span>
          </div>
          <Link href="/admin/depenses" className="btn-outline mt-1 text-sm">
            + Ajouter une dépense
          </Link>
        </section>
      </div>

      {lowStock.length > 0 ? (
        <section className="rounded-xl border border-[#f0c9c4] bg-danger-soft p-4 text-sm">
          <h2 className="font-semibold text-danger">Stock bas</h2>
          <ul className="mt-1">
            {lowStock.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/produits/${p.id}`} className="underline">
                  {p.name}
                </Link>{" "}
                : {p.stock === 0 ? "rupture" : `${p.stock} restant(s)`}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">À traiter maintenant</h2>
          <Link href="/admin/commandes" className="text-sm font-semibold text-brand">
            Tout voir
          </Link>
        </div>
        {toHandle.length === 0 ? (
          <p className="card p-4 text-sm text-muted">Aucune commande en attente.</p>
        ) : (
          toHandle.map((o) => (
            <Link
              key={o.id}
              href={`/admin/commandes?statut=${o.status}#commande-${o.id}`}
              className="card flex items-center justify-between gap-2 p-3"
            >
              <span className="flex flex-col">
                <strong className="text-sm">
                  {o.customerName} · {o.city}
                </strong>
                <span className="text-sm text-muted">{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</span>
              </span>
              <StatusBadge status={o.status} />
            </Link>
          ))
        )}
      </section>
    </>
  );
}

function Kpi({ label, value, tone = "" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="card flex flex-col p-3.5">
      <span className="text-xs text-muted">{label}</span>
      <strong className={`text-xl ${tone}`}>{value}</strong>
    </div>
  );
}

function Row({ label, value, negative = false }: { label: string; value: string; negative?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span>{label}</span>
      <span className={negative ? "text-danger" : ""}>{value}</span>
    </div>
  );
}
