# 🚀 QUICK START GUIDE - Backend API Server

## 📋 Prerequisites

- Node.js 20+ installed
- npm installed

## ⚡ Quick Start

### 1. Start Backend Server (Development Mode)

```bash
npm run server:dev
```

✅ Server will start on `http://localhost:3001`
✅ Hot reload enabled (auto-restarts on code changes)

### 2. Test the API

**Option A: Using curl**
```bash
# Get all products
curl http://localhost:3001/api/products

# Create a product
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Product", "category": "Electronics", "rate_per_unit": 100, "current_stock": "10"}'
```

**Option B: Run automated tests**
```bash
npm run server:test
```

**Option C: Use Postman/Thunder Client**
- Import endpoint: `http://localhost:3001/api/products`
- Test GET, POST, PUT, DELETE requests

## 📡 Available Endpoints

### Health Check
```
GET http://localhost:3001/health
```

### Products API
```
GET    http://localhost:3001/api/products
GET    http://localhost:3001/api/products/:id
POST   http://localhost:3001/api/products
PUT    http://localhost:3001/api/products/:id
DELETE http://localhost:3001/api/products/:id
GET    http://localhost:3001/api/products/categories
```

## 🧪 Testing Examples

### 1. Get All Products
```bash
curl http://localhost:3001/api/products
```

### 2. Search Products
```bash
curl "http://localhost:3001/api/products?search=laptop"
```

### 3. Filter by Category
```bash
curl "http://localhost:3001/api/products?category=Electronics"
```

### 4. Create Product
```bash
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "category": "Electronics",
    "unit_type": "piece",
    "rate_per_unit": 50000,
    "current_stock": "5",
    "min_stock_alert": "2",
    "track_inventory": 1
  }'
```

### 5. Update Product
```bash
curl -X PUT http://localhost:3001/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Laptop",
    "rate_per_unit": 55000
  }'
```

### 6. Get Single Product
```bash
curl http://localhost:3001/api/products/1
```

### 7. Delete Product
```bash
curl -X DELETE http://localhost:3001/api/products/1
```

### 8. Get Categories
```bash
curl http://localhost:3001/api/products/categories
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error type",
  "message": "Error description"
}
```

## 🗂️ Project Structure

```
server/
├── api/
│   ├── controllers/          # Request handlers
│   └── routes/               # API routes
├── database/
│   ├── schemas/              # Table definitions
│   └── services/             # Business logic
├── tests/
│   └── products.test.ts      # API tests
└── index.ts                  # Server entry point
```

## 🛠️ npm Scripts

```bash
# Development (with hot reload)
npm run server:dev

# Production
npm run server

# Run tests
npm run server:test

# Run tests in watch mode
npm run server:test:watch
```

## 📝 Database Location

- **Development:** `server/database/app.db`
- **Tests:** In-memory SQLite (no file created)

## 🔧 Configuration

Create `.env` file in project root:

```env
PORT=3001
DB_PATH=./server/database/app.db
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

## 🎯 Next Steps

1. ✅ Backend is running independently
2. ✅ Test APIs using curl/Postman
3. ✅ Run automated tests
4. 🔄 Connect frontend to backend (see PRODUCTION_SEPARATION_GUIDE.md)

## 📚 Documentation

- **Full Backend Guide:** `server/README.md`
- **Architecture Guide:** `PRODUCTION_SEPARATION_GUIDE.md`
- **API Tests:** `server/tests/products.test.ts`

## 💡 Tips

### Using Thunder Client (VS Code Extension)
1. Install Thunder Client extension
2. Create new request
3. Set URL: `http://localhost:3001/api/products`
4. Test GET, POST, PUT, DELETE

### Using Postman
1. Import collection with base URL: `http://localhost:3001`
2. Create requests for each endpoint
3. Test and save responses

### Debugging
- Check console output for logs
- All requests are logged with timestamps
- Database queries are logged in verbose mode

## ⚠️ Common Issues

### Port Already in Use
```bash
# Change port in .env file
PORT=3002
```

### Database Locked
```bash
# Stop all running server instances
# Delete server/database/app.db
# Restart server (new database will be created)
```

## ✅ Success Indicators

When server starts successfully, you'll see:

```
✅ [Server] Database initialized
✅ [Server] Products table created
✅ [Server] Backend server running!

   📡 API URL:     http://localhost:3001
   ❤️  Health:     http://localhost:3001/health
   📦 Products:    http://localhost:3001/api/products

   📂 Database:    server/database/app.db

   Press Ctrl+C to stop
```

## 🎉 You're Ready!

Your backend server is now running independently and can be tested separately from the frontend!
