# NeoBiz AI Chat - WhatsApp Business Assistant

## Project Overview
This is a WhatsApp Business Assistant application powered by Google Gemini AI. It enables business owners to automate customer interactions, manage products, track sales, and process payments through WhatsApp messaging.

## Project Location
The application is located in: `veo v4/learny/NeoBizAIChat/`

## Features
- **WhatsApp Integration**: Connect via QR code using Baileys library
- **AI Assistant**: Gemini-powered customer service automation
- **Product Management**: CRUD operations with Excel import/export
- **Sales Tracking**: Real-time sales monitoring with admin confirmation
- **Theme Support**: Dark/light mode with theme toggle

## Tech Stack
### Frontend
- React 18 with TypeScript
- Vite for development and building
- Wouter for routing
- TailwindCSS + Shadcn UI components
- TanStack Query for state management

### Backend
- Node.js 20 with Express
- TypeScript
- SQLite database (local) with Drizzle ORM
- Baileys for WhatsApp connection
- Google Gemini AI integration

## Project Structure
```
veo v4/learny/NeoBizAIChat/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Route pages
│   │   └── lib/         # Utilities
│   └── index.html
├── server/          # Express backend
│   ├── index.ts         # Server entry point
│   ├── routes.ts        # API routes
│   ├── db.ts            # Database connection
│   ├── whatsapp.ts      # WhatsApp integration
│   └── gemini-assistant.ts  # AI assistant
├── shared/          # Shared types and schemas
└── migrations/      # Database migrations
```

## Development Setup
The application is configured to run on port 5000 with the following workflow:
- Command: `npm run dev`
- Development server binds to `0.0.0.0:5000`
- Vite is configured with `allowedHosts: true` for Replit proxy support
- HMR (Hot Module Replacement) is enabled

## Database
- Uses local SQLite database (`local.db`)
- Optional Turso database support via environment variables
- Drizzle ORM for type-safe queries
- Schema includes: BusinessConfig, Products, Sales, WhatsAppSession

## Environment Variables (Optional)
- `GEMINI_API_KEY`: Fallback Gemini API key (users can provide their own in the UI)
- `SESSION_SECRET`: Express session secret
- `TURSO_DATABASE_URL`: Optional Turso database URL
- `TURSO_AUTH_TOKEN`: Optional Turso auth token

## Deployment
Configured as a VM deployment:
- Build command: `npm run build`
- Start command: `npm start`
- Deployment target: vm (maintains WhatsApp session state)

## Key Files
- `package.json`: Dependencies and scripts
- `vite.config.ts`: Vite configuration with Replit plugins
- `drizzle.config.ts`: Database configuration
- `tsconfig.json`: TypeScript configuration
- `.gitignore`: Git ignore patterns for auth files and database

## Recent Setup (October 23, 2025)
- Installed Node.js 20
- Installed all npm dependencies
- Created .gitignore file
- Initialized database schema with clean state
- Configured development workflow on port 5000
- Configured deployment settings (VM for session persistence)
- Verified QR code generation is working
- Cleaned all test/demo data for fresh startup
- Verified all pages are working correctly with empty state

## User Workflow
1. Navigate to Configuration page to set up Gemini API key and business details
2. Go to Connection page and scan QR code with WhatsApp
3. Add products via Products page or Excel import
4. Monitor sales in Sales dashboard
5. AI assistant automatically handles customer inquiries on WhatsApp

## Current State
- **Database**: Clean and empty, ready for first-time setup
- **Products**: No products configured (0 in inventory)
- **Sales**: No sales recorded
- **Configuration**: Not configured (awaiting user input)
- **WhatsApp**: Fresh QR code ready for connection
- **Auth Files**: Clean (no previous sessions)

## Notes
- The application uses a file-based auth system for WhatsApp sessions
- All auth files and database are excluded from git
- The app is fully functional and ready for use in the Replit environment
- QR code is automatically generated on first load
- All test data has been removed for a clean startup experience
