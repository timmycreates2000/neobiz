# NeoBiz AI Chat - WhatsApp Business Assistant

## Overview
NeoBiz AI Chat is a comprehensive WhatsApp business assistant powered by Gemini AI. It enables business owners to automate customer interactions, manage products, track sales, and process payments through WhatsApp messaging.

## Current State
The application is fully functional with all MVP features implemented:
- WhatsApp connection via QR code using Baileys library
- Gemini AI integration for intelligent customer service
- Product catalog management with Excel import/export
- Sales tracking with admin confirmation
- Real-time session management
- Dark/light theme support

## Features

### 1. WhatsApp Connection
- **QR Code Connection**: Generate QR code for easy WhatsApp linking
- **Session Persistence**: WhatsApp session persists across app restarts
- **Status Monitoring**: Real-time connection status updates
- **Auto-reconnect**: Handles disconnections gracefully
- **Baileys Integration**: Uses @whiskeysockets/baileys for reliable cloud-based WhatsApp connection

### 2. Business Configuration
- **Gemini API Key**: Users provide their own Gemini API key
- **Business Profile**: Name, description, and personality instructions
- **AI Instructions**: Customize how the AI assistant responds to customers
- **Payment Details**: Bank account information to share with customers
- **AI Toggle**: Enable/disable AI responses globally

### 3. Product Management
- **CRUD Operations**: Add, edit, delete products
- **Excel Import**: Bulk upload products from Excel files
- **Excel Export**: Download product catalog
- **Inventory Tracking**: Stock levels for each product
- **Price Management**: Set and update product prices

### 4. Sales Dashboard
- **Real-time Tracking**: Monitor all customer purchases
- **Payment Status**: Track payment confirmations from customers
- **Admin Confirmation**: Manual verification of completed sales
- **Revenue Analytics**: View total sales and confirmed revenue
- **Excel Reports**: Export sales data for accounting

### 5. AI Assistant Workflow
1. Customer messages on WhatsApp
2. AI responds with business context and product info
3. When ready to purchase, AI shares bank details
4. Customer confirms payment
5. AI creates sale record with payment confirmed
6. Admin reviews and confirms in dashboard

## Architecture

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter for SPA navigation
- **Styling**: Tailwind CSS + Shadcn UI components
- **State**: TanStack Query for server state
- **Forms**: React Hook Form with Zod validation
- **Theme**: Custom dark/light mode with ThemeProvider

### Backend
- **Runtime**: Node.js with Express
- **WhatsApp**: @whiskeysockets/baileys for WebSocket-based WhatsApp API
- **AI**: Google Gemini AI (gemini-2.5-flash model)
- **Storage**: SQLite database (local or Turso) with Drizzle ORM
- **File Processing**: xlsx library for Excel import/export
- **QR Generation**: qrcode library for WhatsApp connection

### Data Models
- **BusinessConfig**: Business details, AI settings, API keys
- **Product**: Name, description, price, stock
- **Sale**: Customer info, items, payment status, confirmation
- **WhatsappSession**: Session ID, status, QR code, pairing code

## API Endpoints

### Configuration
- `GET /api/config` - Get business configuration
- `POST /api/config` - Save/update configuration
- `PATCH /api/config/ai-toggle` - Toggle AI on/off

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create product
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/products/bulk` - Bulk import products

### Sales
- `GET /api/sales` - List all sales
- `POST /api/sales` - Create sale
- `PATCH /api/sales/:id` - Update sale (admin confirmation)

### WhatsApp
- `GET /api/whatsapp/session` - Get current session status
- `POST /api/whatsapp/connect` - Initialize WhatsApp connection
- `POST /api/whatsapp/disconnect` - Terminate session

## Environment Variables
- `GEMINI_API_KEY` - (Optional) Fallback Gemini API key
- `SESSION_SECRET` - Express session secret
- `TURSO_DATABASE_URL` - (Optional) Turso database URL, uses local SQLite if not set
- `TURSO_AUTH_TOKEN` - (Optional) Turso auth token, uses local SQLite if not set

## User Workflow

### Setup Process
1. Navigate to Configuration page
2. Enter Gemini API key from Google AI Studio
3. Fill in business name and description
4. Write AI personality instructions
5. Add bank account details for payments
6. Go to Connection page and scan QR code
7. Add products via Products page or Excel import
8. Monitor sales in Sales dashboard

### Customer Interaction Flow
1. Customer messages business on WhatsApp
2. AI greets and provides product information
3. Customer asks about products
4. AI describes products from catalog
5. Customer wants to purchase
6. AI provides bank account details
7. Customer makes payment and says "confirm"
8. AI creates sale record
9. Admin sees sale in dashboard
10. Admin confirms sale completion


## Technical Decisions

### Why PostgreSQL Database?
- Persistent storage across app restarts
- Full ACID compliance for reliable data
- Easy to scale and backup
- Drizzle ORM for type-safe queries
- All CRUD operations abstracted in IStorage interface

### Why Baileys (@whiskeysockets/baileys)?
- No official WhatsApp Business API required
- Works with personal WhatsApp accounts
- Free and open-source
- WebSocket-based connection (no Puppeteer/headless browser needed)
- Works reliably in cloud environments like Replit
- Session persistence through file-based auth state

### Why Gemini AI?
- User provides own API key (no cost to app)
- Fast response times
- Excellent instruction following
- JSON mode for structured outputs
- Multi-turn conversation support

## Design System
- **Colors**: Professional blue primary, green for success, yellow for warnings
- **Typography**: Inter for UI, JetBrains Mono for code/technical
- **Spacing**: Consistent 4, 6, 8, 12, 16 units
- **Components**: All from Shadcn UI for consistency
- **Interactions**: Subtle elevations on hover/active states
- **Responsive**: Mobile-first with sidebar collapse

## Recent Changes
- October 22, 2025: Fixed WhatsApp disconnect and database configuration
  - Fixed disconnect function to properly remove auth files for fresh QR code generation
  - Updated database config to support local SQLite fallback (no Turso required)
  - Added auth_state field to whatsapp_session table for future enhancements
  - Created .gitignore to exclude database and auth files from version control
- October 21, 2025: Initial implementation with all MVP features
  - Full frontend with sidebar navigation, theme toggle
  - Complete WhatsApp integration with QR code generation
  - Gemini AI assistant with business context
  - Product and sales management with Excel support

## Next Steps (Post-MVP)
- Implement Turso database for persistence
- Add multi-user support with authentication
- Customer conversation history and CRM
- Analytics dashboard with charts
- Automated inventory management
- Webhook notifications for sales
- Custom domain support
- Rate limiting and security enhancements
