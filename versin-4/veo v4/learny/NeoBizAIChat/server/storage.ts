import {
  type BusinessConfig,
  type InsertBusinessConfig,
  type Product,
  type InsertProduct,
  type Sale,
  type InsertSale,
  type WhatsappSession,
  type InsertWhatsappSession,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Business Config
  getBusinessConfig(): Promise<BusinessConfig | undefined>;
  saveBusinessConfig(config: InsertBusinessConfig): Promise<BusinessConfig>;
  updateAiToggle(enabled: boolean): Promise<void>;

  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: InsertProduct): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  createProductsBulk(products: InsertProduct[]): Promise<Product[]>;

  // Sales
  getSales(): Promise<Sale[]>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSale(id: string, updates: Partial<InsertSale>): Promise<Sale>;

  // WhatsApp Session
  getWhatsappSession(): Promise<WhatsappSession | undefined>;
  saveWhatsappSession(session: InsertWhatsappSession): Promise<WhatsappSession>;
  updateWhatsappSession(updates: Partial<InsertWhatsappSession>): Promise<void>;
}

// Use database storage by default
export { storage } from "./db-storage";

export class MemStorage implements IStorage {
  private config: BusinessConfig | undefined;
  private products: Map<string, Product>;
  private sales: Map<string, Sale>;
  private session: WhatsappSession | undefined;

  constructor() {
    this.products = new Map();
    this.sales = new Map();
  }

  // Business Config
  async getBusinessConfig(): Promise<BusinessConfig | undefined> {
    return this.config;
  }

  async saveBusinessConfig(insertConfig: InsertBusinessConfig): Promise<BusinessConfig> {
    const config: BusinessConfig = {
      id: this.config?.id || randomUUID(),
      ...insertConfig,
      createdAt: this.config?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.config = config;
    return config;
  }

  async updateAiToggle(enabled: boolean): Promise<void> {
    if (this.config) {
      this.config = {
        ...this.config,
        aiEnabled: enabled,
        updatedAt: new Date(),
      };
    }
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const product: Product = {
      id: randomUUID(),
      ...insertProduct,
      createdAt: new Date(),
    };
    this.products.set(product.id, product);
    return product;
  }

  async updateProduct(id: string, insertProduct: InsertProduct): Promise<Product> {
    const product: Product = {
      id,
      ...insertProduct,
      createdAt: this.products.get(id)?.createdAt || new Date(),
    };
    this.products.set(id, product);
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    this.products.delete(id);
  }

  async createProductsBulk(insertProducts: InsertProduct[]): Promise<Product[]> {
    const products = insertProducts.map((p) => ({
      id: randomUUID(),
      ...p,
      createdAt: new Date(),
    }));
    products.forEach((p) => this.products.set(p.id, p));
    return products;
  }

  // Sales
  async getSales(): Promise<Sale[]> {
    return Array.from(this.sales.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async createSale(insertSale: InsertSale): Promise<Sale> {
    const sale: Sale = {
      id: randomUUID(),
      ...insertSale,
      createdAt: new Date(),
    };
    this.sales.set(sale.id, sale);
    return sale;
  }

  async updateSale(id: string, updates: Partial<InsertSale>): Promise<Sale> {
    const existing = this.sales.get(id);
    if (!existing) {
      throw new Error("Sale not found");
    }
    const sale: Sale = {
      ...existing,
      ...updates,
    };
    this.sales.set(id, sale);
    return sale;
  }

  // WhatsApp Session
  async getWhatsappSession(): Promise<WhatsappSession | undefined> {
    return this.session;
  }

  async saveWhatsappSession(insertSession: InsertWhatsappSession): Promise<WhatsappSession> {
    const session: WhatsappSession = {
      id: this.session?.id || randomUUID(),
      ...insertSession,
      createdAt: this.session?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.session = session;
    return session;
  }

  async updateWhatsappSession(updates: Partial<InsertWhatsappSession>): Promise<void> {
    if (this.session) {
      this.session = {
        ...this.session,
        ...updates,
        updatedAt: new Date(),
      };
    }
  }
}

// MemStorage is available for testing but DbStorage is used by default
// export const storage = new MemStorage();
