"use client";

import { keepValuesOnSubmit } from "@/components/keep-values-on-submit";
import { useActionState } from "react";
import { saveSettings } from "../../actions";

type Initial = { shopPhone: string; deliveryFeeDakar: number; deliveryFeeRegions: number };

export function SettingsForm({ initial }: { initial: Initial }) {
  const [state, action, pending] = useActionState(saveSettings, { errors: {} });
  const e = state.errors;
  return (
    <form action={action} onSubmit={keepValuesOnSubmit(action)} className="card flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="shopPhone" className="label">
          Téléphone de la boutique (affiché aux clients)
        </label>
        <input id="shopPhone" name="shopPhone" type="tel" defaultValue={initial.shopPhone} placeholder="77 000 00 00" className="field" />
        {e.shopPhone ? <p className="error-text">{e.shopPhone}</p> : null}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="deliveryFeeDakar" className="label">
            Livraison Dakar, Pikine, Rufisque (F)
          </label>
          <input id="deliveryFeeDakar" name="deliveryFeeDakar" inputMode="numeric" defaultValue={initial.deliveryFeeDakar} className="field" />
          {e.deliveryFeeDakar ? <p className="error-text">{e.deliveryFeeDakar}</p> : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="deliveryFeeRegions" className="label">
            Livraison autres villes (F)
          </label>
          <input id="deliveryFeeRegions" name="deliveryFeeRegions" inputMode="numeric" defaultValue={initial.deliveryFeeRegions} className="field" />
          {e.deliveryFeeRegions ? <p className="error-text">{e.deliveryFeeRegions}</p> : null}
        </div>
      </div>
      <p className="text-xs text-muted">Mettez 0 pour une livraison offerte.</p>
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
      {state.ok ? (
        <p role="status" className="text-center text-sm font-semibold text-brand">
          Réglages enregistrés.
        </p>
      ) : null}
    </form>
  );
}
