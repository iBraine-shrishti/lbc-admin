import React, { useState, useEffect } from "react";
import { FaSearch, FaUsers, FaChartPie, FaUserClock, FaHistory } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const CustomerSegments = () => {
  const navigate = useNavigate();
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("orm_admin_token");
    const base = import.meta.env.VITE_API_URL || "http://localhost:8000";
    const headers = { Authorization: `Token ${token}` };

    Promise.all([
      fetch(`${base}/api/customers/`, { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch(`${base}/api/newsletter/`, { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch(`${base}/api/orders/`, { headers }).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([custData, subsData, ordersData]) => {
        const customers = Array.isArray(custData) ? custData : [];
        const subscribers = Array.isArray(subsData) ? subsData : [];
        const orders = Array.isArray(ordersData) ? ordersData : [];

        const total = customers.length;
        const pct = (count) => (total > 0 ? `${Math.round((count / total) * 100)}%` : "0%");
        const formatLatest = (arr) => {
          if (!Array.isArray(arr) || arr.length === 0) return "No activity yet";
          const latestTs = Math.max(
            ...arr.map((x) => new Date(x.updated_at || x.created_at || 0).getTime()).filter(Boolean)
          );
          return latestTs > 0 ? new Date(latestTs).toLocaleDateString() : "—";
        };

        const purchasedOnce = customers.filter((c) => Number(c.orders_count || 0) >= 1);
        const purchasedMore = customers.filter((c) => Number(c.orders_count || 0) > 1);
        const neverPurchased = customers.filter((c) => Number(c.orders_count || 0) === 0);
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        const abandonedCheckouts = orders.filter(
          (o) => !o.is_deleted && !o.is_paid && new Date(o.created_at).getTime() >= thirtyDaysAgo
        );

        const generatedSegments = [
          {
            id: 1,
            name: "Purchased at least once",
            count: purchasedOnce.length,
            percent: pct(purchasedOnce.length),
            updated: formatLatest(purchasedOnce),
            icon: <FaUsers />,
          },
          {
            id: 2,
            name: "Newsletter Subscribers",
            count: subscribers.length,
            percent: total > 0 ? `${Math.min(100, Math.round((subscribers.length / total) * 100))}%` : "0%",
            updated: formatLatest(subscribers),
            icon: <FaUserClock />,
          },
          {
            id: 3,
            name: "Unpaid / Abandoned Checkouts (30d)",
            count: abandonedCheckouts.length,
            percent: orders.length > 0 ? `${Math.round((abandonedCheckouts.length / orders.length) * 100)}%` : "0%",
            updated: formatLatest(abandonedCheckouts),
            icon: <FaHistory />,
          },
          {
            id: 4,
            name: "Repeat Buyers",
            count: purchasedMore.length,
            percent: pct(purchasedMore.length),
            updated: formatLatest(purchasedMore),
            icon: <FaChartPie />,
          },
          {
            id: 5,
            name: "Registered Without Orders",
            count: neverPurchased.length,
            percent: pct(neverPurchased.length),
            updated: formatLatest(neverPurchased),
            icon: <FaUsers />,
          },
        ];
        setSegments(generatedSegments);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const getFilterType = (id) => {
    switch (id) {
      case 1: return "purchased_once";
      case 4: return "purchased_more";
      case 5: return "never_purchased";
      default: return "all";
    }
  };

  return (
    <div className="space-y-8 animate-fadeInUp pb-20">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Segmentation</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">Customer <span className="text-slate-900 font-heading">Segments</span></h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">Classifying Customer Groups</p>
        </div>
        <button className="bg-[#FECD08] text-[#212121] font-bold px-8 py-3 rounded-xl font-black text-[0.6rem] uppercase tracking-[0.2em] transition-all hover:shadow-[0_10px_30px_rgba(251,176,59,0.3)] active:scale-95">Create Segment</button>
      </div>

      {/* TABLE BOX */}
      <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 rounded-[2rem] overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50">
           <div className="flex items-center bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl w-full focus-within:border-orm-gold/50 transition-all">
              <FaSearch size={12} className="text-slate-500" />
              <input
                type="text"
                placeholder="Search segments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none ml-3 w-full text-[0.7rem] font-bold text-slate-900 placeholder:text-slate-300"
              />
           </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-40 flex flex-col items-center justify-center">
               <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
               <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Segments...</span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <th width="50" className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">
                     <input type="checkbox" className="accent-orm-gold" />
                  </th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Segment Name</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Customers</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {segments
                  .filter((seg) => seg.name.toLowerCase().includes(searchTerm.trim().toLowerCase()))
                  .map((seg) => (
                  <tr
                    key={seg.id}
                    onClick={() => navigate(`/customers?segment=${getFilterType(seg.id)}`)}
                    className="group transition-all hover:bg-slate-100/50 cursor-pointer"
                  >
                    <td className="p-6">
                       <input type="checkbox" className="accent-orm-gold" onClick={(e) => e.stopPropagation()} />
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-[#b89000] group-hover:bg-[#FECD08] group-hover:text-white transition-all duration-500">
                            {seg.icon}
                         </div>
                         <span className="font-bold text-slate-900 text-[0.85rem] uppercase tracking-tight group-hover:text-[#b89000] transition-colors">{seg.name}</span>
                      </div>
                    </td>
                    <td className="p-6 text-right">
                       <div className="flex flex-col items-end">
                          <span className="text-[0.8rem] font-black text-slate-900 tracking-tighter">{seg.percent}</span>
                          <span className="text-[0.55rem] font-bold text-slate-500 uppercase tracking-widest">{seg.count} customers</span>
                       </div>
                    </td>
                    <td className="p-6 text-right">
                       <span className="text-[0.65rem] font-bold text-slate-700 uppercase tracking-widest">{seg.updated}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerSegments;
