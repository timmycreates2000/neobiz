import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  businessConfig,
  products,
  sales,
  whatsappSession,
  type BusinessConfig,
  type InsertBusinessConfig,
  type Product,
  type InsertProduct,
  type Sale,
  type InsertSale,
  type WhatsappSession,
  type InsertWhatsappSession,
} from "@shared/schema";
import type { IStorage } from "./storage";

export class DbStorage implements IStorage {
  // Business Config
  async getBusinessConfig(): Promise<BusinessConfig | undefined> {
    const result = await db.select().from(businessConfig).limit(1);
    return result[0];
  }

  async saveBusinessConfig(config: InsertBusinessConfig): Promise<BusinessConfig> {
    const existing = await this.getBusinessConfig();
    
    if (existing) {
      const updated = await db
        .update(businessConfig)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(businessConfig.id, existing.id))
        .returning();
      return updated[0];
    } else {
      const created = await db.insert(businessConfig).values(config).returning();
      return created[0];
    }
  }

  async updateAiToggle(enabled: boolean): Promise<void> {
    const existing = await this.getBusinessConfig();
    if (existing) {
      await db
        .update(businessConfig)
        .set({ aiEnabled: enabled, updatedAt: new Date() })
        .where(eq(businessConfig.id, existing.id));
    } else {
      // Create a default config if none exists
      await db.insert(businessConfig).values({
        businessName: "My Business",
        businessDescription: "Please configure your business details",
        aiInstructions: "Be helpful and professional",
        geminiApiKey: "",
        bankDetails: "",
        aiEnabled: enabled,
      });
    }
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0];
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const created = await db.insert(products).values(product).returning();
    return created[0];
  }

  async updateProduct(id: string, product: InsertProduct): Promise<Product> {
    const updated = await db
      .update(products)
      .set(product)
      .where(eq(products.id, id))
      .returning();
    return updated[0];
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async createProductsBulk(productList: InsertProduct[]): Promise<Product[]> {
    if (productList.length === 0) return [];
    const created = await db.insert(products).values(productList).returning();
    return created;
  }

  // Sales
  async getSales(): Promise<Sale[]> {
    return await db.select().from(sales).orderBy(sales.createdAt);
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const created = await db.insert(sales).values(sale).returning();
    return created[0];
  }

  async updateSale(id: string, updates: Partial<InsertSale>): Promise<Sale> {
    const updated = await db
      .update(sales)
      .set(updates)
      .where(eq(sales.id, id))
      .returning();
    return updated[0];
  }

  // WhatsApp Session
  async getWhatsappSession(): Promise<WhatsappSession | undefined> {
    const result = await db.select().from(whatsappSession).limit(1);
    return result[0];
  }

  async saveWhatsappSession(session: InsertWhatsappSession): Promise<WhatsappSession> {
    const existing = await this.getWhatsappSession();
    
    if (existing) {
      const updated = await db
        .update(whatsappSession)
        .set({ ...session, updatedAt: new Date() })
        .where(eq(whatsappSession.id, existing.id))
        .returning();
      return updated[0];
    } else {
      const created = await db.insert(whatsappSession).values(session).returning();
      return created[0];
    }
  }

  async updateWhatsappSession(updates: Partial<InsertWhatsappSession>): Promise<void> {
    const existing = await this.getWhatsappSession();
    if (existing) {
      // Merge updates with existing session to preserve required fields
      const merged = {
        ...existing,
        ...updates,
        updatedAt: new Date(),
      };
      await db
        .update(whatsappSession)
        .set(merged)
        .where(eq(whatsappSession.id, existing.id));
    }
  }
}

export const storage = new DbStorage();
