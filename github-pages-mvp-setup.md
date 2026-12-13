# GitHub Pages Architecture, API Specification & Deployment Guide

This guide provides the complete setup for building and deploying the **Order Management System (OMS) MVP 1.0** on **GitHub Pages** within your 72-hour development sprint.

---

## 1. System Architecture for GitHub Pages

Since **GitHub Pages** is a static web hosting platform (no server-side Node.js runtime or SQL database), the most effective strategy for a rapid demo is a **Client-Side State Engine with LocalStorage Persistence**.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        GitHub Pages Client App                         │
│                                                                        │
│   ┌─────────────────────┐    ┌─────────────────────────────────────┐   │
│   │   React / Next.js   │    │      Client Data Service Layer      │   │
│   │     UI Dashboard    │───►│  (Simulates Async REST Endpoints)   │   │
│   └─────────────────────┘    └─────────────────────────────────────┘   │
│                                                 │                      │
│                                                 ▼                      │
│                              ┌─────────────────────────────────────┐   │
│                              │       Browser LocalStorage Store    │   │
│                              │   (Initialized via mockData.json)   │   │
│                              └─────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

### Key Workflow Highlights
1. **Initial Seed:** On first load, the app checks if `localStorage` has existing data. If not, it populates from `mockData.json`.
2. **Interactive Deductions:** Creating a new invoice automatically deducts cartons/units from inventory and generates an `EXPORT_OUT` inventory transaction record.
3. **Automated PO Trigger:** If item stock drops below `reorder_threshold_cartons`, the system automatically generates a draft **Purchase Order (PO)**.
4. **Demo Reset:** Includes a "Reset Demo Data" button in the UI header for quick UAT testing repetitions.

---

## 2. Simulated API Endpoint Specifications

You can implement these clean asynchronous service functions in JavaScript/TypeScript (e.g., `services/api.js`):

### A. Product Catalog & Quotes
* `GET /api/products` -> `getProducts()`
  * Returns active product listings, brand, carton conversion, and pricing.
* `GET /api/products/:id` -> `getProductById(id)`

### B. Sales & Invoice Management
* `GET /api/invoices` -> `getInvoices()`
  * Returns list of wholesale and marketplace invoices.
* `POST /api/invoices` -> `createInvoice(invoiceData)`
  * Creates new invoice record.
  * **Automated Side-Effect:** Calls `exportInventory(productId, quantityCartons)` and updates stock level.

### C. Warehouse & Inventory Management
* `GET /api/inventory` -> `getInventory()`
  * Returns stock levels, carton/unit breakdown, and threshold statuses (`IN_STOCK`, `LOW_STOCK_ALERT`).
* `POST /api/inventory/export` -> `exportInventory(productId, qtyCartons, refInvoiceId)`
  * Logs `EXPORT_OUT` transaction and deducts stock.
* `POST /api/inventory/import` -> `importInventory(productId, qtyCartons, refPoId)`
  * Logs `REPLENISHMENT_IN` transaction and adds stock.

### D. Replenishment Purchase Orders
* `GET /api/purchase-orders` -> `getPurchaseOrders()`
* `POST /api/purchase-orders` -> `createPurchaseOrder(poData)`
  * Creates purchase order when inventory drops below threshold.

---

## 3. GitHub Pages Deployment Steps

### Method A: Vite + React (Fastest Setup - ~10 mins)

1. **Initialize Project:**
   ```bash
   npm create vite@latest oms-mvp -- --template react
   cd oms-mvp
   npm install lucide-react tailwindcss @tailwindcss/vite
   ```

2. **Configure `vite.config.js` for GitHub Pages:**
   ```javascript
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig({
     plugins: [react()],
     base: '/oms-mvp/', // Replace with your repository name!
   })
   ```

3. **Install `gh-pages` deployment package:**
   ```bash
   npm install -D gh-pages
   ```

4. **Add Deployment Scripts to `package.json`:**
   ```json
   "scripts": {
     "dev": "vite",
     "build": "vite build",
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```

5. **Deploy to GitHub Pages:**
   ```bash
   git init
   git add .
   git commit -m "feat: initial OMS MVP implementation"
   git branch -M main
   git remote add origin https://github.com/<your-username>/oms-mvp.git
   git push -u origin main

   npm run deploy
   ```

### Method B: Next.js Static Export (`output: 'export'`)

1. **In `next.config.js`:**
   ```javascript
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     output: 'export', // Enables static HTML/CSS/JS export
     images: { unoptimized: true },
     basePath: '/oms-mvp',
   };
   module.exports = nextConfig;
   ```
2. Run `npm run build`, push to `gh-pages` branch or configure GitHub Pages Settings -> **Source: Deploy from GitHub Actions / gh-pages branch**.

---

## 4. Submission Check for SDL Assessment

Once deployed, copy your live link (e.g. `https://<username>.github.io/oms-mvp/`) and paste it into Section 4 of your project report before submitting!
