import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge } from "@/components/status-badge";
import { SubmitButton } from "@/components/submit-button";
import type { OrderWithItems } from "@/lib/data/admin";
import { listOrders } from "@/lib/data/admin";
import { formatDateTime, formatFCFA } from "@/lib/format";
import { allowedTransitions, STATUS_LABELS, TRANSITION_LABELS, type OrderStatus } from "@/lib/orders";
import { displayPhone } from "@/lib/phone";
import { updateOrderStatus } from "../../actions";

export const metadata: Metadata = { title: "Commandes" };

const FILTERS: (OrderStatus | null)[] = [null, "nouvelle", "confirmee", "livree", "annulee"];

export default function OrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold">Commandes</h1>
        <Link href="/admin/commandes/nouvelle" className="btn-primary text-sm">
          + Ajouter
        </Link>
      </div>
      <p className="-mt-2 text-sm text-muted">
        Appelez le client, puis mettez à jour le statut. « + Ajouter » sert aux commandes reçues par téléphone ou
        WhatsApp.
      </p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function isStatus(v: unknown): v is OrderStatus {
  return v === "nouvelle" || v === "confirmee" || v === "livree" || v === "annulee";
}

async function OrdersList({ searchParams }: Pick<PageProps<"/admin/commandes">, "searchParams">) {
  const raw = (await searchParams).statut;
  const filter = isStatus(raw) ? raw : null;
  const { orders, counts } = await listOrders(filter);
  const total = Object.values(counts).reduce((s, n) => s + (n ?? 0), 0);

  return (
    <>
      <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const active = f === filter;
          const count = f ? (counts[f] ?? 0) : total;
          return (
            <Link
              key={f ?? "toutes"}
              href={f ? `/admin/commandes?statut=${f}` : "/admin/commandes"}
              aria-current={active ? "true" : undefined}
              className={`inline-flex min-h-10 items-center rounded-full px-3 text-[13px] font-semibold ${
                active ? "bg-brand text-white" : "border border-field bg-white"
              }`}
            >
              {f ? STATUS_LABELS[f] : "Toutes"} ({count})
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">Aucune commande dans ce statut.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      )}
    </>
  );
}

function OrderCard({ order: o }: { order: OrderWithItems }) {
  const waNumber = o.phone.replace("+", "");
  return (
    <article id={`commande-${o.id}`} className="card flex scroll-mt-4 flex-col gap-2 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col leading-snug">
          <strong>{o.customerName}</strong>
          <span className="text-[13px] text-muted">
            {o.city} · {formatDateTime(o.createdAt)} · n° {o.id}
            {o.source === "manuelle" ? " · saisie manuelle" : ""}
          </span>
        </div>
        <StatusBadge status={o.status} />
      </div>

      <ul className="text-sm">
        {o.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-2">
            <span>
              {i.productName} × {i.quantity}
            </span>
            <span>{formatFCFA(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-2 text-muted">
          <span>Livraison</span>
          <span>{formatFCFA(o.deliveryFee)}</span>
        </li>
        <li className="flex justify-between gap-2 font-bold">
          <span>Total à encaisser</span>
          <span className="text-brand">{formatFCFA(o.total)}</span>
        </li>
      </ul>
      {o.note ? <p className="rounded-lg bg-surface p-2 text-sm">{o.note}</p> : null}

      <div className="flex flex-wrap gap-x-4 text-sm font-semibold">
        <a href={`tel:${o.phone}`} className="py-1.5 text-brand">
          Appeler {displayPhone(o.phone)}
        </a>
        <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="py-1.5 text-brand">
          WhatsApp
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        {allowedTransitions(o.status).map((to) => (
          <form key={to} action={updateOrderStatus}>
            <input type="hidden" name="orderId" value={o.id} />
            <input type="hidden" name="to" value={to} />
            <SubmitButton
              className={`text-[13px] ${
                to === "annulee" ? "btn-danger" : to === "confirmee" || to === "livree" ? "btn-primary" : "btn-ghost"
              }`}
              pendingLabel="…"
            >
              {o.status === "livree" && to === "confirmee" ? "Annuler la livraison" : TRANSITION_LABELS[to]}
            </SubmitButton>
          </form>
        ))}
      </div>
    </article>
  );
}
