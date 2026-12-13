# OMS MVP 1.0: Wholesale Food Order Management System

A browser-based Order Management System (OMS) for a wholesale food distributor. It is Phase 1 of an ERP digital-transformation project, built as an MVP for User Acceptance Testing. It replaces spreadsheet-based tracking with one dashboard for sales invoices, the product catalog, warehouse stock and replenishment purchase orders.

**Live demo:** https://tuantruongusfca.github.io/oms-mvp/

## Features

- **Overview dashboard:** sales revenue, active catalog SKUs, total warehouse stock in cartons, pending restock POs, and recent invoices at a glance.
- **Product catalog:** products with brand, category, unit price and carton packing rules, for quoting.
- **Sales invoices:** create invoices for wholesale (B2B) and marketplace customers. Each invoice automatically deducts the sold cartons from inventory.
- **Warehouse stock:** live stock levels by location, with low-stock alerts when an item falls below its reorder threshold, and manual stock adjustments for inbound shipments.
- **Automated replenishment:** a draft purchase order is generated when stock drops below its threshold. Approving it restocks the warehouse.
- **Persistent demo data:** all data is saved in the browser's `localStorage`. A **Reset Demo Data** button restores the seed data for repeat UAT runs.

## Tech stack

- [React 18](https://react.dev/) with [Vite 5](https://vitejs.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [lucide-react](https://lucide.dev/) icons
- Browser `localStorage` as a client-side data store, with no backend required
- Deployed to GitHub Pages with [`gh-pages`](https://github.com/tschaub/gh-pages)

## Getting started

You need [Node.js](https://nodejs.org/) 18 or later.

```bash
git clone https://github.com/TuanTruongusfca/oms-mvp.git
cd oms-mvp
npm install
npm run dev
```

Then open the local address Vite prints (usually http://localhost:5173/oms-mvp/).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run deploy` | Build and publish to GitHub Pages |

## Project structure

```
oms-mvp/
├── index.html              # HTML entry point
├── package.json
├── vite.config.js          # Vite config (base path set for GitHub Pages)
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # OMS dashboard and business logic
    ├── index.css           # Tailwind import
    └── mock-database.json  # Sample data model
```

## Documentation

- [Architecture and system design report](ERP_OMS_Phase1_Architecture_Report.md)
- [GitHub Pages setup and simulated API spec](github-pages-mvp-setup.md)
