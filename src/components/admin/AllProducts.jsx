import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaCopy,
  FaExternalLinkAlt,
  FaFileExport,
  FaSort,
  FaSortUp,
  FaSortDown,
} from "react-icons/fa";
import { LBC_CATEGORIES } from "../../utils/categories";
import ConfirmModal from "./ConfirmModal";

const AllProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSaleStatus, setSelectedSaleStatus] = useState("All");
  const [selectedStockFilter, setSelectedStockFilter] = useState("All");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmModal, setConfirmModal] = useState({ open: false, title: "", message: "", onConfirm: null });
  const [bulkLoading, setBulkLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [openStockId, setOpenStockId] = useState(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedSaleStatus, selectedStockFilter, itemsPerPage]);

  const categoryOptions = [
    { label: "All Categories", value: "All" },
    ...LBC_CATEGORIES.map((cat) => ({ label: cat, value: cat })),
  ];

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("API Error:", err);
        setLoading(false);
      });
  }, []);

  const getEffectiveStock = (product) => {
    const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
    if (!hasVariants) {
      return Number(product.stock_quantity ?? 0);
    }
    const tracked = product.variants.filter((v) => v.stock_quantity !== null && v.stock_quantity !== undefined);
    if (tracked.length === 0) return null;
    return tracked.reduce((sum, v) => sum + Number(v.stock_quantity || 0), 0);
  };

  // --- FILTER & SORT LOGIC ---
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = (product.title || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory ||
        (Array.isArray(product.categories) && product.categories.includes(selectedCategory));
      const matchesSale =
        selectedSaleStatus === "All"
          ? true
          : selectedSaleStatus === "On Sale"
            ? product.is_sale === true
            : product.is_sale === false;
      const effStock = getEffectiveStock(product);
      const matchesStock =
        selectedStockFilter === "All" ||
        (selectedStockFilter === "LowStock" && effStock !== null && effStock > 0 && effStock <= 5) ||
        (selectedStockFilter === "OutOfStock" && effStock !== null && effStock <= 0);

      return matchesSearch && matchesCategory && matchesSale && matchesStock;
    })
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      const dir = sortConfig.direction === "asc" ? 1 : -1;
      if (sortConfig.key === "title") {
        return (a.title || "").localeCompare(b.title || "") * dir;
      }
      if (sortConfig.key === "price") {
        return (Number(a.price || 0) - Number(b.price || 0)) * dir;
      }
      if (sortConfig.key === "stock") {
        const sa = getEffectiveStock(a) ?? -1;
        const sb = getEffectiveStock(b) ?? -1;
        return (sa - sb) * dir;
      }
      if (sortConfig.key === "is_sale") {
        return ((a.is_sale ? 1 : 0) - (b.is_sale ? 1 : 0)) * dir;
      }
      return 0;
    });

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="inline ml-1 opacity-40" size={10} />;
    return sortConfig.direction === "asc" ? (
      <FaSortUp className="inline ml-1 text-[#b89000]" size={10} />
    ) : (
      <FaSortDown className="inline ml-1 text-[#b89000]" size={10} />
    );
  };

  // --- DELETE LOGIC (ConfirmModal) ---
  const handleDelete = (slug, id, title) => {
    setConfirmModal({
      open: true,
      title: "Delete Product",
      message: `Are you sure you want to permanently delete "${title || slug}"? This action cannot be undone.`,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        const token = localStorage.getItem("orm_admin_token");
        try {
          const response = await fetch(
            `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/${slug}/`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Token ${token}`,
              },
            },
          );
          if (response.ok) {
            setProducts((prev) => prev.filter((product) => product.id !== id));
            setSelectedIds((prev) => prev.filter((sid) => sid !== id));
          } else {
            alert("Failed to delete. The product might have dependencies.");
          }
        } catch (error) {
          alert("Server Error");
        }
      },
    });
  };

  // --- DUPLICATE LOGIC ---
  const handleDuplicate = async (slug) => {
    const token = localStorage.getItem("orm_admin_token");
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/${slug}/duplicate`,
        {
          method: "POST",
          headers: { Authorization: `Token ${token}` },
        },
      );
      if (response.ok) {
        const cloned = await response.json();
        setProducts((prev) => [cloned, ...prev]);
      } else {
        const err = await response.json().catch(() => ({}));
        alert(err.error || "Failed to duplicate product.");
      }
    } catch {
      alert("Server Error while duplicating product.");
    }
  };

  // --- BULK ACTIONS ---
  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkAction = (action) => {
    if (selectedIds.length === 0) return;
    const isDelete = action === "delete";
    setConfirmModal({
      open: true,
      title: isDelete ? "Bulk Delete Products" : "Mark Out of Stock",
      message: isDelete
        ? `Are you sure you want to delete ${selectedIds.length} selected product(s)?`
        : `Set stock quantity to 0 for ${selectedIds.length} selected product(s)?`,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        setBulkLoading(true);
        const token = localStorage.getItem("orm_admin_token");
        try {
          const response = await fetch(
            `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/bulk`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Token ${token}`,
              },
              body: JSON.stringify({ action, ids: selectedIds }),
            },
          );
          if (response.ok) {
            if (isDelete) {
              setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
            } else {
              setProducts((prev) =>
                prev.map((p) =>
                  selectedIds.includes(p.id)
                    ? {
                        ...p,
                        stock_quantity: 0,
                        variants: Array.isArray(p.variants)
                          ? p.variants.map((v) => ({ ...v, stock_quantity: 0 }))
                          : p.variants,
                      }
                    : p
                )
              );
            }
            setSelectedIds([]);
          } else {
            const err = await response.json().catch(() => ({}));
            alert(err.error || "Bulk action failed.");
          }
        } catch {
          alert("Server Error during bulk action.");
        } finally {
          setBulkLoading(false);
        }
      },
    });
  };

  // --- EXPORT CSV ---
  const handleExportCSV = () => {
    const headers = ["ID", "Title", "Slug", "Category", "Price", "Stock", "Status", "SKU"];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredProducts.map((p) => {
      const stock = getEffectiveStock(p);
      return [
        p.id,
        p.title,
        p.slug,
        p.category,
        Number(p.price || 0),
        stock === null ? "N/A" : stock,
        p.is_sale ? "On Sale" : "Regular",
        p.sku || "",
      ]
        .map(escapeCsv)
        .join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lbc-products-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/image/placeholder.png";
    const pathStr = imagePath.toString().trim();
    if (pathStr.startsWith("data:")) return pathStr;
    if (pathStr.includes("http://") || pathStr.includes("https://") || pathStr.includes("http//") || pathStr.includes("https//")) {
      let clean = pathStr.startsWith("/") ? pathStr.slice(1) : pathStr;
      return clean.replace("https//", "https://").replace("http//", "http://");
    }
    const cleanPath = pathStr.startsWith("/") ? pathStr : `/${pathStr}`;
    if (cleanPath.startsWith("/images/")) {
      const storefrontBase = import.meta.env.VITE_STOREFRONT_URL || "https://lbcmoto.vercel.app";
      return `${storefrontBase}${cleanPath}`;
    }
    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return `${apiBase}${cleanPath}`;
  };

  return (
    <div className="space-y-8 animate-fadeInUp">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Inventory Management</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">All <span className="text-slate-900 font-heading">Products</span></h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">Managing {filteredProducts.length} Products</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl w-[240px] focus-within:border-orm-gold/50 transition-all">
            <FaSearch className="text-slate-500" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none ml-3 w-full text-[0.75rem] font-bold text-slate-900 placeholder:text-slate-300 tracking-tight"
            />
          </div>

          <select
            className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-slate-500 text-[0.7rem] font-bold outline-none focus:border-[#FECD08] cursor-pointer transition-all"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-slate-900">{opt.label}</option>
            ))}
          </select>

          <select
            className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-slate-500 text-[0.7rem] font-bold outline-none focus:border-[#FECD08] cursor-pointer transition-all"
            value={selectedSaleStatus}
            onChange={(e) => setSelectedSaleStatus(e.target.value)}
          >
            <option value="All" className="bg-white text-slate-900">All Status</option>
            <option value="On Sale" className="bg-white text-slate-900">On Sale</option>
            <option value="Regular" className="bg-white text-slate-900">Regular</option>
          </select>

          <select
            className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-slate-500 text-[0.7rem] font-bold outline-none focus:border-[#FECD08] cursor-pointer transition-all"
            value={selectedStockFilter}
            onChange={(e) => setSelectedStockFilter(e.target.value)}
          >
            <option value="All" className="bg-white text-slate-900">All Stock</option>
            <option value="LowStock" className="bg-white text-slate-900">Low Stock (≤ 5)</option>
            <option value="OutOfStock" className="bg-white text-slate-900">Out of Stock</option>
          </select>

          <button
            type="button"
            onClick={handleExportCSV}
            className="bg-white border border-slate-200 text-slate-700 hover:border-[#FECD08] px-4 py-3 rounded-xl font-black text-[0.65rem] uppercase tracking-[0.15em] transition-all flex items-center gap-2"
            title="Export filtered products to CSV"
          >
            <FaFileExport size={11} /> Export CSV
          </button>

          <Link to="/add-product" className="group relative overflow-hidden bg-[#FECD08] text-[#212121] font-bold px-6 py-3 rounded-xl font-black text-[0.7rem] uppercase tracking-[0.2em] transition-all flex items-center gap-2 hover:shadow-[0_10px_30px_rgba(251,176,59,0.3)] hover:-translate-y-1">
            <span className="relative z-10 flex items-center gap-2"><FaPlus size={10} /> Add Product</span>
            <div className="absolute inset-0 bg-white translate-y-[100%] transition-transform duration-500 group-hover:translate-y-0"></div>
          </Link>
        </div>
      </div>

      {/* BULK ACTIONS BAR */}
      {selectedIds.length > 0 && (
        <div className="bg-slate-900 text-white px-6 py-4 rounded-2xl flex items-center justify-between flex-wrap gap-4 shadow-lg">
          <span className="text-[0.7rem] font-black uppercase tracking-widest">
            {selectedIds.length} product{selectedIds.length > 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              disabled={bulkLoading}
              onClick={() => handleBulkAction("out_of_stock")}
              className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[0.65rem] font-black uppercase tracking-widest hover:bg-amber-500 hover:text-slate-900 transition-all"
            >
              Mark Out of Stock
            </button>
            <button
              type="button"
              disabled={bulkLoading}
              onClick={() => handleBulkAction("delete")}
              className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[0.65rem] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all"
            >
              Delete Selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 py-2 rounded-xl bg-white/10 text-slate-300 text-[0.65rem] font-bold uppercase tracking-widest hover:bg-white/20"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* PRODUCTS TABLE */}
      <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 rounded-[2rem] overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40">
            <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Products...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 pl-6 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all filtered products"
                      checked={
                        filteredProducts.length > 0 &&
                        filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).every((p) => selectedIds.includes(p.id))
                      }
                      onChange={(e) => {
                        const pageIds = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((p) => p.id);
                        if (e.target.checked) {
                          setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
                        } else {
                          setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
                        }
                      }}
                      className="w-4 h-4 accent-[#FECD08] cursor-pointer"
                    />
                  </th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Image</th>
                  <th
                    onClick={() => handleSort("title")}
                    className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 cursor-pointer hover:text-slate-900 select-none"
                  >
                    Product Information {renderSortIcon("title")}
                  </th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Category</th>
                  <th
                    onClick={() => handleSort("stock")}
                    className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 cursor-pointer hover:text-slate-900 select-none"
                  >
                    Inventory {renderSortIcon("stock")}
                  </th>
                  <th
                    onClick={() => handleSort("price")}
                    className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 cursor-pointer hover:text-slate-900 select-none"
                  >
                    Price {renderSortIcon("price")}
                  </th>
                  <th
                    onClick={() => handleSort("is_sale")}
                    className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 cursor-pointer hover:text-slate-900 select-none"
                  >
                    Status {renderSortIcon("is_sale")}
                  </th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {(() => {
                  const indexOfLastItem = currentPage * itemsPerPage;
                  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
                  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

                  return (
                    <>
                      {currentItems.length > 0 ? (
                        currentItems.map((product, rowIdx) => (
                          <tr key={product.id} className="group transition-all hover:bg-slate-100/50">
                            <td className="p-4 pl-6">
                              <input
                                type="checkbox"
                                aria-label={`Select ${product.title}`}
                                checked={selectedIds.includes(product.id)}
                                onChange={() => toggleSelect(product.id)}
                                className="w-4 h-4 accent-[#FECD08] cursor-pointer"
                              />
                            </td>
                            <td className="p-6">
                              <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-white group-hover:border-[#FECD08]/30 transition-all duration-500">
                                <img
                                  src={getImageUrl(product.image)}
                                  alt={product.title}
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                              </div>
                            </td>
                            <td className="p-6">
                              <div className="flex flex-col gap-1">
                                <span className="font-bold text-slate-900 text-[0.85rem] tracking-tight group-hover:text-[#b89000] transition-colors">{product.title}</span>
                                <span className="text-[0.5rem] font-black text-slate-500 uppercase tracking-[0.2em]">URL: /{product.slug}</span>
                              </div>
                            </td>
                            <td className="p-6">
                              <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-[0.6rem] font-black text-slate-500 uppercase tracking-widest">{product.category}</span>
                            </td>
                            <td className="p-6 overflow-visible">
                              {(() => {
                                const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
                                if (!hasVariants) {
                                  if (product.stock_quantity === null || product.stock_quantity === undefined) {
                                    return (
                                      <span className="text-[0.75rem] font-bold text-slate-400">-</span>
                                    );
                                  }
                                  if (Number(product.stock_quantity) <= 0) {
                                    return (
                                      <div className="flex items-center gap-2" title="Out of stock">
                                        <span className="font-black text-base text-rose-500 leading-none">-</span>
                                      </div>
                                    );
                                  }
                                  return (
                                    <div className="flex items-center gap-3">
                                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                      <span className="text-[0.65rem] font-bold text-slate-500">
                                        {product.stock_quantity} in stock
                                      </span>
                                    </div>
                                  );
                                }

                                const trackedVars = product.variants.filter(
                                  (v) => v.stock_quantity !== null && v.stock_quantity !== undefined
                                );
                                const inStockVars = trackedVars.filter((v) => Number(v.stock_quantity) > 0);

                                if (trackedVars.length === 0) {
                                  return (
                                    <span className="text-[0.75rem] font-bold text-slate-400">-</span>
                                  );
                                }

                                if (inStockVars.length === 0) {
                                  return (
                                    <div className="flex items-center gap-2" title="Out of stock">
                                      <span className="font-black text-base text-rose-500 leading-none">-</span>
                                    </div>
                                  );
                                }

                                const isSingleInStock = inStockVars.length === 1;
                                const isClickOpen = openStockId === product.id;

                                return (
                                  <div className="relative inline-block group/stock">
                                    {isSingleInStock ? (
                                      <button
                                        type="button"
                                        onClick={() => setOpenStockId(isClickOpen ? null : product.id)}
                                        className="inline-flex items-center gap-2.5 cursor-pointer group-hover/stock:text-amber-700"
                                        title="Click to view all variants"
                                      >
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                        <span className="text-[0.7rem] font-bold text-slate-700 underline decoration-dotted underline-offset-4">
                                          {inStockVars[0].stock_quantity} in stock
                                        </span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[0.65rem] font-black uppercase tracking-wider hover:bg-amber-100 transition-colors cursor-default"
                                      >
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                        <span>View Stock</span>
                                      </button>
                                    )}
                                    <div
                                      className={`${
                                        isSingleInStock
                                          ? isClickOpen
                                            ? "block"
                                            : "hidden"
                                          : "hidden group-hover/stock:block"
                                      } absolute left-0 ${rowIdx < 2 ? "top-full mt-2" : "bottom-full mb-2"} z-50 w-64 rounded-xl bg-slate-900 text-white p-3 shadow-2xl border border-slate-700`}
                                    >
                                      <div className="text-[0.6rem] font-black uppercase tracking-widest text-amber-400 mb-2 pb-1.5 border-b border-slate-700 flex items-center justify-between">
                                        <span>Variant Stock ({product.variants.length})</span>
                                        {isSingleInStock && (
                                          <button
                                            type="button"
                                            onClick={() => setOpenStockId(null)}
                                            className="text-slate-400 hover:text-white text-[0.65rem]"
                                          >
                                            ✕
                                          </button>
                                        )}
                                      </div>
                                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                        {product.variants.map((v, idx) => {
                                          const hasQty = v.stock_quantity !== null && v.stock_quantity !== undefined;
                                          const qty = Number(v.stock_quantity);
                                          const label = !hasQty ? "—" : qty > 0 ? qty : "-";
                                          return (
                                            <div key={v.id || idx} className="flex items-center justify-between gap-2 text-[0.7rem]">
                                              <span className="text-slate-200 truncate">{v.color || `Variant ${idx + 1}`}</span>
                                              <span
                                                className={`font-black shrink-0 px-1.5 py-0.5 rounded ${
                                                  !hasQty
                                                    ? "bg-slate-700 text-slate-300"
                                                    : qty > 0
                                                    ? "bg-emerald-500/20 text-emerald-300"
                                                    : "bg-rose-500/20 text-rose-400"
                                                }`}
                                              >
                                                {label}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })()}
                            </td>
                            <td className="p-6">
                              <span className="font-black text-slate-900 text-[0.8rem] tracking-tighter">₹{Number(product.price).toLocaleString()}</span>
                            </td>
                            <td className="p-6">
                              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${product.is_sale ? "bg-[#FECD08]/10 border-[#FECD08]/20 text-[#b89000]" : "bg-slate-100 border-slate-200 text-slate-600"}`}>
                                 <div className={`w-1 h-1 rounded-full ${product.is_sale ? "bg-[#FECD08]" : "bg-white/40"}`}></div>
                                 <span className="text-[0.55rem] font-black uppercase tracking-widest">{product.is_sale ? "On Sale" : "Regular"}</span>
                              </div>
                            </td>
                            <td className="p-6">
                              <div className="flex justify-end gap-2">
                                <a
                                  href={`${import.meta.env.VITE_STOREFRONT_URL || "https://lbcmoto.vercel.app"}/#product/${product.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="View on Store"
                                  className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center transition-all hover:bg-slate-900 hover:text-white active:scale-90"
                                >
                                  <FaExternalLinkAlt size={12} />
                                </a>
                                <button
                                  type="button"
                                  title="Duplicate Product"
                                  onClick={() => handleDuplicate(product.slug)}
                                  className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center transition-all hover:bg-amber-100 hover:text-amber-700 active:scale-90"
                                >
                                  <FaCopy size={13} />
                                </button>
                                <button
                                  type="button"
                                  title="Edit Product"
                                  className="w-10 h-10 rounded-xl bg-slate-100 text-black flex items-center justify-center transition-all hover:bg-[#FECD08] active:scale-90"
                                  onClick={() => navigate(`/edit-product/${product.slug}`)}
                                >
                                  <FaEdit size={14} className="text-black" />
                                </button>
                                <button
                                  type="button"
                                  title="Delete Product"
                                  className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center transition-all hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 active:scale-90"
                                  onClick={() => handleDelete(product.slug, product.id, product.title)}
                                >
                                  <FaTrash size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="p-20 text-center">
                             <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-300">No products found</span>
                          </td>
                        </tr>
                      )}

                      {/* PAGINATION BLOCK */}
                      {filteredProducts.length > 0 && (
                        <tr>
                          <td colSpan="7" className="p-6 bg-slate-50 border-t border-slate-100">
                            <div className="flex justify-between items-center gap-4 flex-wrap">
                              <div className="flex items-center gap-6 flex-wrap">
                                <span className="text-[0.65rem] font-bold text-slate-500 uppercase tracking-widest">
                                  Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredProducts.length)} of {filteredProducts.length} entries
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Show</span>
                                  <select
                                    value={itemsPerPage}
                                    onChange={(e) => {
                                      setItemsPerPage(Number(e.target.value));
                                      setCurrentPage(1);
                                    }}
                                    className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-slate-700 text-[0.7rem] font-bold outline-none cursor-pointer focus:border-[#FECD08]"
                                  >
                                    {[10, 25, 50, 100].map((size) => (
                                      <option key={size} value={size}>{size}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              {totalPages > 1 && (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(1)}
                                    className="p-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-[0.65rem] font-bold uppercase tracking-wider transition-all"
                                    title="First Page"
                                  >
                                    <FaAngleDoubleLeft size={10} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                    className="p-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-[0.65rem] font-bold uppercase tracking-wider transition-all"
                                    title="Previous Page"
                                  >
                                    <FaChevronLeft size={10} />
                                  </button>
                                  {(() => {
                                    let start = Math.max(1, currentPage - 2);
                                    let end = Math.min(totalPages, start + 4);
                                    if (end === totalPages) start = Math.max(1, totalPages - 4);
                                    const pages = [];
                                    for (let i = start; i <= end; i++) pages.push(i);
                                    return pages;
                                  })().map((pageNum) => (
                                    <button
                                      key={pageNum}
                                      type="button"
                                      onClick={() => setCurrentPage(pageNum)}
                                      className={`w-8 h-8 rounded-xl text-[0.65rem] font-black uppercase transition-all ${
                                        currentPage === pageNum
                                          ? "bg-[#FECD08] text-[#212121] font-bold shadow-md shadow-[#FECD08]/20"
                                          : "border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
                                      }`}
                                    >
                                      {pageNum}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                    className="p-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-[0.65rem] font-bold uppercase tracking-wider transition-all"
                                    title="Next Page"
                                  >
                                    <FaChevronRight size={10} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(totalPages)}
                                    className="p-2.5 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-[0.65rem] font-bold uppercase tracking-wider transition-all"
                                    title="Last Page"
                                  >
                                    <FaAngleDoubleRight size={10} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })()}
              </tbody>
            </table>
          </div>
        ) }
      </div>

      <ConfirmModal
        isOpen={confirmModal.open}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};

export default AllProducts;
