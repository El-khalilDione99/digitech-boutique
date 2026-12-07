"use client";

import { keepValuesOnSubmit } from "@/components/keep-values-on-submit";
import { useActionState, useState } from "react";
import { CITIES, DAKAR_ZONE, MAX_QUANTITY } from "@/lib/catalog";
import { formatFCFA } from "@/lib/format";
import type { OrderFormState } from "./actions";

type Props = {
  action: (prev: OrderFormState, formData: FormData) => Promise<OrderFormState>;
  unitPrice: number;
  maxQuantity: number;
  fees: { dakar: number; regions: number };
};

export function OrderForm({ action, unitPrice, maxQuantity, fees }: Props) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });
  const v = state.values;
  const max = Math.max(1, Math.min(MAX_QUANTITY, maxQuantity));
  const [quantity, setQuantity] = useState(() => Math.min(Number(v?.quantity ?? 1) || 1, max));
  const [city, setCity] = useState<string>(v?.city ?? "Dakar");

  const subtotal = unitPrice * quantity;
  const fee = DAKAR_ZONE.has(city) ? fees.dakar : fees.regions;
  const e = state.errors;

  return (
    <form action={formAction} onSubmit={keepValuesOnSubmit(formAction)} className="flex flex-col gap-4" noValidate>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
        <span className="label">Quantité</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Retirer un"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            className="btn-ghost size-11 px-0 text-xl text-brand"
          >
            −
          </button>
          <output aria-live="polite" className="min-w-6 text-center font-bold">
            {quantity}
          </output>
          <button
            type="button"
            aria-label="Ajouter un"
            onClick={() => setQuantity((q) => Math.min(max, q + 1))}
            disabled={quantity >= max}
            className="btn-ghost size-11 px-0 text-xl text-brand"
          >
            +
          </button>
        </div>
        <input type="hidden" name="quantity" value={quantity} />
      </div>
      {e.quantity ? <p className="error-text">{e.quantity}</p> : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="label">
          Nom complet
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          defaultValue={v?.name}
          placeholder="Ex. Aminata Diop"
          aria-invalid={Boolean(e.name)}
          aria-describedby={e.name ? "name-error" : undefined}
          className="field"
          required
        />
        {e.name ? <p id="name-error" className="error-text">{e.name}</p> : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="phone" className="label">
          Téléphone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          defaultValue={v?.phone}
          placeholder="77 000 00 00"
          aria-invalid={Boolean(e.phone)}
          aria-describedby={e.phone ? "phone-error" : undefined}
          className="field"
          required
        />
        {e.phone ? <p id="phone-error" className="error-text">{e.phone}</p> : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="city" className="label">
          Ville
        </label>
        <select id="city" name="city" value={city} onChange={(ev) => setCity(ev.target.value)} className="field">
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {e.city ? <p className="error-text">{e.city}</p> : null}
      </div>

      {/* Champ piège pour les robots, invisible pour les humains. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="website">Ne pas remplir</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl bg-surface p-3.5 text-sm">
        <div className="flex justify-between">
          <span>Produits ({quantity})</span>
          <span>{formatFCFA(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Livraison</span>
          <span>{fee === 0 ? "Offerte" : formatFCFA(fee)}</span>
        </div>
        <div className="flex justify-between border-t border-field pt-2 text-base font-bold">
          <span>À payer à la livraison</span>
          <span className="text-brand">{formatFCFA(subtotal + fee)}</span>
        </div>
      </div>

      {e.form ? (
        <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger">
          {e.form}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary min-h-14 text-lg">
        {pending ? "Envoi en cours…" : "Valider ma commande"}
      </button>
      <p className="-mt-2 text-center text-sm text-muted">Nous vous appelons pour confirmer avant la livraison.</p>
    </form>
  );
}
