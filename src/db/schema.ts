import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** Statuts d'une commande, dans l'ordre normal de traitement. */
export const orderStatus = pgEnum("order_status", [
  "nouvelle",
  "confirmee",
  "livree",
  "annulee",
]);

export const orderSource = pgEnum("order_source", ["site", "manuelle"]);

export const expenseCategory = pgEnum("expense_category", [
  "publicite",
  "livraison",
  "autre",
]);

/**
 * Tous les montants sont des entiers en francs CFA (le FCFA n'a pas de
 * centimes), ce qui évite toute erreur d'arrondi.
 */
export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    tagline: text("tagline").notNull().default(""),
    benefits: text("benefits").array().notNull().default(sql`'{}'::text[]`),
    description: text("description").notNull().default(""),
    price: integer("price").notNull(),
    compareAtPrice: integer("compare_at_price"),
    costPrice: integer("cost_price").notNull().default(0),
    stock: integer("stock").notNull().default(0),
    visible: boolean("visible").notNull().default(true),
    images: text("images").array().notNull().default(sql`'{}'::text[]`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("products_price_positive", sql`${t.price} > 0`),
    check("products_cost_non_negative", sql`${t.costPrice} >= 0`),
    check("products_stock_non_negative", sql`${t.stock} >= 0`),
    index("products_visible_idx").on(t.visible),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    /** Jeton aléatoire pour la page de confirmation (évite de deviner les commandes des autres). */
    publicToken: text("public_token").notNull().unique(),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    city: text("city").notNull(),
    note: text("note").notNull().default(""),
    status: orderStatus("status").notNull().default("nouvelle"),
    source: orderSource("source").notNull().default("site"),
    subtotal: integer("subtotal").notNull(),
    deliveryFee: integer("delivery_fee").notNull().default(0),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_created_idx").on(t.createdAt),
    index("orders_delivered_idx").on(t.deliveredAt),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    /** Copies figées au moment de la commande : un changement de prix ne fausse pas l'historique. */
    productName: text("product_name").notNull(),
    unitPrice: integer("unit_price").notNull(),
    unitCost: integer("unit_cost").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (t) => [
    check("order_items_quantity_positive", sql`${t.quantity} > 0`),
    index("order_items_order_idx").on(t.orderId),
  ],
);

export const expenses = pgTable(
  "expenses",
  {
    id: serial("id").primaryKey(),
    date: date("date", { mode: "string" }).notNull(),
    category: expenseCategory("category").notNull(),
    label: text("label").notNull().default(""),
    amount: integer("amount").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("expenses_amount_positive", sql`${t.amount} > 0`),
    index("expenses_date_idx").on(t.date),
  ],
);

/** Une seule ligne (id = 1) : réglages de la boutique modifiables par l'admin. */
export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  shopPhone: text("shop_phone").notNull().default(""),
  deliveryFeeDakar: integer("delivery_fee_dakar").notNull().default(0),
  deliveryFeeRegions: integer("delivery_fee_regions").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type Settings = typeof settings.$inferSelect;
export type OrderStatus = (typeof orderStatus.enumValues)[number];
export type ExpenseCategory = (typeof expenseCategory.enumValues)[number];
