# ERP Order Management System (OMS) MVP 1.0 — Architecture & System Design Report

**Project:** SDL Digital Transformation — Wholesale Food ERP  
**Phase 1 Focus:** Order Management System (OMS) MVP 1.0  
**Author:** Technical Solution Team Member, SDL  
**Timeline Constraint:** 72-Hour Sprint (Submission Deadline: Friday 12:00 PM)  
**Live Dashboard:** [https://tuantruongusfca.github.io/oms-mvp/](https://tuantruongusfca.github.io/oms-mvp/)  
**Source Code:** [https://github.com/TuanTruongusfca/oms-mvp](https://github.com/TuanTruongusfca/oms-mvp)  

---

## 1. Executive Summary & Context

A prominent enterprise in the wholesale food distribution sector is launching a comprehensive digital transformation campaign. The strategic objective is to digitize end-to-end commercial operations and build a modern Enterprise Resource Planning (ERP) platform. 

SDL was engaged to design and deploy **Phase 1: Order Management System (OMS)**. As a technical solution team member, the mandate is to construct a production-ready **MVP 1.0** web application within 72 hours to enable rapid **User Acceptance Testing (UAT)** by business stakeholders.

### Key Business Driver & Scope
* **Legacy Challenge:** Manual tracking of inventory using personal Excel spreadsheets and fragmented order handling across wholesale invoices and e-commerce platforms.
* **Target Solution:** A centralized Order Management System (OMS) unifying order capture, invoice generation, product catalog quotes, real-time inventory deductions, and automated replenishment workflows.

---

## 2. Business Domain & Operational Workflows

The business analyst (BA) specification highlights two primary operational domains that must be seamlessly connected within the OMS web app:

### A. Sales Domain Management
* **Channel Ingestion:** Orders originate from either **Wholesale Sales** (direct B2B customer invoices) or **E-Commerce Platforms** (e.g., Walmart Marketplace).
* **Unified Invoicing:** Regardless of origin, every sales transaction creates an immutable **Invoice** entity tracking line items, quantities, pricing, and order status (`New`, `Unshipped`, `Shipped`, `Canceled`).
* **Catalog Integration:** Sales personnel can issue real-time quotes based on an active product catalog detailing unit prices, brand specifications, and carton packing rules.

### B. Warehouse & Inventory Management
* **Stock In/Out Monitor:** Replaces legacy personal Excel files with an automated ledger tracking inventory movements by Product Code (e.g., `LNS017`, `LNS217`).
* **Outbound Deductions:** Order fulfillment automatically calculates and deducts sold quantities (cartons/units) from physical warehouse stock.
* **Low-Stock Replenishment:** When stock drops below designated thresholds, warehouse managers issue **Purchase Orders (POs)**. Inbound shipments log **IN** transactions across Pallet and Carton units to restock inventory.

---

## 3. Business Flow Diagrams

### Sales & Fulfillment Flow
```
[Wholesale Customer / E-Commerce Channel]
                    │
                    ▼
          Create Order & Invoice
                    │
                    ▼
          Update Status to "New"
                    │
                    ▼
      Trigger Warehouse Outbound (OUT)
                    │
                    ▼
        Deduct Physical Inventory
```

### Warehouse & Replenishment Flow
```
[Inventory Balance Monitor]
            │
            ▼
   Check Stock Thresholds
            │
    ┌───────┴───────┐
[Stock OK]     [Low Stock]
                    │
                    ▼
          Issue Purchase Order (PO)
                    │
                    ▼
        Receive Shipment (IN)
                    │
                    ▼
        Update Warehouse Stock
```

---

## 4. Entity Relationship Diagram (ERD) Data Model

To support full data integrity and ACID transactions, a 7-entity relational data model was engineered:

| Entity Name | Primary Key | Key Attributes & Types | Relational Cardinality |
| :--- | :--- | :--- | :--- |
| **`Customer`** | `customer_id` | `name` (VARCHAR), `type` (ENUM: Wholesale/Retail), `address` | 1 : N with `Invoice` |
| **`Product`** | `product_id` | `code` (VARCHAR e.g. LNS017), `name`, `unit_price`, `units_per_carton` | 1 : N with `InvoiceItem`, `WarehouseInventory` |
| **`WarehouseInventory`** | `inventory_id` | `product_id` (FK), `stock_cartons`, `stock_units`, `reorder_level` | 1 : 1 with `Product` |
| **`Invoice`** | `invoice_id` | `customer_id` (FK), `channel`, `order_date`, `status`, `total_amount` | 1 : N with `InvoiceItem`, 1:1 `InventoryTransaction` |
| **`InvoiceItem`** | `item_id` | `invoice_id` (FK), `product_id` (FK), `quantity`, `unit_price` | N : 1 with `Invoice` & `Product` |
| **`InventoryTransaction`** | `transaction_id` | `product_id` (FK), `type` (IN/OUT), `pallets`, `cartons`, `units`, `ref_id` | N : 1 with `Product` & Order/PO |
| **`PurchaseOrder`** | `po_id` | `product_id` (FK), `requested_cartons`, `status` (Pending/Received) | 1 : N with Inbound Transactions |

---

## 5. Technical Architecture & Tech Stack

### A. Delivered MVP 1.0 (Live)

To get a working dashboard in front of stakeholders within the 72-hour window, MVP 1.0 runs entirely in the browser and is hosted for free on GitHub Pages:

* **Frontend:** **React 18 + Vite 5 + Tailwind CSS v4**, with lucide-react icons.
  * *Rationale:* Fast builds, a responsive dashboard UI, and a static site that any stakeholder can open with one link.
* **Data Layer:** **Client-side state engine with browser `localStorage` persistence**, seeded from the mock catalog, inventory, customer, invoice and PO data.
  * *Rationale:* Simulates the REST endpoints (create invoice, export/import stock, create PO) without a server, so UAT testers can run full workflows and reset the demo at any time.
* **Hosting & Deployment:** **GitHub Pages** via the `gh-pages` package (`npm run deploy`).
  * *Rationale:* Free public HTTPS link, redeployed in one command.

### B. Target Production Architecture (Phase 2)

Once UAT signs off on the workflows, the same UI moves onto a full backend:

* **Frontend Framework:** **Next.js (React) + Tailwind CSS**, reusing the MVP components.
* **Backend API Layer:** **Node.js (Express) or FastAPI (Python)**, exposing the endpoints the MVP simulates today.
* **Database Engine:** **PostgreSQL**, with foreign keys and transactions so simultaneous orders cannot cause stock discrepancies.
* **Hosting & Deployment:** **Vercel / Cloudflare Pages**, with continuous deployment for each release.

---

## 6. Live Dashboard: Delivered Features

**Open the dashboard:** [https://tuantruongusfca.github.io/oms-mvp/](https://tuantruongusfca.github.io/oms-mvp/)

| Module | What it does |
| :--- | :--- |
| **Overview Dashboard** | KPI cards for total sales revenue, active catalog SKUs, total warehouse stock (cartons) and pending restock POs, plus a low-stock alert banner and recent invoices. |
| **Product Catalog** | Product code, name, brand, category, unit price and units per carton, for issuing quotes. |
| **Sales Invoices** | Create invoices for Wholesale B2B and marketplace customers. Each invoice automatically deducts the sold cartons from warehouse stock. |
| **Warehouse Stock** | Stock by product and aisle location, each item's reorder threshold, and an In Stock / Low Stock status. Inbound shipments can be logged to restock. |
| **Purchase Orders** | A draft PO for 50 cartons is created automatically when an invoice takes an item below its threshold. Approving the PO adds those cartons back to stock. |

**Low-stock rule:** each product has its own reorder threshold, and an item is flagged as low stock when its cartons fall below it (for example, LNS017 below 30 cartons, LNS217 below 25).

**UAT test script (about 5 minutes):**
1. Open the dashboard and note the KPI cards and the low-stock alert.
2. In **Sales Invoices**, create an invoice for a product and check that **Warehouse Stock** drops by the same number of cartons.
3. Sell enough of a product to push it below its threshold, and confirm it shows as Low Stock and a draft PO appears in **Purchase Orders**.
4. Approve the PO and confirm the stock goes back up.
5. Click **Reset Demo Data** to return to the starting data.

---

## 7. Value-Add Creative Recommendations (Bonus Scope)

1. **Automated Excel CSV Ingestion:** Allows warehouse personnel to upload existing spreadsheets directly into the web app, mapping columns to seed catalog and inventory balances automatically.
2. **Real-time Low-Stock Alerts:** Highlights items in red on the dashboard when stock drops below threshold levels and offers a one-click "Generate Draft PO" button.
3. **Multi-Unit Conversion Calculations:** Automatically converts between Pallets, Cartons, and Individual Units based on catalog packaging rules (e.g., 1 Pallet = 30 Cartons, 1 Carton = 24 Units).
4. **Instant SKU Search & QR/Barcode Reader:** Speeds up picking and packing in the warehouse via quick code lookups (`LNS017`, `LNS217`, `LNS_F2003`).

---

## 8. Delivery & Sprint Timeline

* **Day 1:** Data model design (7-entity ERD), seed catalog and inventory data, simulated API layer.
* **Day 2:** Dashboard construction, invoice creation form, stock in/out deduction and auto-PO logic.
* **Day 3:** Deployment to GitHub Pages, end-to-end UAT walkthrough, final project documentation.

**Status:** MVP 1.0 delivered and live at [https://tuantruongusfca.github.io/oms-mvp/](https://tuantruongusfca.github.io/oms-mvp/).
