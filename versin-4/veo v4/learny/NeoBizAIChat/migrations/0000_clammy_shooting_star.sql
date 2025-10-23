CREATE TABLE "business_config" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"business_name" text NOT NULL,
	"business_description" text NOT NULL,
	"ai_instructions" text NOT NULL,
	"gemini_api_key" text NOT NULL,
	"bank_details" text,
	"ai_enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"price" real NOT NULL,
	"stock" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sales" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_phone" text NOT NULL,
	"customer_name" text,
	"item_name" text NOT NULL,
	"price" real NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"total_amount" real NOT NULL,
	"payment_confirmed" boolean DEFAULT false NOT NULL,
	"admin_confirmed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "whatsapp_session" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" text NOT NULL,
	"status" text DEFAULT 'disconnected' NOT NULL,
	"qr_code" text,
	"pairing_code" text,
	"last_connected" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "whatsapp_session_session_id_unique" UNIQUE("session_id")
);
