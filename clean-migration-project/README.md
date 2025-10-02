# Clean Migration Project

A clean, well-structured full-stack application with proper separation of concerns and a single database schema approach.

## 🏗️ Project Structure

```
clean-migration-project/
├── src/
│   ├── client/           # React frontend
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── server/           # Express backend
│   │   ├── main.ts       # Server entry point
│   │   ├── database/     # Database layer
│   │   │   ├── schema.sql     # Single schema file (no migrations)
│   │   │   └── connection.ts  # Database service
│   │   ├── routes/       # API routes
│   │   └── services/     # Business logic
│   └── shared/           # Shared types and utilities
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## ✨ Key Features

- **Single Schema File**: No migrations, no scripts - just one clean `schema.sql` file
- **Proper Separation**: Clean separation between frontend, backend, and database layers
- **TypeScript**: Full TypeScript support for both frontend and backend
- **No Redundancy**: No duplicate functions or conflicting logic
- **Modern Stack**: React + Express + SQLite + TypeScript

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the backend server:
```bash
npm run dev:server
```

3. Start the frontend (in a new terminal):
```bash
npm run dev
```

### URLs
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api
- Health Check: http://localhost:3001/api/health

## 📊 Database Schema

The database schema is defined in a single file: `src/server/database/schema.sql`

### Core Tables:
- **products** - Product inventory
- **customers** - Customer information
- **vendors** - Supplier information  
- **invoices** - Sales invoices
- **invoice_items** - Line items for invoices
- **purchase_orders** - Purchase orders
- **purchase_order_items** - Purchase order line items
- **payments** - Payment records
- **stock_movements** - Inventory tracking
- **customer_ledger** - Customer account ledger

## 📦 Available Scripts

- `npm run dev` - Start frontend development server
- `npm run dev:server` - Start backend server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🔄 Migration Process

This project follows a page-by-page migration approach:

1. ✅ Setup clean project structure
2. ✅ Create consolidated database schema  
3. ✅ Build database service layer
4. ✅ Setup backend API foundation
5. 🔄 **Next**: Analyze and migrate first page

Each page will be migrated individually, ensuring it works perfectly before moving to the next one.

## 🛡️ Data Integrity

- All tables have proper foreign key constraints
- NOT NULL constraints on critical fields
- Indexes for performance optimization
- Consistent data types and naming conventions

## 🏆 Benefits Over Previous Project

- ❌ No migration files or scripts
- ❌ No redundant code or duplicate functions
- ❌ No data inconsistency issues
- ✅ Single source of truth for schema
- ✅ Clean, maintainable codebase
- ✅ Proper error handling
- ✅ Type safety throughout