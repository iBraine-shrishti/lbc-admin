import React, { useState, useEffect } from "react";
import { FaPlus, FaImage, FaLayerGroup, FaEdit } from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";

const Collections = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("orm_admin_token");
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/collections/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Token ${token}`
      }
    })
      .then((res) => {
        if (res.status === 401) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setCollections(
          list.filter(
            (c) => c.slug !== "top-selling-items" && !/^top selling items$/i.test((c.title || "").trim())
          )
        );
        setLoading(false);
      })
      .catch((err) => {
        console.error("Collections Error:", err);
        setLoading(false);
      });
  }, []);

  const getImageUrl = (collection) => {
    const resolvePath = (raw) => {
      if (!raw) return null;
      const pathStr = raw.toString().trim();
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
      return `${import.meta.env.VITE_API_URL || "http://localhost:8000"}${cleanPath}`;
    };

    return resolvePath(collection.image) || resolvePath(collection.first_product_image) || null;
  };

  return (
    <div className="space-y-8 animate-fadeInUp pb-20">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Organization</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">All <span className="text-slate-900 font-heading">Categories</span></h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">Managing {collections.length} Product Categories</p>
        </div>

        <Link
          to="/products/categories/new"
          className="group relative overflow-hidden bg-[#FECD08] text-[#212121] font-bold px-8 py-3 rounded-xl font-black text-[0.7rem] uppercase tracking-[0.2em] transition-all flex items-center gap-2 hover:shadow-[0_10px_30px_rgba(251,176,59,0.3)] hover:-translate-y-1"
        >
          <span className="relative z-10 flex items-center gap-2"><FaPlus size={10} /> Create Category</span>
          <div className="absolute inset-0 bg-white translate-y-[100%] transition-transform duration-500 group-hover:translate-y-0"></div>
        </Link>
      </div>

      {/* TABLE BOX */}
      <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 rounded-[2rem] overflow-hidden">
        {/* TAB BAR */}
        <div className="p-6 border-b border-slate-200 flex items-center bg-slate-50">
           <div className="flex gap-2">
              <button className="px-6 py-2 rounded-full text-[0.6rem] font-black uppercase tracking-widest bg-[#FECD08] text-[#212121] font-bold shadow-md shadow-[#FECD08]/20 transition-all">All Categories</button>
           </div>
        </div>

        {/* DATA TABLE */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-40 flex flex-col items-center justify-center">
               <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
               <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Categories...</span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <th width="50" className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">
                     <input type="checkbox" className="accent-orm-gold" />
                  </th>
                  <th width="100" className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Visual</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Category Name</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Product Count</th>
                  <th width="100" className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {collections.length > 0 ? (
                  collections.map((col, idx) => (
                    <tr
                      key={col.id}
                      onClick={() => navigate(`/products/categories/${col.id}`)}
                      className="group transition-all hover:bg-slate-100/50 cursor-pointer"
                    >
                      <td className="p-6">
                         <input type="checkbox" className="accent-orm-gold" onClick={(e) => e.stopPropagation()} />
                      </td>
                      <td className="p-6">
                        <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl overflow-hidden group-hover:border-[#FECD08]/30 transition-all duration-500 flex items-center justify-center">
                          {getImageUrl(col) ? (
                            <img src={getImageUrl(col)} alt={col.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          ) : (
                            <FaLayerGroup className="text-slate-300 text-xl" />
                          )}
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="font-bold text-slate-900 text-[0.9rem] uppercase tracking-tight group-hover:text-[#b89000] transition-colors">{col.title}</span>
                        <div className="text-[0.5rem] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
                          #{String(idx + 1).padStart(2, "0")}
                        </div>
                      </td>
                      <td className="p-6 text-right">
                        <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-[0.6rem] font-black text-slate-500 uppercase tracking-widest group-hover:text-[#b89000] group-hover:border-orm-gold/40 transition-all">
                          {col.product_count || 0} products
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        <button
                          type="button"
                          title={`Edit ${col.title}`}
                          aria-label={`Edit ${col.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/products/categories/${col.id}`);
                          }}
                          className="w-10 h-10 rounded-xl bg-slate-100 text-black inline-flex items-center justify-center transition-all hover:bg-[#FECD08] active:scale-90"
                        >
                          <FaEdit size={14} className="text-black" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="p-20 text-center">
                       <div className="space-y-4">
                          <p className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-300">No categories found</p>
                          <Link to="/products/categories/new" className="text-[#b89000] text-[0.65rem] font-black uppercase tracking-widest hover:underline">Create First Category &rarr;</Link>
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collections;
