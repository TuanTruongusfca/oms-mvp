import React, { useState, useEffect, useMemo } from 'react';
import {
  Package,
  ShoppingCart,
  FileText,
  AlertTriangle,
  Plus,
  RefreshCw,
  CheckCircle,
  TrendingUp,
  Building2,
  Store,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Filter,
  DollarSign,
  X,
  Truck,
  Database
} from 'lucide-react';

// Initial Mock Seed Data
const SEED_DATA = {
  products: [
    { product_id: 'LNS017', product_name: 'Cooling Herbal Tea (Trà Thảo Mộc)', brand_name: 'Color Man', unit_price: 15.50, units_per_carton: 24, category: 'Beverage' },
    { product_id: 'LNS217', product_name: 'Jinju Rice Cracker (Bánh Gạo Jinju)', brand_name: 'Richy', unit_price: 22.00, units_per_carton: 12, category: 'Snacks' },
    { product_id: 'LNS305', product_name: 'Premium Dried Mango 200g', brand_name: 'Vinamit', unit_price: 35.00, units_per_carton: 20, category: 'Dried Fruit' },
    { product_id: 'LNS412', product_name: 'Organic Coconut Water 500ml', brand_name: 'VietCoco', unit_price: 18.00, units_per_carton: 12, category: 'Beverage' },
    { product_id: 'LNS520', product_name: 'Roasted Cashew Nuts Salted 500g', brand_name: 'DanOn', unit_price: 45.00, units_per_carton: 10, category: 'Nuts' }
  ],
  inventory: [
    { inventory_id: 1, product_id: 'LNS017', stock_cartons: 120, reorder_threshold_cartons: 30, location: 'Aisle A-01' },
    { inventory_id: 2, product_id: 'LNS217', stock_cartons: 18, reorder_threshold_cartons: 25, location: 'Aisle B-04' },
    { inventory_id: 3, product_id: 'LNS305', stock_cartons: 85, reorder_threshold_cartons: 20, location: 'Aisle A-03' },
    { inventory_id: 4, product_id: 'LNS412', stock_cartons: 15, reorder_threshold_cartons: 20, location: 'Aisle C-02' },
    { inventory_id: 5, product_id: 'LNS520', stock_cartons: 60, reorder_threshold_cartons: 15, location: 'Aisle B-01' }
  ],
  customers: [
    { customer_id: 'CUST-001', customer_name: 'Metro Wholesale Supermarket', customer_type: 'Wholesale B2B', email: 'procurement@metrowholesale.com' },
    { customer_id: 'CUST-002', customer_name: 'Shopee Official Store Mart', customer_type: 'E-Commerce Marketplace', email: 'orders@shopeemart.vn' },
    { customer_id: 'CUST-003', customer_name: 'Lazada Food Express', customer_type: 'E-Commerce Marketplace', email: 'vendor@lazadafood.vn' },
    { customer_id: 'CUST-004', customer_name: 'Annam Gourmet Market', customer_type: 'Wholesale B2B', email: 'inventory@annamgourmet.com' }
  ],
  invoices: [
    {
      invoice_id: 'INV-2026-1001',
      customer_id: 'CUST-001',
      customer_name: 'Metro Wholesale Supermarket',
      channel_type: 'Wholesale B2B',
      order_date: '2026-12-08',
      order_status: 'Shipped',
      total_amount: 1105.00,
      items: [
        { product_id: 'LNS017', product_name: 'Cooling Herbal Tea', quantity_cartons: 30, unit_price: 15.50, line_total: 465.00 },
        { product_id: 'LNS217', product_name: 'Jinju Rice Cracker', quantity_cartons: 20, unit_price: 22.00, line_total: 440.00 },
        { product_id: 'LNS412', product_name: 'Organic Coconut Water', quantity_cartons: 11, unit_price: 18.00, line_total: 198.00 }
      ]
    },
    {
      invoice_id: 'INV-2026-1002',
      customer_id: 'CUST-002',
      customer_name: 'Shopee Official Store Mart',
      channel_type: 'E-Commerce Marketplace',
      order_date: '2026-12-10',
      order_status: 'New',
      total_amount: 800.00,
      items: [
        { product_id: 'LNS305', product_name: 'Premium Dried Mango', quantity_cartons: 10, unit_price: 35.00, line_total: 350.00 },
        { product_id: 'LNS520', product_name: 'Roasted Cashew Nuts', quantity_cartons: 10, unit_price: 45.00, line_total: 450.00 }
      ]
    }
  ],
  purchaseOrders: [
    {
      po_id: 'PO-2026-001',
      product_id: 'LNS217',
      product_name: 'Jinju Rice Cracker (Bánh Gạo Jinju)',
      requested_cartons: 50,
      status: 'Pending Approval',
      supplier: 'Richy Confectionery Co.',
      created_at: '2026-12-10'
    }
  ]
};

export default function OmsDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);

  // Modals state
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [isStockAdjustOpen, setIsStockAdjustOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New Invoice Form State
  const [newInvoice, setNewInvoice] = useState({
    customer_id: 'CUST-001',
    channel_type: 'Wholesale B2B',
    items: [{ product_id: 'LNS017', quantity_cartons: 5 }]
  });

  // Stock Adjust Form State
  const [stockAdjust, setStockAdjust] = useState({
    product_id: 'LNS017',
    adjust_type: 'IMPORT_IN',
    cartons: 10,
    notes: 'Warehouse restocking'
  });

  // Load from localStorage or Seed
  useEffect(() => {
    const savedProducts = localStorage.getItem('oms_products');
    const savedInventory = localStorage.getItem('oms_inventory');
    const savedCustomers = localStorage.getItem('oms_customers');
    const savedInvoices = localStorage.getItem('oms_invoices');
    const savedPOs = localStorage.getItem('oms_pos');

    if (!savedProducts) {
      resetToDefault();
    } else {
      setProducts(JSON.parse(savedProducts));
      setInventory(JSON.parse(savedInventory));
      setCustomers(JSON.parse(savedCustomers));
      setInvoices(JSON.parse(savedInvoices));
      setPurchaseOrders(JSON.parse(savedPOs));
    }
  }, []);

  // Sync to localStorage
  const saveState = (updated) => {
    if (updated.products) { setProducts(updated.products); localStorage.setItem('oms_products', JSON.stringify(updated.products)); }
    if (updated.inventory) { setInventory(updated.inventory); localStorage.setItem('oms_inventory', JSON.stringify(updated.inventory)); }
    if (updated.customers) { setCustomers(updated.customers); localStorage.setItem('oms_customers', JSON.stringify(updated.customers)); }
    if (updated.invoices) { setInvoices(updated.invoices); localStorage.setItem('oms_invoices', JSON.stringify(updated.invoices)); }
    if (updated.purchaseOrders) { setPurchaseOrders(updated.purchaseOrders); localStorage.setItem('oms_pos', JSON.stringify(updated.purchaseOrders)); }
  };

  const resetToDefault = () => {
    localStorage.setItem('oms_products', JSON.stringify(SEED_DATA.products));
    localStorage.setItem('oms_inventory', JSON.stringify(SEED_DATA.inventory));
    localStorage.setItem('oms_customers', JSON.stringify(SEED_DATA.customers));
    localStorage.setItem('oms_invoices', JSON.stringify(SEED_DATA.invoices));
    localStorage.setItem('oms_pos', JSON.stringify(SEED_DATA.purchaseOrders));

    setProducts(SEED_DATA.products);
    setInventory(SEED_DATA.inventory);
    setCustomers(SEED_DATA.customers);
    setInvoices(SEED_DATA.invoices);
    setPurchaseOrders(SEED_DATA.purchaseOrders);
  };

  // Joined Inventory Data with Product Info
  const fullInventory = useMemo(() => {
    return inventory.map(item => {
      const prod = products.find(p => p.product_id === item.product_id) || {};
      const totalUnits = item.stock_cartons * (prod.units_per_carton || 1);
      const isLowStock = item.stock_cartons < item.reorder_threshold_cartons;
      return {
        ...item,
        product_name: prod.product_name,
        brand_name: prod.brand_name,
        unit_price: prod.unit_price,
        units_per_carton: prod.units_per_carton,
        total_units: totalUnits,
        is_low_stock: isLowStock
      };
    });
  }, [inventory, products]);

  // Low stock alerts count
  const lowStockCount = useMemo(() => fullInventory.filter(i => i.is_low_stock).length, [fullInventory]);

  // Submit New Invoice & Auto Deduct Stock
  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const cust = customers.find(c => c.customer_id === newInvoice.customer_id) || customers[0];
    
    let totalAmt = 0;
    const processedItems = newInvoice.items.map(item => {
      const prod = products.find(p => p.product_id === item.product_id);
      const qty = parseInt(item.quantity_cartons) || 1;
      const price = prod ? prod.unit_price : 10;
      const lineTotal = qty * price;
      totalAmt += lineTotal;
      return {
        product_id: item.product_id,
        product_name: prod ? prod.product_name : 'Item',
        quantity_cartons: qty,
        unit_price: price,
        line_total: lineTotal
      };
    });

    const invId = `INV-2026-${1000 + invoices.length + 1}`;
    const newInvObj = {
      invoice_id: invId,
      customer_id: cust.customer_id,
      customer_name: cust.customer_name,
      channel_type: newInvoice.channel_type,
      order_date: new Date().toISOString().split('T')[0],
      order_status: 'New',
      total_amount: totalAmt,
      items: processedItems
    };

    // Deduct stock from inventory
    const updatedInventory = inventory.map(inv => {
      const matchItem = processedItems.find(i => i.product_id === inv.product_id);
      if (matchItem) {
        const newStock = Math.max(0, inv.stock_cartons - matchItem.quantity_cartons);
        
        // Check if auto PO trigger is needed
        if (newStock < inv.reorder_threshold_cartons) {
          triggerAutoPO(inv.product_id, 50);
        }
        return { ...inv, stock_cartons: newStock };
      }
      return inv;
    });

    const updatedInvoices = [newInvObj, ...invoices];
    saveState({ invoices: updatedInvoices, inventory: updatedInventory });
    setIsNewInvoiceOpen(false);
  };

  // Trigger Purchase Order Draft for low stock
  const triggerAutoPO = (productId, qty) => {
    const prod = products.find(p => p.product_id === productId);
    const existingPO = purchaseOrders.find(po => po.product_id === productId && po.status === 'Pending Approval');
    if (!existingPO) {
      const newPO = {
        po_id: `PO-2026-00${purchaseOrders.length + 1}`,
        product_id: productId,
        product_name: prod ? prod.product_name : productId,
        requested_cartons: qty,
        status: 'Pending Approval',
        supplier: `${prod?.brand_name || 'Manufacturer'} Supplier Co.`,
        created_at: new Date().toISOString().split('T')[0]
      };
      saveState({ purchaseOrders: [newPO, ...purchaseOrders] });
    }
  };

  // Approve PO and Restock
  const handleApprovePO = (poId) => {
    const po = purchaseOrders.find(p => p.po_id === poId);
    if (!po) return;

    const updatedPOs = purchaseOrders.map(p => p.po_id === poId ? { ...p, status: 'Received & Stocked' } : p);
    const updatedInv = inventory.map(inv => {
      if (inv.product_id === po.product_id) {
        return { ...inv, stock_cartons: inv.stock_cartons + po.requested_cartons };
      }
      return inv;
    });

    saveState({ purchaseOrders: updatedPOs, inventory: updatedInv });
  };

  // Handle Manual Stock Adjustment
  const handleStockAdjustSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(stockAdjust.cartons) || 0;
    const updatedInv = inventory.map(inv => {
      if (inv.product_id === stockAdjust.product_id) {
        const newStock = stockAdjust.adjust_type === 'IMPORT_IN' 
          ? inv.stock_cartons + qty 
          : Math.max(0, inv.stock_cartons - qty);
        return { ...inv, stock_cartons: newStock };
      }
      return inv;
    });
    saveState({ inventory: updatedInv });
    setIsStockAdjustOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white font-bold">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">SDL Food ERP</span>
              <span className="ml-2 text-xs bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full font-medium">OMS MVP 1.0</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={resetToDefault}
              className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-md border border-slate-700 transition"
              title="Reset LocalStorage Demo Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>

            <button
              onClick={() => setIsNewInvoiceOpen(true)}
              className="flex items-center space-x-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3 py-2 rounded-md shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Invoice</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full flex flex-col gap-6">
        
        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 bg-white rounded-xl shadow-sm px-4 pt-2 flex space-x-6 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview Dashboard', icon: TrendingUp },
            { id: 'catalog', label: 'Product Catalog', icon: Package },
            { id: 'invoices', label: 'Sales Invoices', icon: FileText, badge: invoices.length },
            { id: 'inventory', label: 'Warehouse Stock', icon: ShoppingCart, badge: lowStockCount ? `${lowStockCount} Low` : null, badgeAlert: true },
            { id: 'purchase_orders', label: 'Purchase Orders', icon: Truck, badge: purchaseOrders.filter(p=>p.status==='Pending Approval').length }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm transition relative ${
                  isActive ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    tab.badgeAlert ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW DASHBOARD */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Low Stock Warning Banner */}
            {lowStockCount > 0 && (
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-amber-800">Inventory Alert: Low Stock Threshold Hit</h4>
                    <p className="text-xs text-amber-700">
                      {lowStockCount} product(s) are currently below their minimum carton reorder threshold. Automatic PO drafts have been queued.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('inventory')}
                  className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-1.5 rounded-md transition"
                >
                  View Low Stock
                </button>
              </div>
            )}

            {/* Metric KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase">Total Sales Revenue</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    ${invoices.reduce((sum, inv) => sum + inv.total_amount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <span className="text-[11px] text-emerald-600 font-medium flex items-center mt-1">
                    <ArrowUpRight className="w-3 h-3 mr-0.5" /> {invoices.length} Invoices Processed
                  </span>
                </div>
                <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase">Active Catalog SKUs</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">{products.length}</p>
                  <span className="text-[11px] text-slate-500 mt-1 block">Wholesale Quotes Ready</span>
                </div>
                <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase">Total Warehouse Stock</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {inventory.reduce((sum, i) => sum + i.stock_cartons, 0)} Cartons
                  </p>
                  <span className="text-[11px] text-amber-600 font-medium flex items-center mt-1">
                    {lowStockCount} SKUs Need Replenishment
                  </span>
                </div>
                <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
                  <ShoppingCart className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase">Pending Restock POs</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {purchaseOrders.filter(p => p.status === 'Pending Approval').length}
                  </p>
                  <span className="text-[11px] text-indigo-600 font-medium mt-1 block">Ready for Approval</span>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                  <Truck className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Quick Actions & Recent Orders Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Invoices List */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 text-sm">Recent Sales Invoices</h3>
                  <button onClick={() => setActiveTab('invoices')} className="text-xs text-indigo-600 font-semibold hover:underline">
                    View All
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {invoices.slice(0, 4).map((inv) => (
                    <div key={inv.invoice_id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg text-xs font-bold ${
                          inv.channel_type.includes('Marketplace') ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'
                        }`}>
                          {inv.channel_type.includes('Marketplace') ? <Store className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{inv.invoice_id} - {inv.customer_name}</p>
                          <p className="text-[11px] text-slate-400">{inv.order_date} • {inv.items.length} items</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-900">${inv.total_amount.toFixed(2)}</p>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                          {inv.order_status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warehouse Quick Stock Status */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm mb-3">Warehouse Restock Actions</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Fast stock movements logged directly update real-time invoice availability.
                  </p>
                  <div className="space-y-2">
                    <button
                      onClick={() => setIsStockAdjustOpen(true)}
                      className="w-full text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-2 border border-slate-200 transition"
                    >
                      <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                      <span>Log Inbound Stock Import (IN)</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('purchase_orders')}
                      className="w-full text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-2 border border-indigo-200 transition"
                    >
                      <Truck className="w-4 h-4 text-indigo-600" />
                      <span>Approve Pending Purchase Orders</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                  <span className="text-[11px] text-slate-400">Deployed for SDL Intern SWE UAT Demo</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT CATALOG */}
        {activeTab === 'catalog' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Product Catalog & Price Quotes</h3>
                <p className="text-xs text-slate-500">Active product catalog for wholesale and marketplace pricing.</p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search products or brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase font-semibold">
                    <th className="py-3 px-4">SKU / Code</th>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Carton Spec</th>
                    <th className="py-3 px-4 text-right">Wholesale Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products
                    .filter(p => p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) || p.brand_name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((p) => (
                      <tr key={p.product_id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4 font-mono font-bold text-indigo-600">{p.product_id}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{p.product_name}</td>
                        <td className="py-3 px-4 text-slate-600">{p.brand_name}</td>
                        <td className="py-3 px-4">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-medium">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-slate-600">{p.units_per_carton} units / carton</td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900">${p.unit_price.toFixed(2)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SALES INVOICES */}
        {activeTab === 'invoices' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Sales Invoices & Orders</h3>
                <p className="text-xs text-slate-500">Every wholesale or e-commerce sale generates an invoice here.</p>
              </div>
              <button
                onClick={() => setIsNewInvoiceOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center space-x-1.5 shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Invoice</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase font-semibold">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Sales Channel</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Items Summary</th>
                    <th className="py-3 px-4 text-right">Total Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.invoice_id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600">{inv.invoice_id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{inv.customer_name}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          inv.channel_type.includes('Marketplace') ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {inv.channel_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{inv.order_date}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                        {inv.items.map(i => `${i.product_name} (${i.quantity_cartons}ctn)`).join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">${inv.total_amount.toFixed(2)}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {inv.order_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: WAREHOUSE INVENTORY */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Warehouse Inventory Management</h3>
                <p className="text-xs text-slate-500">Real-time stock monitoring replacing manual personal Excel files.</p>
              </div>
              <button
                onClick={() => setIsStockAdjustOpen(true)}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center space-x-1.5 transition"
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                <span>Adjust / Import Stock</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase font-semibold">
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4 text-right">In-Stock Cartons</th>
                    <th className="py-3 px-4 text-right">Calculated Units</th>
                    <th className="py-3 px-4 text-right">Reorder Threshold</th>
                    <th className="py-3 px-4 text-center">Stock Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fullInventory.map((item) => (
                    <tr key={item.inventory_id} className={`hover:bg-slate-50 transition ${item.is_low_stock ? 'bg-amber-50/40' : ''}`}>
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600">{item.product_id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{item.product_name}</td>
                      <td className="py-3 px-4 text-slate-500">{item.location}</td>
                      <td className="py-3 px-4 text-right font-extrabold text-slate-900">{item.stock_cartons} ctns</td>
                      <td className="py-3 px-4 text-right text-slate-600">{item.total_units.toLocaleString()} units</td>
                      <td className="py-3 px-4 text-right text-slate-500">{item.reorder_threshold_cartons} ctns</td>
                      <td className="py-3 px-4 text-center">
                        {item.is_low_stock ? (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center">
                            <AlertTriangle className="w-3 h-3 mr-1" /> Low Stock
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" /> Optimal
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: PURCHASE ORDERS */}
        {activeTab === 'purchase_orders' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Replenishment Purchase Orders (POs)</h3>
              <p className="text-xs text-slate-500">Auto-triggered PO drafts when inventory drops below reorder thresholds.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-500 uppercase font-semibold">
                    <th className="py-3 px-4">PO #</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4 text-right">Requested Cartons</th>
                    <th className="py-3 px-4">Date Created</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchaseOrders.map((po) => (
                    <tr key={po.po_id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600">{po.po_id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-900">{po.product_name}</td>
                      <td className="py-3 px-4 text-slate-600">{po.supplier}</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">{po.requested_cartons} ctns</td>
                      <td className="py-3 px-4 text-slate-500">{po.created_at}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          po.status.includes('Received') ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {po.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {po.status === 'Pending Approval' ? (
                          <button
                            onClick={() => handleApprovePO(po.po_id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] px-2.5 py-1 rounded transition shadow-sm"
                          >
                            Approve & Restock
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* MODAL: CREATE INVOICE */}
      {isNewInvoiceOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Create New Sales Invoice</h3>
              <button onClick={() => setIsNewInvoiceOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer</label>
                <select
                  value={newInvoice.customer_id}
                  onChange={(e) => setNewInvoice({ ...newInvoice, customer_id: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
                >
                  {customers.map(c => (
                    <option key={c.customer_id} value={c.customer_id}>{c.customer_name} ({c.customer_type})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sales Channel</label>
                <select
                  value={newInvoice.channel_type}
                  onChange={(e) => setNewInvoice({ ...newInvoice, channel_type: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Wholesale B2B">Wholesale B2B</option>
                  <option value="E-Commerce Marketplace">E-Commerce Marketplace</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block font-semibold text-slate-700">Order Items (Cartons)</label>
                {newInvoice.items.map((item, idx) => (
                  <div key={idx} className="flex space-x-2">
                    <select
                      value={item.product_id}
                      onChange={(e) => {
                        const updated = [...newInvoice.items];
                        updated[idx].product_id = e.target.value;
                        setNewInvoice({ ...newInvoice, items: updated });
                      }}
                      className="flex-1 border border-slate-300 rounded-lg p-2"
                    >
                      {products.map(p => (
                        <option key={p.product_id} value={p.product_id}>{p.product_name} (${p.unit_price}/ctn)</option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      value={item.quantity_cartons}
                      onChange={(e) => {
                        const updated = [...newInvoice.items];
                        updated[idx].quantity_cartons = e.target.value;
                        setNewInvoice({ ...newInvoice, items: updated });
                      }}
                      className="w-20 border border-slate-300 rounded-lg p-2 text-center"
                      placeholder="Qty"
                    />
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-indigo-600 italic">
                * Note: Submitting this invoice will automatically deduct cartons from real-time warehouse inventory.
              </p>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewInvoiceOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow-sm"
                >
                  Create & Deduct Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: STOCK ADJUSTMENT */}
      {isStockAdjustOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Warehouse Stock Adjustment</h3>
              <button onClick={() => setIsStockAdjustOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStockAdjustSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Product</label>
                <select
                  value={stockAdjust.product_id}
                  onChange={(e) => setStockAdjust({ ...stockAdjust, product_id: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2"
                >
                  {products.map(p => (
                    <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transaction Type</label>
                <select
                  value={stockAdjust.adjust_type}
                  onChange={(e) => setStockAdjust({ ...stockAdjust, adjust_type: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2"
                >
                  <option value="IMPORT_IN">Inbound Stock Import (IN +)</option>
                  <option value="EXPORT_OUT">Manual Stock Adjustment (OUT -)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quantity (Cartons)</label>
                <input
                  type="number"
                  min="1"
                  value={stockAdjust.cartons}
                  onChange={(e) => setStockAdjust({ ...stockAdjust, cartons: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsStockAdjustOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold"
                >
                  Save Stock Movement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
