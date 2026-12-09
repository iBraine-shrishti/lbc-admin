import React, { useEffect, useState } from "react";
import { FaStar, FaCheck, FaTimes, FaTrash } from "react-icons/fa";
import ConfirmModal from "./ConfirmModal";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [confirmModal, setConfirmModal] = useState({ open: false, title: "", message: "", onConfirm: null });
  const token = localStorage.getItem("orm_admin_token") || localStorage.getItem("admin_token");

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/reviews/?include_all=true`);
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/api/reviews/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleDelete = (id) => {
    setConfirmModal({
      open: true,
      title: "Delete Review",
      message: "Are you sure you want to delete this review permanently?",
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        try {
          const res = await fetch(`${API_BASE}/api/reviews/${id}/`, {
            method: "DELETE",
            headers: { Authorization: `Token ${token}` },
          });
          if (res.ok) {
            setReviews((prev) => prev.filter((r) => r.id !== id));
          }
        } catch (err) {
          console.error("Delete review error:", err);
        }
      },
    });
  };

  const counts = {
    all: reviews.length,
    pending: reviews.filter((r) => (r.status || "pending") === "pending").length,
    approved: reviews.filter((r) => r.status === "approved").length,
    rejected: reviews.filter((r) => r.status === "rejected").length,
  };

  const visible = reviews.filter((r) =>
    filterStatus === "all" ? true : (r.status || "pending") === filterStatus
  );

  return (
    <div className="space-y-8 animate-fadeInUp">
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">
              Customer Feedback
            </span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">
            Product <span className="font-heading">Reviews</span>
          </h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">
            Approve or reject customer reviews before they appear on the storefront
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {["all", "pending", "approved", "rejected"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 rounded-xl text-[0.65rem] font-black uppercase tracking-widest transition-all cursor-pointer border ${
                filterStatus === st
                  ? "bg-[#FECD08] text-slate-950 border-[#FECD08] shadow-md"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              }`}
            >
              {st} ({counts[st]})
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs font-black uppercase tracking-widest text-slate-400">
            Loading reviews...
          </div>
        ) : visible.length === 0 ? (
          <div className="p-16 text-center text-xs font-black uppercase tracking-widest text-slate-400">
            No {filterStatus === "all" ? "" : filterStatus} reviews found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((rev) => {
              const st = rev.status || "pending";
              return (
                <div key={rev.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-black text-sm text-slate-900">{rev.author || rev.name}</span>
                      {rev.bike && (
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[0.65rem] font-bold text-slate-600 uppercase">
                          {rev.bike}
                        </span>
                      )}
                      <span className="flex items-center text-amber-500 text-xs">
                        {[...Array(Math.max(1, Math.min(5, Number(rev.rating) || 5)))].map((_, idx) => (
                          <FaStar key={idx} />
                        ))}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[0.6rem] font-black uppercase tracking-wider ${
                          st === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : st === "rejected"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {st}
                      </span>
                      <span className="text-[0.65rem] text-slate-400">
                        {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {rev.product_title && (
                      <div className="text-[0.7rem] font-bold text-slate-500">
                        Product: <span className="text-slate-800">{rev.product_title}</span>
                      </div>
                    )}
                    {rev.title && (
                      <div className="font-bold text-xs text-slate-800">"{rev.title}"</div>
                    )}
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    {((Array.isArray(rev.images) && rev.images.length > 0) || rev.video) && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        {(Array.isArray(rev.images) ? rev.images : []).slice(0, 5).map((imgUrl, idx) => {
                          const src = imgUrl.startsWith("http") ? imgUrl : `${API_BASE}${imgUrl.startsWith("/") ? "" : "/"}${imgUrl}`;
                          return (
                            <a key={idx} href={src} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 block">
                              <img src={src} alt={`Review ${idx + 1}`} className="w-full h-full object-cover" />
                            </a>
                          );
                        })}
                        {rev.video && (() => {
                          const vSrc = rev.video.startsWith("http") ? rev.video : `${API_BASE}${rev.video.startsWith("/") ? "" : "/"}${rev.video}`;
                          return (
                            <video
                              src={vSrc}
                              controls
                              className="h-16 w-28 rounded-xl border border-slate-200 bg-black object-cover"
                            />
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {st !== "approved" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(rev.id, "approved")}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[0.65rem] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <FaCheck size={10} /> Approve
                      </button>
                    )}
                    {st !== "rejected" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(rev.id, "rejected")}
                        className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[0.65rem] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <FaTimes size={10} /> Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(rev.id)}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-red-500 text-slate-500 hover:text-white transition-colors cursor-pointer"
                      title="Delete review"
                    >
                      <FaTrash size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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

export default Reviews;
