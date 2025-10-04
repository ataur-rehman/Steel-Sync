# 🚀 How to Run Frontend and Backend

## Prerequisites
- Node.js installed
- All dependencies installed (`npm install`)

---

## 🎯 Running the Application

You need **TWO separate terminal windows** running simultaneously.

### Terminal 1️⃣ - Backend Server (Port 3001)

```powershell
npm run server:dev
```

**What this does:**
- Starts Express.js backend API server
- Runs on `http://localhost:3001`
- Provides REST API endpoints for products
- Connects to SQLite database
- Hot reload enabled (auto-restarts on code changes)

**Expected Output:**
```
🔧 [Server] Initializing database...
✅ [Server] Database initialized successfully
✅ [Server] Products schema initialized
🚀 [Server] Backend API server running on http://localhost:3001
📡 [Server] Health check: GET http://localhost:3001/api/health
```

**Troubleshooting:**
- If port 3001 is busy: Kill the process or change PORT in `server/index.ts`
- If database errors: Check that `server/database/app.db` path is correct

---

### Terminal 2️⃣ - Frontend Tauri App (Port 5173)

**Wait for backend to start successfully, then run:**

```powershell
npm run tauri dev
```

**What this does:**
- Starts Vite development server on `http://localhost:5173`
- Launches Tauri desktop application
- Frontend makes HTTP API calls to backend at `http://localhost:3001`
- Hot reload enabled (auto-updates on code changes)

**Expected Output:**
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose

(Tauri window opens)
```

**Troubleshooting:**
- If connection refused errors: Make sure backend (Terminal 1) is running
- If Tauri build errors: Run `npm install` and ensure Rust is installed

---

## 🔍 Verify It's Working

### 1. Check Backend Health
Open browser: http://localhost:3001/api/health

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-10-03T..."
}
```

### 2. Check Backend Products API
Open browser: http://localhost:3001/api/products

**Expected Response:**
```json
{
  "success": true,
  "data": [...products...],
  "total": 123
}
```

### 3. Check Frontend
- Tauri window should open automatically
- Navigate to Products page
- You should see products loading from backend
- Check browser console (F12) - no "ERR_CONNECTION_REFUSED" errors

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────┐
│  FRONTEND (Tauri + React + Vite)        │
│  Port: 5173                             │
│  Location: src/                         │
│                                         │
│  - UI Components                        │
│  - API Client (productsApi.ts)          │
│  - Makes HTTP calls to backend          │
└─────────────┬───────────────────────────┘
              │
              │ HTTP Requests
              │ (fetch API)
              ▼
┌─────────────────────────────────────────┐
│  BACKEND (Express.js + SQLite)          │
│  Port: 3001                             │
│  Location: server/                      │
│                                         │
│  - REST API Endpoints                   │
│  - Business Logic (Services)            │
│  - Database Access                      │
└─────────────────────────────────────────┘
```

---

## 🛑 Stopping the Servers

### Stop Backend (Terminal 1):
```powershell
Ctrl + C
```

### Stop Frontend (Terminal 2):
```powershell
Ctrl + C
```

---

## 🔧 Production Build

### Build Backend:
```powershell
npm run server:build
```
Output: Compiled TypeScript in `server/dist/`

### Build Frontend + Tauri:
```powershell
npm run build-production
```
Output: Desktop installer in `src-tauri/target/release/`

---

## 📝 npm Scripts Reference

### Frontend Scripts:
- `npm run dev` - Vite dev server only
- `npm run tauri dev` - Vite + Tauri desktop app
- `npm run build` - Build frontend
- `npm run build-production` - Build frontend + Tauri installer

### Backend Scripts:
- `npm run server` - Start backend (production mode)
- `npm run server:dev` - Start backend (dev mode with hot reload)
- `npm run server:test` - Run backend API tests
- `npm run server:test:watch` - Run tests in watch mode

---

## ✅ Quick Checklist

Before running:
- [ ] Backend dependencies installed in `server/`
- [ ] Frontend dependencies installed in root
- [ ] Port 3001 is available
- [ ] Port 5173 is available
- [ ] Database file exists at `server/database/app.db`

Running:
- [ ] Terminal 1: Backend running on port 3001
- [ ] Terminal 2: Frontend running on port 5173
- [ ] No connection errors in console
- [ ] Products page loads successfully

---

## 🆘 Common Issues

### "ERR_CONNECTION_REFUSED"
**Problem:** Frontend can't connect to backend
**Solution:** Make sure backend is running in Terminal 1

### "Port 3001 already in use"
**Problem:** Backend port is occupied
**Solution:** 
```powershell
# Find and kill the process
netstat -ano | findstr :3001
taskkill /PID <process_id> /F
```

### "Cannot find module 'express'"
**Problem:** Backend dependencies not installed
**Solution:**
```powershell
cd server
npm install
cd ..
```

### Database errors
**Problem:** Database path or schema issues
**Solution:** Check `server/index.ts` DB_PATH configuration

---

## 📞 Need Help?

Check these files for more details:
- `server/README.md` - Backend documentation
- `QUICK_START_BACKEND.md` - Backend setup guide
- `PRODUCTION_SEPARATION_GUIDE.md` - Architecture details
