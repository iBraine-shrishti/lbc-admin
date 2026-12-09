import React, { useEffect, useState } from "react";
import { FaChartBar, FaFileExport, FaExclamationTriangle, FaRupeeSign, FaShoppingBag, FaBoxOpen } from "react-icons/fa";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Reports = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("all");

  useEffect(() => {
    const token = localStorage.getItem("orm_admin_token");
    const headers = { Authorization: `Token ${token}` };
    Promise.all([
      fetch(`${BASE_URL}/api/orders/`, { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch(`${BASE_URL}/api/products/`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([ordersData, productsData]) => {
        setOrders(Array.isArray(ordersData) ? ordersData.filter((o) => !o.is_deleted) : []);
        setProducts(Array.isArray(productsData) ? productsData : []);
      })
      .catch((err) => console.error("Reports load error:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (dateRange === "all") return true;
    const days = dateRange === "7d" ? 7 : 30;
    const cutoff = Date.now() - days * 86400000;
    return new Date(o.created_at).getTime() >= cutoff;
  });

  const nonCancelled = filteredOrders.filter((o) => o.status !== "Cancelled" && o.status !== "Refunded");
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + Number(o.total_amount ?? o.total ?? 0), 0);
  const avgOrderValue = nonCancelled.length > 0 ? totalRevenue / nonCancelled.length : 0;

  const categoryBreakdown = Object.values(
    products.reduce((acc, p) => {
      const cat = p.category || "Uncategorized";
      if (!acc[cat]) acc[cat] = { category: cat, count: 0, totalStock: 0 };
      acc[cat].count += 1;
      if (Array.isArray(p.variants) && p.variants.length > 0) {
        acc[cat].totalStock += p.variants.reduce((s, v) => s + Number(v.stock_quantity || 0), 0);
      } else {
        acc[cat].totalStock += Number(p.stock_quantity || 0);
      }
      return acc;
    }, {})
  ).sort((a, b) => b.count - a.count);

  const lowStockProducts = products.filter((p) => {
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      const tracked = p.variants.filter((v) => v.stock_quantity !== null && v.stock_quantity !== undefined);
      if (tracked.length === 0) return false;
      const sum = tracked.reduce((s, v) => s + Number(v.stock_quantity || 0), 0);
      return sum <= 5;
    }
    return Number(p.stock_quantity ?? 0) <= 5;
  });

  const exportCsv = (filename, headers, rows) => {
    const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSales = () => {
    exportCsv(
      `lbc-sales-report-${dateRange}.csv`,
      ["Order ID", "Customer", "Email", "Status", "Payment", "Total (INR)", "Date"],
      filteredOrders.map((o) => [
        o.id,
        o.full_name || o.customer_name || "",
        o.email || "",
        o.status || "",
        o.payment_method || "",
        Number(o.total_amount ?? o.total ?? 0),
        o.created_at ? new Date(o.created_at).toISOString().slice(0, 10) : "",
      ])
    );
  };

  const handleExportLowStock = () => {
    exportCsv(
      "lbc-low-stock-report.csv",
      ["Product ID", "Title", "Category", "Stock", "Price (INR)"],
      lowStockProducts.map((p) => {
        const stock =
          Array.isArray(p.variants) && p.variants.length > 0
            ? p.variants.reduce((s, v) => s + Number(v.stock_quantity || 0), 0)
            : Number(p.stock_quantity ?? 0);
        return [p.id, p.title, p.category, stock, Number(p.price || 0)];
      })
    );
  };

  return (
    <div className="space-y-8 animate-fadeInUp pb-20">
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Analytics & Exports</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">
            Store <span className="text-slate-900 font-heading">Reports</span>
          </h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">
            Revenue, Category Distribution & Low-Stock Alerts
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-slate-700 text-[0.7rem] font-bold outline-none focus:border-[#FECD08]"
          >
            <option value="all">All Time</option>
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
          </select>
          <button
            type="button"
            onClick={handleExportSales}
            className="bg-[#FECD08] text-[#212121] px-5 py-3 rounded-xl font-black text-[0.65rem] uppercase tracking-[0.15em] flex items-center gap-2 hover:shadow-md transition-all cursor-pointer"
          >
            <FaFileExport size={11} /> Export Sales CSV
          </button>
          <button
            type="button"
            onClick={handleExportLowStock}
            className="bg-white border border-slate-200 text-slate-700 px-5 py-3 rounded-xl font-black text-[0.65rem] uppercase tracking-[0.15em] flex items-center gap-2 hover:border-[#FECD08] transition-all cursor-pointer"
          >
            <FaFileExport size={11} /> Export Low Stock CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center bg-white rounded-[2rem] border border-slate-200">
          <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
          <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Generating Reports...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-slate-400">Net Revenue</span>
                <FaRupeeSign className="text-[#b89000]" />
              </div>
              <p className="text-3xl font-black text-slate-900 tracking-tighter">₹{Math.round(totalRevenue).toLocaleString()}</p>
              <p className="text-[0.65rem] font-bold text-slate-500 mt-1">{nonCancelled.length} completed/active orders</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-slate-400">Avg Order Value</span>
                <FaShoppingBag className="text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-slate-900 tracking-tighter">₹{Math.round(avgOrderValue).toLocaleString()}</p>
              <p className="text-[0.65rem] font-bold text-slate-500 mt-1">{filteredOrders.length} total orders in range</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[0.6rem] font-black uppercase tracking-[0.3em] text-slate-400">Low Stock Items</span>
                <FaExclamationTriangle className="text-amber-500" />
              </div>
              <p className="text-3xl font-black text-slate-900 tracking-tighter">{lowStockProducts.length}</p>
              <p className="text-[0.65rem] font-bold text-slate-500 mt-1">Products with stock ≤ 5 units</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 mb-5">
                <FaChartBar className="text-[#b89000]" />
                <h3 className="text-xs font-black uppercase tracking-[0.25em] text-slate-900">Category Breakdown</h3>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                {categoryBreakdown.map((c) => (
                  <div key={c.category} className="py-3 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{c.category}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-slate-500 font-bold">{c.count} products</span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-black text-[0.65rem]">
                        {c.totalStock} units
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 mb-5">
                <FaBoxOpen className="text-rose-500" />
                <h3 className="text-xs font-black uppercase tracking-[0.25em] text-slate-900">Low & Out-of-Stock Alert</h3>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                {lowStockProducts.slice(0, 30).map((p) => {
                  const stock =
                    Array.isArray(p.variants) && p.variants.length > 0
                      ? p.variants.reduce((s, v) => s + Number(v.stock_quantity || 0), 0)
                      : Number(p.stock_quantity ?? 0);
                  return (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">{p.title}</p>
                        <p className="text-[0.65rem] text-slate-400">{p.category}</p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-lg font-black text-[0.65rem] ${
                          stock <= 0 ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {stock <= 0 ? "Out of stock" : `${stock} left`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
