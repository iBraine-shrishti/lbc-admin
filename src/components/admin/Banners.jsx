import React, { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaEdit, FaImages, FaTimes } from "react-icons/fa";
import ConfirmModal from "./ConfirmModal";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const emptyForm = {
  title: "",
  subtitle: "",
  badge: "",
  image: "",
  cta_text: "Shop Now",
  cta_link: "/categories",
  sort_order: 0,
  is_active: true,
};

const Banners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmModal, setConfirmModal] = useState({ open: false, title: "", message: "", onConfirm: null });

  const loadBanners = () => {
    setLoading(true);
    fetch(`${BASE_URL}/api/banners`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setBanners(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Banners load error:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({
      title: b.title || "",
      subtitle: b.subtitle || "",
      badge: b.badge || "",
      image: b.image || "",
      cta_text: b.cta_text || "Shop Now",
      cta_link: b.cta_link || "/categories",
      sort_order: Number(b.sort_order || 0),
      is_active: b.is_active !== false,
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("orm_admin_token");
    const url = editingId ? `${BASE_URL}/api/banners/${editingId}` : `${BASE_URL}/api/banners`;
    const method = editingId ? "PATCH" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowModal(false);
        loadBanners();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Failed to save banner.");
      }
    } catch {
      alert("Network error saving banner.");
    }
  };

  const handleDelete = (b) => {
    setConfirmModal({
      open: true,
      title: "Delete Banner",
      message: `Are you sure you want to delete banner "${b.title}"?`,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        const token = localStorage.getItem("orm_admin_token");
        const res = await fetch(`${BASE_URL}/api/banners/${b.id}`, {
          method: "DELETE",
          headers: { Authorization: `Token ${token}` },
        });
        if (res.ok) {
          setBanners((prev) => prev.filter((item) => item.id !== b.id));
        }
      },
    });
  };

  return (
    <div className="space-y-8 animate-fadeInUp pb-20">
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Storefront Merchandising</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">
            Homepage <span className="text-slate-900 font-heading">Banners</span>
          </h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">
            Managing Hero Slides & Promotional Banners
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="bg-[#FECD08] text-[#212121] px-6 py-3 rounded-xl font-black text-[0.7rem] uppercase tracking-[0.2em] flex items-center gap-2 hover:shadow-md transition-all cursor-pointer"
        >
          <FaPlus size={10} /> Add Banner
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Banners...</span>
          </div>
        ) : banners.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400">
            <FaImages size={32} className="mb-3 opacity-40" />
            <p className="text-xs font-black uppercase tracking-widest">No banners created yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {banners.map((b) => (
              <div key={b.id} className="p-6 flex items-center justify-between gap-6 flex-wrap hover:bg-slate-50/70">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-24 h-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {b.image ? (
                      <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                    ) : (
                      <FaImages className="text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-slate-900 text-sm truncate">{b.title}</h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[0.6rem] font-black uppercase ${
                          b.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {b.is_active ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{b.subtitle || b.cta_link}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-[#FECD08] hover:text-slate-900"
                  >
                    <FaEdit size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b)}
                    className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600"
                  >
                    <FaTrash size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
                {editingId ? "Edit Banner" : "Add Homepage Banner"}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700">
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                />
              </div>
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                />
              </div>
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Image URL *</label>
                <input
                  type="text"
                  required
                  placeholder="/images/banners/hero.jpg or https://..."
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">CTA Text</label>
                  <input
                    type="text"
                    value={form.cta_text}
                    onChange={(e) => setForm({ ...form, cta_text: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                  />
                </div>
                <div>
                  <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">CTA Link</label>
                  <input
                    type="text"
                    value={form.cta_link}
                    onChange={(e) => setForm({ ...form, cta_link: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="w-4 h-4 accent-[#FECD08]"
                  />
                  <span>Active on Storefront</span>
                </label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                  className="w-24 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                  title="Sort Order"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-[0.65rem] font-black uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FECD08] text-[#212121] text-[0.65rem] font-black uppercase tracking-widest"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default Banners;
