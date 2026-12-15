import { useState, useEffect } from "react";
import { FaEnvelopeOpenText, FaSyncAlt } from "react-icons/fa";

const BASE_URL = import.meta.env.VITE_API_URL || "https://lbc-backend-tyt4.onrender.com";

export default function ContactInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("orm_admin_token");
      const res = await fetch(`${BASE_URL}/api/contact/`, {
        headers: { Authorization: `Token ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setInquiries(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch inquiries:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  return (
    <div className="p-6 md:p-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
            Contact Inquiries
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Total Inquiries: <span className="text-slate-900 font-black">{inquiries.length}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={fetchInquiries}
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
            Loading inquiries...
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-10 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            No contact inquiries yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[0.65rem] font-black uppercase tracking-widest text-slate-500">
                  <th className="py-3.5 px-5">#</th>
                  <th className="py-3.5 px-5">Name &amp; Contact</th>
                  <th className="py-3.5 px-5">Bike / Topic</th>
                  <th className="py-3.5 px-5">Message</th>
                  <th className="py-3.5 px-5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {inquiries.map((inq, idx) => (
                  <tr key={inq.id || idx} className="hover:bg-slate-50/70 transition-colors align-top">
                    <td className="py-3.5 px-5 font-bold text-slate-400 text-xs">{idx + 1}</td>
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <FaEnvelopeOpenText className="text-amber-500 shrink-0" size={12} />
                        {inq.name}
                      </div>
                      <div className="text-xs text-slate-500">{inq.email}</div>
                      {inq.phone && <div className="text-xs text-slate-500">{inq.phone}</div>}
                    </td>
                    <td className="py-3.5 px-5 text-xs">
                      {inq.bike_model && <div className="font-semibold text-slate-800">{inq.bike_model}</div>}
                      <div className="text-slate-500">{inq.subject || "—"}</div>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-700 max-w-md whitespace-pre-wrap">
                      {inq.message}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-500 whitespace-nowrap">
                      {inq.created_at ? new Date(inq.created_at).toLocaleString() : "—"}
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
