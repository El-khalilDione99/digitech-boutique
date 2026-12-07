"use client";

import { keepValuesOnSubmit } from "@/components/keep-values-on-submit";
import { useActionState } from "react";
import { CITIES, MAX_QUANTITY } from "@/lib/catalog";
import { formatFCFA } from "@/lib/format";
import { createManualOrder } from "../../../actions";

type Choice = { id: number; name: string; price: number; stock: number };

export function ManualOrderForm({ products }: { products: Choice[] }) {
  const [state, action, pending] = useActionState(createManualOrder, { errors: {} });
  const e = state.errors;

  return (
    <form action={action} onSubmit={keepValuesOnSubmit(action)} className="card flex flex-col gap-4 p-4">
      <Field id="productId" label="Produit" error={e.productId}>
        <select id="productId" name="productId" className="field" required>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} – {formatFCFA(p.price)} (stock : {p.stock})
            </option>
          ))}
        </select>
      </Field>
      <Field id="quantity" label="Quantité" error={e.quantity}>
        <input id="quantity" name="quantity" type="number" inputMode="numeric" min={1} max={MAX_QUANTITY} defaultValue={1} className="field" />
      </Field>
      <Field id="name" label="Nom du client" error={e.name}>
        <input id="name" name="name" className="field" required />
      </Field>
      <Field id="phone" label="Téléphone" error={e.phone}>
        <input id="phone" name="phone" type="tel" inputMode="tel" placeholder="77 000 00 00" className="field" required />
      </Field>
      <Field id="city" label="Ville" error={e.city}>
        <select id="city" name="city" className="field">
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field id="status" label="Statut de départ" error={e.status}>
        <select id="status" name="status" className="field" defaultValue="confirmee">
          <option value="confirmee">Confirmée (déjà au téléphone avec le client)</option>
          <option value="nouvelle">Nouvelle (à rappeler)</option>
        </select>
      </Field>
      <Field id="note" label="Note (adresse précise, heure…)" error={e.note}>
        <textarea id="note" name="note" rows={2} className="field py-2.5" />
      </Field>
      {e.form ? <p role="alert" className="error-text">{e.form}</p> : null}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Enregistrement…" : "Enregistrer la commande"}
      </button>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}
