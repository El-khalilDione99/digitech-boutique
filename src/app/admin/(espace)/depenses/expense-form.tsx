"use client";

import { useActionState, useEffect, useRef } from "react";
import { addExpense } from "../../actions";

export function ExpenseForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(addExpense, { errors: {} });
  const formRef = useRef<HTMLFormElement>(null);
  const e = state.errors;

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card grid grid-cols-2 gap-3 p-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="category" className="label">
          Type
        </label>
        <select id="category" name="category" className="field" defaultValue="publicite">
          <option value="publicite">Publicité</option>
          <option value="livraison">Livraison</option>
          <option value="autre">Autre</option>
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="amount" className="label">
          Montant (F)
        </label>
        <input id="amount" name="amount" inputMode="numeric" className="field" required />
        {e.amount ? <p className="error-text">{e.amount}</p> : null}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="date" className="label">
          Date
        </label>
        <input id="date" name="date" type="date" defaultValue={today} className="field" required />
        {e.date ? <p className="error-text">{e.date}</p> : null}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="label" className="label">
          Détail
        </label>
        <input id="label" name="label" placeholder="Ex. Pub TikTok cuisinière" className="field" />
      </div>
      <button type="submit" disabled={pending} className="btn-primary col-span-2">
        {pending ? "Ajout…" : "Ajouter la dépense"}
      </button>
      {state.ok ? (
        <p role="status" className="col-span-2 text-center text-sm font-semibold text-brand">
          Dépense ajoutée.
        </p>
      ) : null}
    </form>
  );
}
