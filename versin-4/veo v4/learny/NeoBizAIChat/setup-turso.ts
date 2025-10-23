import { createClient } from "@libsql/client";
import * as readline from "readline/promises";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

async function setupDatabase() {
  // Safety check: only run in development or with explicit confirmation
  if (process.env.NODE_ENV === "production") {
    console.error("❌ ERROR: Cannot run this script in production!");
    console.error("This script drops all tables and should never be used in production.");
    console.error("Use drizzle-kit migrations instead for production databases.");
    process.exit(1);
  }

  console.log("⚠️  DANGER: This script will DROP ALL TABLES and create fresh ones!");
  console.log("This should ONLY be run on a fresh/development database.");
  console.log("All existing data will be permanently lost!\n");

  // Require explicit confirmation
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question("Type 'DELETE ALL DATA' to confirm: ");
  rl.close();

  if (answer !== "DELETE ALL DATA") {
    console.log("\n❌ Setup cancelled. No changes were made.");
    client.close();
    process.exit(0);
  }

  console.log("\nProceeding with database setup...\n");

  try {
    // Drop existing tables if they exist
    console.log("Dropping existing tables if they exist...");
    await client.execute("DROP TABLE IF EXISTS whatsapp_session");
    await client.execute("DROP TABLE IF EXISTS sales");
    await client.execute("DROP TABLE IF EXISTS products");
    await client.execute("DROP TABLE IF EXISTS business_config");
    await client.execute("DROP TABLE IF EXISTS businesses");
    await client.execute("DROP TABLE IF EXISTS bank_details");
    console.log("✓ Old tables dropped\n");

    // Create business_config table
    console.log("Creating tables...");
    await client.execute(`
      CREATE TABLE business_config (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        business_name TEXT NOT NULL,
        business_description TEXT NOT NULL,
        ai_instructions TEXT NOT NULL,
        gemini_api_key TEXT NOT NULL,
        bank_details TEXT,
        ai_enabled INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER DEFAULT (unixepoch()),
        updated_at INTEGER DEFAULT (unixepoch())
      )
    `);

    // Create products table
    await client.execute(`
      CREATE TABLE products (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        stock INTEGER DEFAULT 0,
        created_at INTEGER DEFAULT (unixepoch())
      )
    `);

    // Create sales table
    await client.execute(`
      CREATE TABLE sales (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        customer_phone TEXT NOT NULL,
        customer_name TEXT,
        item_name TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        total_amount REAL NOT NULL,
        payment_confirmed INTEGER NOT NULL DEFAULT 0,
        admin_confirmed INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER DEFAULT (unixepoch())
      )
    `);

    // Create whatsapp_session table
    await client.execute(`
      CREATE TABLE whatsapp_session (
        id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
        session_id TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'disconnected',
        qr_code TEXT,
        last_connected INTEGER,
        created_at INTEGER DEFAULT (unixepoch()),
        updated_at INTEGER DEFAULT (unixepoch())
      )
    `);

    console.log("✅ All tables created successfully!");
    console.log("\nYour Turso database is now set up and ready to use.");
  } catch (error) {
    console.error("❌ Error setting up database:", error);
    throw error;
  } finally {
    client.close();
  }
}

setupDatabase().catch((error) => {
  console.error("❌ Setup failed:", error);
  process.exit(1);
});
