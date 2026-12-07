"use server";

import { randomBytes } from "node:crypto";
import { del, put } from "@vercel/blob";
import { and, eq, ne, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { checkAdminPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { computeTotals, deliveryFeeFor, planTransition } from "@/lib/orders";
import {
  expenseFormSchema,
  fieldErrors,
  orderFormSchema,
  productFormSchema,
  settingsFormSchema,
} from "@/lib/validation";

const { products, orders, orderItems, expenses, settings } = schema;

export type FormState = { errors: Record<string, string>; ok?: boolean };

/* ───────────── Connexion ───────────── */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (!password || !checkAdminPassword(password)) {
    // Ralentit les essais de mot de passe en série.
    await new Promise((r) => setTimeout(r, 800));
    return { errors: { password: "Mot de passe incorrect." } };
  }
  await startAdminSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endAdminSession();
  redirect("/admin/connexion");
}

/* ───────────── Commandes ───────────── */

const statusSchema = z.enum(["nouvelle", "confirmee", "livree", "annulee"]);

export async function updateOrderStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const orderId = Number(formData.get("orderId"));
  const to = statusSchema.parse(formData.get("to"));
  const db = getDb();

  await db.transaction(async (tx) => {
    const order = await tx.query.orders.findFirst({ where: eq(orders.id, orderId) });
    if (!order) return;
    const plan = planTransition(order.status, to, new Date());
    if (!plan.ok) return;

    // Le filtre sur l'ancien statut évite de compter deux fois si on clique deux fois.
    const updated = await tx
      .update(orders)
      .set(plan.patch)
      .where(and(eq(orders.id, orderId), eq(orders.status, order.status)))
      .returning({ id: orders.id });
    if (updated.length === 0 || plan.stockDirection === 0) return;

    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    for (const item of items) {
      if (!item.productId) continue;
      await tx
        .update(products)
        .set({ stock: sql`greatest(${products.stock} + ${plan.stockDirection * item.quantity}, 0)` })
        .where(eq(products.id, item.productId));
    }
  });
  refresh();
}

const manualOrderSchema = orderFormSchema.extend({
  productId: z.coerce.number().int().positive("Choisissez un produit."),
  status: z.enum(["nouvelle", "confirmee"]),
  note: z.preprocess((v) => String(v ?? "").trim(), z.string().max(500)),
});

export async function createManualOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = manualOrderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const input = parsed.data;
  const db = getDb();

  const result = await db.transaction(async (tx) => {
    const product = await tx.query.products.findFirst({ where: eq(products.id, input.productId) });
    if (!product) return "Produit introuvable.";
    const fees = (await tx.query.settings.findFirst({ where: eq(settings.id, 1) })) ?? {
      deliveryFeeDakar: 0,
      deliveryFeeRegions: 0,
    };
    const totals = computeTotals([{ unitPrice: product.price, quantity: input.quantity }], deliveryFeeFor(input.city, fees));
    const [order] = await tx
      .insert(orders)
      .values({
        publicToken: randomBytes(16).toString("base64url"),
        customerName: input.name,
        phone: input.phone,
        city: input.city,
        note: input.note,
        source: "manuelle",
        status: input.status,
        confirmedAt: input.status === "confirmee" ? new Date() : null,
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
    return null;
  });

  if (result) return { errors: { form: result } };
  redirect("/admin/commandes");
}

/* ───────────── Produits ───────────── */

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

async function uniqueSlug(name: string, excludeId: number | null): Promise<string> {
  const base = slugify(name);
  const db = getDb();
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const clash = await db
      .select({ id: products.id })
      .from(products)
      .where(excludeId ? and(eq(products.slug, candidate), ne(products.id, excludeId)) : eq(products.slug, candidate))
      .limit(1);
    if (clash.length === 0) return candidate;
  }
  return `${base}-${randomBytes(3).toString("hex")}`;
}

function isHttpUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export async function saveProduct(productId: number | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = productFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const input = parsed.data;

  const kept = formData
    .getAll("images")
    .map(String)
    .filter((u) => isHttpUrl(u))
    .slice(0, 8);
  const files = formData.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length > 0) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return {
        errors: {
          images:
            "L'envoi de photos n'est pas encore configuré (Vercel Blob). En attendant, collez un lien vers la photo.",
        },
      };
    }
    for (const file of files) {
      if (!file.type.startsWith("image/")) return { errors: { images: "Seules les images sont acceptées." } };
      if (file.size > MAX_IMAGE_BYTES) return { errors: { images: "Photo trop lourde (4 Mo maximum)." } };
    }
  }

  const uploaded: string[] = [];
  for (const file of files.slice(0, 8 - kept.length)) {
    const blob = await put(`produits/${slugify(input.name)}.jpg`, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });
    uploaded.push(blob.url);
  }
  const images = [...kept, ...uploaded];
  const db = getDb();

  if (productId === null) {
    await db.insert(products).values({ ...input, images, slug: await uniqueSlug(input.name, null) });
  } else {
    const existing = await db.query.products.findFirst({ where: eq(products.id, productId) });
    if (!existing) return { errors: { form: "Produit introuvable." } };
    await db
      .update(products)
      .set({ ...input, images, slug: existing.slug, updatedAt: new Date() })
      .where(eq(products.id, productId));
    await deleteBlobs(existing.images.filter((u) => !images.includes(u)));
  }
  redirect("/admin/produits");
}

export async function toggleProductVisibility(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("productId"));
  await getDb()
    .update(products)
    .set({ visible: sql`not ${products.visible}`, updatedAt: new Date() })
    .where(eq(products.id, id));
  refresh();
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("productId"));
  const [removed] = await getDb().delete(products).where(eq(products.id, id)).returning({ images: products.images });
  // Les commandes passées gardent le nom et le prix du produit (copiés à la commande).
  if (removed) await deleteBlobs(removed.images);
  redirect("/admin/produits");
}

async function deleteBlobs(urls: string[]) {
  const blobUrls = urls.filter((u) => u.includes(".blob.vercel-storage.com"));
  if (blobUrls.length === 0 || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(blobUrls);
  } catch (err) {
    // Une photo orpheline n'empêche pas l'enregistrement.
    console.error("Suppression des photos impossible", err);
  }
}

/* ───────────── Dépenses ───────────── */

export async function addExpense(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = expenseFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await getDb().insert(expenses).values(parsed.data);
  refresh();
  return { errors: {}, ok: true };
}

export async function deleteExpense(formData: FormData): Promise<void> {
  await requireAdmin();
  await getDb().delete(expenses).where(eq(expenses.id, Number(formData.get("expenseId"))));
  refresh();
}

/* ───────────── Réglages ───────────── */

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = settingsFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await getDb()
    .insert(settings)
    .values({ id: 1, ...parsed.data })
    .onConflictDoUpdate({ target: settings.id, set: { ...parsed.data, updatedAt: new Date() } });
  refresh();
  return { errors: {}, ok: true };
}
