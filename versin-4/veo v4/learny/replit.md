# NeoBiz AI Chat - WhatsApp Business Assistant

## Overview

NeoBiz AI Chat is a WhatsApp-based business automation platform that integrates Google's Gemini AI to provide intelligent customer service. The application enables businesses to connect their WhatsApp account, manage product catalogs, track sales, and automate customer interactions through AI-powered responses. Built as a full-stack web application, it provides a comprehensive dashboard for business configuration, product management, and sales monitoring.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React** with TypeScript for type-safe UI development
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack React Query** for server state management and data fetching

**UI Component System**
- **shadcn/ui** components built on Radix UI primitives
- **Tailwind CSS** for styling with custom design tokens
- **Theme Support**: Light and dark mode with persistent user preferences
- **Design System**: Modern SaaS approach inspired by Linear, Vercel, and Supabase

**State Management Strategy**
- Server state managed through React Query with automatic caching and invalidation
- Local UI state managed through React hooks
- Form state handled by React Hook Form with Zod validation
- Theme state persisted to localStorage

**Key UI Features**
- Responsive sidebar navigation with mobile sheet support
- Real-time session polling for WhatsApp connection status
- Toast notifications for user feedback
- Modal dialogs for product CRUD operations
- Excel import/export functionality using XLSX library

### Backend Architecture

**Server Framework**
- **Express.js** for HTTP server and API routing
- **Node.js** runtime with ES modules
- **TypeScript** for type safety across the stack

**API Design Pattern**
- RESTful API endpoints organized by resource (config, products, sales, whatsapp)
- JSON request/response format
- Middleware for request logging and error handling
- File upload support via Multer for Excel imports

**WhatsApp Integration**
- **whatsapp-web.js** library for WhatsApp Web protocol
- Puppeteer for headless browser automation
- LocalAuth strategy for persistent session storage
- QR code generation for pairing
- Event-driven message handling

**AI Integration**
- **Google Gemini AI** via `@google/genai` SDK
- User-provided API keys stored in business configuration
- Context-aware prompts including business info and product catalog
- Streaming chat functionality for customer interactions

**Business Logic Layers**
- Storage abstraction layer with interface-based design
- Gemini assistant module for AI response generation
- WhatsApp client management with connection lifecycle handling
- Session state management for WhatsApp connectivity

### Data Storage

**Database System**
- **PostgreSQL** as the primary database
- **Drizzle ORM** for type-safe database queries and schema management
- **@neondatabase/serverless** driver for PostgreSQL connections

**Schema Design**
- `business_config`: Single-row configuration table for business settings and API keys
- `products`: Product catalog with name, description, price, and stock
- `sales`: Transaction records with customer info, payment status, and admin confirmation
- `whatsapp_session`: Connection state and QR code storage

**Data Access Pattern**
- Storage interface (`IStorage`) defines contract for data operations
- Database-backed implementation (`DbStorage`) using Drizzle ORM
- In-memory fallback implementation available for testing
- Zod schemas shared between client and server for validation

**Migration Management**
- Drizzle Kit for schema migrations
- Migration files stored in `/migrations` directory
- Push-based deployment strategy via `db:push` script

### External Dependencies

**Third-Party Services**
- **Google Gemini AI**: Conversational AI for customer interactions (requires user API key)
- **WhatsApp Business**: Message platform integration via unofficial web client
- **PostgreSQL Database**: Primary data storage (expects `DATABASE_URL` environment variable)

**Key NPM Packages**
- **whatsapp-web.js**: WhatsApp Web client automation
- **@google/genai**: Official Google Generative AI SDK
- **drizzle-orm**: TypeScript ORM with PostgreSQL support
- **@radix-ui/***: Headless UI component primitives
- **qrcode**: QR code generation for WhatsApp pairing
- **xlsx**: Excel file parsing and generation
- **zod**: Runtime type validation and schema definition

**Browser Requirements**
- Puppeteer runs headless Chromium for WhatsApp Web
- Requires specific flags for containerized environments (no-sandbox, disable-setuid-sandbox)

**Environment Configuration**
- `DATABASE_URL`: PostgreSQL connection string (required)
- `GEMINI_API_KEY`: Optional fallback, users provide their own keys
- `NODE_ENV`: Environment mode (development/production)