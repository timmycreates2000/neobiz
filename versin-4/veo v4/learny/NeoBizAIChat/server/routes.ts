import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { initializeWhatsApp, disconnectWhatsApp } from "./whatsapp";
import { insertBusinessConfigSchema, insertProductSchema, insertSaleSchema } from "@shared/schema";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // Business Config Routes
  app.get("/api/config", async (req, res) => {
    try {
      const config = await storage.getBusinessConfig();
      if (!config) {
        // Return empty config structure for first-run instead of 404
        return res.json({
          id: "",
          businessName: "",
          businessDescription: "",
          aiInstructions: "",
          geminiApiKey: "",
          bankDetails: "",
          aiEnabled: true,
          createdAt: null,
          updatedAt: null,
        });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch configuration" });
    }
  });

  app.post("/api/config", async (req, res) => {
    try {
      const data = insertBusinessConfigSchema.parse(req.body);
      // Preserve existing aiEnabled state if not provided in request
      const existing = await storage.getBusinessConfig();
      const configToSave = {
        ...data,
        aiEnabled: data.aiEnabled ?? existing?.aiEnabled ?? true,
      };
      const config = await storage.saveBusinessConfig(configToSave);
      res.json(config);
    } catch (error) {
      res.status(400).json({ message: "Invalid configuration data" });
    }
  });

  app.patch("/api/config/ai-toggle", async (req, res) => {
    try {
      const { aiEnabled } = req.body;
      await storage.updateAiToggle(aiEnabled);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update AI toggle" });
    }
  });

  // Product Routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(data);
      res.json(product);
    } catch (error) {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.patch("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertProductSchema.parse(req.body);
      const product = await storage.updateProduct(id, data);
      res.json(product);
    } catch (error) {
      res.status(400).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteProduct(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  app.post("/api/products/bulk", async (req, res) => {
    try {
      const { products } = req.body;
      if (!Array.isArray(products)) {
        return res.status(400).json({ message: "Invalid data format" });
      }
      const validatedProducts = products.map((p) => insertProductSchema.parse(p));
      const created = await storage.createProductsBulk(validatedProducts);
      res.json(created);
    } catch (error) {
      res.status(400).json({ message: "Failed to import products" });
    }
  });

  // Sales Routes
  app.get("/api/sales", async (req, res) => {
    try {
      const sales = await storage.getSales();
      res.json(sales);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sales" });
    }
  });

  app.post("/api/sales", async (req, res) => {
    try {
      const data = insertSaleSchema.parse(req.body);
      const sale = await storage.createSale(data);
      res.json(sale);
    } catch (error) {
      res.status(400).json({ message: "Invalid sale data" });
    }
  });

  app.patch("/api/sales/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const sale = await storage.updateSale(id, req.body);
      res.json(sale);
    } catch (error) {
      res.status(500).json({ message: "Failed to update sale" });
    }
  });

  // WhatsApp Routes
  app.get("/api/whatsapp/session", async (req, res) => {
    try {
      const session = await storage.getWhatsappSession();
      if (!session) {
        return res.json({
          sessionId: "",
          status: "disconnected",
          qrCode: null,
        });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  app.post("/api/whatsapp/connect", async (req, res) => {
    try {
      await initializeWhatsApp();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to initialize WhatsApp" });
    }
  });

  app.post("/api/whatsapp/disconnect", async (req, res) => {
    try {
      await disconnectWhatsApp();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to disconnect WhatsApp" });
    }
  });


  const httpServer = createServer(app);

  return httpServer;
}
