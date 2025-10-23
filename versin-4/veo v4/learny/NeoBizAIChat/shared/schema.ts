import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Business Configuration
export const businessConfig = sqliteTable("business_config", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  businessName: text("business_name").notNull(),
  businessDescription: text("business_description").notNull(),
  aiInstructions: text("ai_instructions").notNull(),
  geminiApiKey: text("gemini_api_key").notNull(),
  bankDetails: text("bank_details"),
  aiEnabled: integer("ai_enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export const insertBusinessConfigSchema = createInsertSchema(businessConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBusinessConfig = z.infer<typeof insertBusinessConfigSchema>;
export type BusinessConfig = typeof businessConfig.$inferSelect;

// Products
export const products = sqliteTable("products", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  stock: integer("stock").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// Sales
export const sales = sqliteTable("sales", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  customerPhone: text("customer_phone").notNull(),
  customerName: text("customer_name"),
  itemName: text("item_name").notNull(),
  price: real("price").notNull(),
  quantity: integer("quantity").notNull().default(1),
  totalAmount: real("total_amount").notNull(),
  paymentConfirmed: integer("payment_confirmed", { mode: "boolean" }).notNull().default(false),
  adminConfirmed: integer("admin_confirmed", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export const insertSaleSchema = createInsertSchema(sales).omit({
  id: true,
  createdAt: true,
});

export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof sales.$inferSelect;

// WhatsApp Session
export const whatsappSession = sqliteTable("whatsapp_session", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  sessionId: text("session_id").notNull().unique(),
  status: text("status").notNull().default("disconnected"), // disconnected, connecting, connected, qr_ready
  qrCode: text("qr_code"),
  authState: text("auth_state"), // Store Baileys auth state as JSON
  lastConnected: integer("last_connected", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

export const insertWhatsappSessionSchema = createInsertSchema(whatsappSession).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertWhatsappSession = z.infer<typeof insertWhatsappSessionSchema>;
export type WhatsappSession = typeof whatsappSession.$inferSelect;
