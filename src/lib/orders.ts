import { DAKAR_ZONE } from "./catalog";

export type OrderStatus = "nouvelle" | "confirmee" | "livree" | "annulee";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  nouvelle: "Nouvelle",
  confirmee: "Confirmée",
  livree: "Livrée",
  annulee: "Annulée",
};

/** Libellé du bouton qui fait passer une commande vers ce statut. */
export const TRANSITION_LABELS: Record<OrderStatus, string> = {
  confirmee: "Confirmée par téléphone",
  livree: "Livrée et payée",
  annulee: "Annuler / refusée",
  nouvelle: "Remettre en nouvelle",
};

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  nouvelle: ["confirmee", "annulee"],
  confirmee: ["livree", "annulee", "nouvelle"],
  // Une livraison saisie par erreur peut être annulée (retour à « confirmée »).
  livree: ["confirmee"],
  annulee: ["nouvelle"],
};

export function allowedTransitions(from: OrderStatus): OrderStatus[] {
  return TRANSITIONS[from];
}

export type TransitionPlan =
  | {
      ok: true;
      patch: {
        status: OrderStatus;
        confirmedAt?: Date | null;
        deliveredAt?: Date | null;
        cancelledAt?: Date | null;
      };
      /** -1 : retirer les quantités du stock ; +1 : les remettre ; 0 : rien. */
      stockDirection: -1 | 0 | 1;
    }
  | { ok: false; reason: string };

/**
 * Le stock n'est retiré qu'à la livraison : une commande confirmée peut
 * encore être refusée à la porte avec le paiement à la livraison.
 */
export function planTransition(from: OrderStatus, to: OrderStatus, now: Date): TransitionPlan {
  if (!TRANSITIONS[from].includes(to)) {
    return { ok: false, reason: `Impossible de passer de « ${STATUS_LABELS[from]} » à « ${STATUS_LABELS[to]} ».` };
  }
  const patch: Extract<TransitionPlan, { ok: true }>["patch"] = { status: to };
  if (to === "confirmee" && from === "nouvelle") patch.confirmedAt = now;
  if (to === "livree") patch.deliveredAt = now;
  if (from === "livree") patch.deliveredAt = null;
  if (to === "annulee") patch.cancelledAt = now;
  if (from === "annulee") patch.cancelledAt = null;
  if (to === "nouvelle") patch.confirmedAt = null;

  const stockDirection = to === "livree" ? -1 : from === "livree" ? 1 : 0;
  return { ok: true, patch, stockDirection };
}

export type DeliveryFees = { deliveryFeeDakar: number; deliveryFeeRegions: number };

export function deliveryFeeFor(city: string, fees: DeliveryFees): number {
  return DAKAR_ZONE.has(city) ? fees.deliveryFeeDakar : fees.deliveryFeeRegions;
}

export function computeTotals(items: { unitPrice: number; quantity: number }[], deliveryFee: number) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}
