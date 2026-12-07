"use server";

import { randomBytes } from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { computeTotals, deliveryFeeFor } from "@/lib/orders";
import { fieldErrors, orderFormSchema } from "@/lib/validation";

const { products, orders, orderItems, settings } = schema;

export type OrderFormState = {
  errors: Record<string, string>;
  values?: Record<string, string>;
};

export async function placeOrder(
  productId: number,
  _prev: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    city: String(formData.get("city") ?? ""),
    quantity: String(formData.get("quantity") ?? "1"),
  };

  // Champ piège invisible : seuls les robots le remplissent.
  if (String(formData.get("website") ?? "") !== "") {
    return { errors: { form: "Commande refusée." }, values };
  }

  const parsed = orderFormSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const input = parsed.data;

  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const product = await tx.query.products.findFirst({
      where: and(eq(products.id, productId), eq(products.visible, true)),
    });
    if (!product) return { ok: false as const, error: "Ce produit n'est plus disponible." };
    if (product.stock < input.quantity) {
      return {
        ok: false as const,
        error:
          product.stock <= 0
            ? "Ce produit est en rupture de stock."
            : `Il ne reste que ${product.stock} exemplaire(s). Réduisez la quantité.`,
      };
    }

    // Anti-doublon : même téléphone, même produit dans les 10 dernières minutes.
    const recent = await tx
      .select({ token: orders.publicToken })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orders.phone, input.phone),
          eq(orderItems.productId, product.id),
          eq(orders.status, "nouvelle"),
          gte(orders.createdAt, sql`now() - interval '10 minutes'`),
        ),
      )
      .limit(1);
    if (recent[0]) return { ok: true as const, token: recent[0].token };

    const fees = (await tx.query.settings.findFirst({ where: eq(settings.id, 1) })) ?? {
      deliveryFeeDakar: 0,
      deliveryFeeRegions: 0,
    };
    const totals = computeTotals(
      [{ unitPrice: product.price, quantity: input.quantity }],
      deliveryFeeFor(input.city, fees),
    );
    const token = randomBytes(16).toString("base64url");
    const [order] = await tx
      .insert(orders)
      .values({
        publicToken: token,
        customerName: input.name,
        phone: input.phone,
        city: input.city,
        source: "site",
        ...totals,
      })
      .returning({ id: orders.id });
    await tx.insert(orderItems).values({
      orderId: order.id,
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      unitCost: product.costPrice,
      quantity: input.quantity,
    });
    return { ok: true as const, token };
  });

  if (!result.ok) return { errors: { form: result.error }, values };
  redirect(`/merci/${result.token}`);
}
