# Optional Enhancements for Invoice System

**Priority:** LOW (Non-blocking, invoice system is 100% functional without these)

---

## 1. Create Products API Frontend Wrapper

### Current State
- ✅ Backend products API **EXISTS** and works (`/api/products`)
- ❌ Frontend `productsApi.ts` wrapper **DOES NOT EXIST**
- ⚠️ Invoice components currently use direct database calls for products

### Impact
**Low** - Invoices work perfectly. This is only needed for full API consistency.

### Implementation
Create `src/services/api/productsApi.ts`:

```typescript
/**
 * Products API Service
 * Frontend API layer for products
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function getProducts(params?: {
  search?: string;
  category?: string;
  status?: string;
}): Promise<any> {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.category) queryParams.append('category', params.category);
  if (params?.status) queryParams.append('status', params.status);
  
  const url = `${API_BASE_URL}/api/products?${queryParams}`;
  const response = await fetch(url);
  return response.json();
}

export async function getProduct(id: number): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/products/${id}`);
  return response.json();
}

export async function getProductCategories(): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/products/categories`);
  return response.json();
}
```

### Files to Update
1. `src/components/billing/InvoiceForm.tsx`:
   - Line ~706: Replace database call with `getProducts()`
   - Line ~739: Replace database call with `getProducts()`
   
2. `src/components/billing/InvoiceDetails.tsx`:
   - Line ~372: Replace database call with `getProducts()`

### Estimated Time
15-30 minutes

---

## 2. Stock Movements API Implementation

### Current State
- ❌ Stock movements backend API **DOES NOT EXIST**
- ⚠️ Feature disabled in InvoiceList.tsx with user notification

### Impact
**Low** - This is a separate inventory tracking feature, not core to invoicing.

### Required Implementation
This would require creating an entirely new system:

1. **Backend:**
   - `server/database/schemas/stock_movements.schema.ts`
   - `server/database/services/stock_movements.service.ts`
   - `server/api/controllers/stock_movements.controller.ts`
   - `server/api/routes/stock_movements.routes.ts`

2. **Frontend:**
   - `src/services/api/stockMovementsApi.ts`
   - Update `InvoiceList.tsx` to use the API

### Estimated Time
2-4 hours (full implementation)

### Note
This is an **Inventory Management** feature, not an Invoice System requirement. Consider implementing this as part of a separate inventory module.

---

## 3. Payment Channels Database Management

### Current State
- ✅ Payment channels API **EXISTS** (`getPaymentChannels()`)
- ✅ Returns hardcoded default channels (cash, bank)
- ⚠️ No database CRUD for managing payment channels

### Impact
**Low** - Default payment methods work for most use cases.

### Optional Enhancement
Add payment channel management UI:

1. **Backend:** Already has `getPaymentChannels()` (returns defaults)
2. **Frontend:** Could add payment channel settings page
3. **Database:** Could add `payment_channels` table

### Estimated Time
1-2 hours (if desired)

---

## Summary

### What Works NOW (No Action Needed)
✅ Complete invoice management (create, view, edit, delete)  
✅ Invoice items management (add, update, remove)  
✅ T-Iron calculations  
✅ Payment tracking  
✅ Returns processing  
✅ Invoice statistics  
✅ Role-based permissions  

### Optional Improvements (When Time Permits)
1. **Products API wrapper** (15-30 min) - For consistency
2. **Stock movements** (2-4 hrs) - Inventory feature
3. **Payment channel management** (1-2 hrs) - Settings feature

### Recommendation
✅ **Ship the invoice system as-is.** It's production-ready.

Consider the optional enhancements for a future sprint/iteration when building out related modules (products, inventory, settings).

---

**Last Updated:** October 5, 2025
