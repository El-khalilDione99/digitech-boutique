import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SubmitButton } from "@/components/submit-button";
import { listExpenses } from "@/lib/data/admin";
import { formatFCFA } from "@/lib/format";
import { deleteExpense } from "../../actions";
import { ExpenseForm } from "./expense-form";

export const metadata: Metadata = { title: "Dépenses" };

const CATEGORY_LABELS = { publicite: "Publicité", livraison: "Livraison", autre: "Autre" } as const;

export default function ExpensesPage() {
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Dépenses</h1>
      <p className="-mt-2 text-sm text-muted">
        Notez ici la pub Facebook/TikTok, les livreurs et les autres frais : ils sont retirés du bénéfice.
      </p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />}>
        <Expenses />
      </Suspense>
    </>
  );
}

async function Expenses() {
  await connection();
  const now = new Date();
  const monthStart = `${now.toISOString().slice(0, 7)}-01`;
  const threeMonthsAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 2, 1)).toISOString().slice(0, 10);
  const rows = await listExpenses(threeMonthsAgo);
  const monthTotal = rows.filter((r) => r.date >= monthStart).reduce((s, r) => s + r.amount, 0);

  return (
    <>
      <ExpenseForm today={now.toISOString().slice(0, 10)} />
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">3 derniers mois</h2>
          <span className="text-sm">
            Ce mois : <strong>{formatFCFA(monthTotal)}</strong>
          </span>
        </div>
        {rows.length === 0 ? (
          <p className="card p-4 text-sm text-muted">Aucune dépense enregistrée.</p>
        ) : (
          <ul className="card divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 p-3">
                <span className="flex flex-col">
                  <strong className="text-sm">
                    {CATEGORY_LABELS[r.category]}
                    {r.label ? ` · ${r.label}` : ""}
                  </strong>
                  <span className="text-xs text-muted">
                    {new Date(`${r.date}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" })}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <strong className="text-sm">{formatFCFA(r.amount)}</strong>
                  <form action={deleteExpense}>
                    <input type="hidden" name="expenseId" value={r.id} />
                    <SubmitButton className="btn-danger min-h-9 px-2.5 text-xs" confirmLabel="Supprimer">
                      ✕
                    </SubmitButton>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
