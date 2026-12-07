"use client";

import { keepValuesOnSubmit } from "@/components/keep-values-on-submit";
import Link from "next/link";
import { useActionState, useState } from "react";
import type { Product } from "@/db/schema";
import { CATEGORIES } from "@/lib/catalog";
import { formatFCFA } from "@/lib/format";
import type { FormState } from "../../actions";
import { ImagesField } from "./images-field";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  product: Product | null;
};

export function ProductForm({ action, product }: Props) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [cost, setCost] = useState(String(product?.costPrice ?? ""));
  const e = state.errors;

  const p = Number(price.replace(/\s/g, "")) || 0;
  const c = Number(cost.replace(/\s/g, "")) || 0;
  const margin = p - c;
  const pct = p > 0 ? Math.round((margin / p) * 100) : 0;
  const benefits = product?.benefits ?? [];

  return (
    <form action={formAction} onSubmit={keepValuesOnSubmit(formAction)} className="flex flex-col gap-4">
      <section className="card p-4">
        <ImagesField initial={product?.images ?? []} error={e.images} />
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <h2 className="font-semibold">Informations</h2>
        <Field id="name" label="Nom du produit" error={e.name}>
          <input id="name" name="name" defaultValue={product?.name} className="field" required />
        </Field>
        <Field id="category" label="Catégorie" error={e.category}>
          <select id="category" name="category" defaultValue={product?.category ?? "cuisine"} className="field">
            {CATEGORIES.map((cat) => (
              <option key={cat.key} value={cat.key}>
                {cat.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="tagline" label="Accroche (au-dessus du titre)" error={e.tagline}>
          <input id="tagline" name="tagline" defaultValue={product?.tagline} placeholder="Ex. Cuisinez pour toute la famille" className="field" />
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="label mb-1.5">3 avantages (affichés avec une coche)</legend>
          {[0, 1, 2].map((i) => (
            <input
              key={i}
              name={`benefit${i + 1}`}
              defaultValue={benefits[i]}
              aria-label={`Avantage ${i + 1}`}
              placeholder={["Ex. 4 feux pour cuisiner plusieurs plats", "Ex. Four intégré", "Ex. Garantie 12 mois"][i]}
              className="field"
            />
          ))}
        </fieldset>
        <Field id="description" label="Description (facultatif)" error={e.description}>
          <textarea id="description" name="description" rows={4} defaultValue={product?.description} className="field py-2.5" />
        </Field>
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <h2 className="font-semibold">Prix et stock</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field id="price" label="Prix de vente (F)" error={e.price}>
            <input id="price" name="price" inputMode="numeric" value={price} onChange={(ev) => setPrice(ev.target.value)} className="field" required />
          </Field>
          <Field id="compareAtPrice" label="Ancien prix (barré)" error={e.compareAtPrice}>
            <input id="compareAtPrice" name="compareAtPrice" inputMode="numeric" defaultValue={product?.compareAtPrice ?? ""} placeholder="Facultatif" className="field" />
          </Field>
          <Field id="costPrice" label="Prix d'achat (F)" error={e.costPrice}>
            <input id="costPrice" name="costPrice" inputMode="numeric" value={cost} onChange={(ev) => setCost(ev.target.value)} className="field" />
          </Field>
          <Field id="stock" label="Stock" error={e.stock}>
            <input id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock ?? 0} className="field" />
          </Field>
        </div>
        <div className="flex justify-between rounded-lg bg-brand-soft px-3 py-2.5 text-sm">
          <span>Marge par vente</span>
          <strong className={margin < 0 ? "text-danger" : "text-brand"}>
            {formatFCFA(margin)} ({pct} %)
          </strong>
        </div>
        <p className="text-xs text-muted">Le prix d&apos;achat n&apos;est jamais montré aux clients : il sert à calculer votre bénéfice.</p>
      </section>

      <label className="card flex cursor-pointer items-center justify-between gap-3 p-4">
        <span className="flex flex-col">
          <strong>Visible dans la boutique</strong>
          <span className="text-sm text-muted">Décochez pour cacher sans supprimer</span>
        </span>
        <input type="checkbox" name="visible" defaultChecked={product?.visible ?? true} className="size-6 accent-brand" />
      </label>

      {Object.keys(e).length > 0 ? (
        <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger">
          {e.form ?? "Corrigez les champs en rouge."}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <button type="submit" disabled={pending} className="btn-primary min-h-13 flex-1">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        <Link href="/admin/produits" className="btn-ghost">
          Annuler
        </Link>
      </div>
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
