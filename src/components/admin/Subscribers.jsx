import { useState, useEffect } from "react";
import { FaEnvelope, FaSyncAlt } from "react-icons/fa";

const BASE_URL = import.meta.env.VITE_API_URL || "https://lbc-backend-tyt4.onrender.com";

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("orm_admin_token");
      const res = await fetch(`${BASE_URL}/api/newsletter/`, {
        headers: { Authorization: `Token ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSubscribers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch subscribers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  return (
    <div className="p-6 md:p-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
            Newsletter Subscribers
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Total Subscribers: <span className="text-slate-900 font-black">{subscribers.length}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={fetchSubscribers}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} size={11} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            Loading subscribers...
          </div>
        ) : subscribers.length === 0 ? (
          <div className="p-10 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            No newsletter subscribers yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[0.65rem] font-black uppercase tracking-widest text-slate-500">
                  <th className="py-3.5 px-5">#</th>
                  <th className="py-3.5 px-5">Email Address</th>
                  <th className="py-3.5 px-5">Subscribed On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {subscribers.map((sub, idx) => (
                  <tr key={sub.id || idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-400 text-xs">{idx + 1}</td>
                    <td className="py-3.5 px-5 font-semibold text-slate-900 flex items-center gap-2.5">
                      <FaEnvelope className="text-amber-500" size={13} />
                      {sub.email}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-500">
                      {sub.created_at ? new Date(sub.created_at).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
