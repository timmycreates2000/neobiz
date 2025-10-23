# NeoBiz AI Chat - WhatsApp Business Assistant

## Overview

NeoBiz AI Chat is a WhatsApp-based business automation platform that integrates Google's Gemini AI to provide intelligent customer service. The application enables businesses to connect their WhatsApp accounts, manage product catalogs, track sales, and automate customer interactions through AI-powered responses. The system handles the complete sales flow from customer inquiries through payment confirmation and admin verification.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React with TypeScript**: Provides type-safe component development and compile-time error checking
- **Vite**: Modern build tool offering fast hot module replacement and optimized production builds
- **Wouter**: Lightweight client-side router (alternative to React Router) for navigation between pages
- **TanStack React Query**: Server state management with automatic caching, background refetching, and optimistic updates

**UI Component System**
- **shadcn/ui**: Pre-built accessible components based on Radix UI primitives, providing consistent design patterns
- **Radix UI**: Unstyled, accessible component primitives for complex UI patterns (dialogs, dropdowns, forms)
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens defined in theme configuration
- **Design Philosophy**: Modern SaaS aesthetic inspired by Linear, Vercel, and Supabase with utility-focused productivity interface

**State Management Strategy**
- Server state managed via React Query with 5-second polling for real-time session updates
- Local UI state handled through React hooks (useState, useEffect)
- Form validation using React Hook Form with Zod schemas for type-safe validation
- Theme persistence to localStorage for light/dark mode preferences

**Key Features**
- Responsive sidebar navigation that collapses to sheet modal on mobile
- Real-time WhatsApp connection status polling
- Toast notifications for user feedback on actions
- Modal dialogs for CRUD operations on products
- Excel import/export using XLSX library for bulk data operations

### Backend Architecture

**Server Framework**
- **Express.js**: Lightweight HTTP server with middleware support for routing and request handling
- **Node.js with ES modules**: Modern JavaScript runtime using import/export syntax
- **TypeScript**: Type safety across entire backend codebase

**API Design Pattern**
- RESTful API with resource-based routing (`/api/config`, `/api/products`, `/api/sales`, `/api/whatsapp`)
- JSON request/response format for all endpoints
- Middleware pipeline for request logging, body parsing, and error handling
- Custom request logging capturing method, path, status code, duration, and response preview

**WhatsApp Integration**
- **Baileys Library** (`@whiskeysockets/baileys`): Cloud-based WhatsApp Web API implementation
- Multi-file authentication state persistence in `.wwebjs_auth/baileys_auth` directory
- QR code generation using `qrcode` package for WhatsApp Web connection
- Session management with automatic reconnection on disconnect
- Event-driven architecture for handling connection updates and incoming messages

**AI Integration**
- **Google Gemini AI** (`@google/genai`): Natural language processing for customer interactions
- User-provided API keys stored in business configuration
- Context-aware responses using business information, product catalog, and payment details
- Structured prompts combining system instructions with real-time business data

**Data Layer**
- **Drizzle ORM**: Type-safe database queries with schema-first approach
- **Storage Abstraction**: Interface-based storage pattern (`IStorage`) allowing multiple implementations
- **Database Implementation**: `DbStorage` class provides Drizzle-based persistence
- **In-Memory Fallback**: `MemStorage` class available for testing or development without database

**Business Logic Flow**
1. WhatsApp messages trigger webhook to `handleIncomingMessage` function
2. AI assistant retrieves business config and product catalog from storage
3. Gemini generates contextual response based on conversation history
4. Payment confirmations create sale records with `paymentConfirmed` flag
5. Admin manually reviews and confirms sales via dashboard

### External Dependencies

**Database**
- **Turso/LibSQL** (`@libsql/client`): SQLite-based edge database with optional cloud sync
- Falls back to local SQLite file (`file:local.db`) when Turso credentials not provided
- Environment-based configuration via `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`
- Drizzle Kit for schema migrations and database push operations

**Third-Party Services**
- **Google Gemini AI**: Requires user-provided `GEMINI_API_KEY` for natural language processing
- **WhatsApp**: Connection established through Baileys library without official API dependency
- No authentication service (single-user application)
- No payment gateway integration (manual payment verification)

**Key Libraries**
- **Validation**: Zod for runtime type checking and schema validation
- **File Processing**: Multer for file uploads, XLSX for Excel import/export
- **UI Components**: Complete Radix UI suite for accessible interactive components
- **Error Handling**: `@hapi/boom` for HTTP error responses
- **Utilities**: nanoid for ID generation, pino for logging, class-variance-authority for component variants

**Development Tools**
- **Build**: esbuild for server bundling, Vite for client bundling
- **Type Checking**: TypeScript compiler with strict mode enabled
- **Database Tools**: Drizzle Kit for migrations with `db:push` script
- **Development Server**: tsx for running TypeScript directly in development mode

**Database Schema**
- `business_config`: Single-row configuration table for business settings and AI instructions
- `products`: Product catalog with name, description, price, and stock tracking
- `sales`: Sales transactions with customer info, payment status, and admin confirmation
- `whatsapp_session`: WhatsApp connection state including QR code and session status
- Uses UUID-style text IDs and Unix timestamp integers for dates