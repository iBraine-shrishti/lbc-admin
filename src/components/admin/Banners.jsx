import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaPlus, FaTrash, FaEdit, FaImages, FaTimes, FaCloudUploadAlt, FaSave, FaUndo } from "react-icons/fa";
import ConfirmModal from "./ConfirmModal";
import { resolveAdminImageUrl } from "../../utils/media";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const STOREFRONT_URL = import.meta.env.VITE_STOREFRONT_URL || "https://lbcmoto.vercel.app";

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
  const [modalImageFile, setModalImageFile] = useState(null);

  // Quick Homepage 1st Cover controls
  const [coverUrl, setCoverUrl] = useState("");
  const [coverSaving, setCoverSaving] = useState(false);
  const [coverStatus, setCoverStatus] = useState("");

  const [confirmModal, setConfirmModal] = useState({ open: false, title: "", message: "", onConfirm: null });

  const loadBanners = () => {
    setLoading(true);
    fetch(`${BASE_URL}/api/banners`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setBanners(list);
        const primary = list.find((b) => b.is_active !== false && b.image) || list[0];
        setCoverUrl(primary?.image || "");
      })
      .catch((err) => console.error("Banners load error:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const primaryBanner = banners.find((b) => b.is_active !== false && b.image) || banners[0] || null;
  const previewSrc = coverUrl
    ? resolveAdminImageUrl(coverUrl)
    : `${STOREFRONT_URL}/images/hero-banner.webp`;

  const savePrimaryCover = async ({ urlValue = coverUrl, file = null } = {}) => {
    setCoverSaving(true);
    setCoverStatus("");
    const token = localStorage.getItem("orm_admin_token");
    try {
      const fd = new FormData();
      fd.append("title", primaryBanner?.title || "Homepage Hero Cover");
      fd.append("subtitle", primaryBanner?.subtitle || "Gear up for every adventure");
      fd.append("sort_order", "0");
      fd.append("is_active", "true");
      if (file) {
        fd.append("image", file);
      } else {
        fd.append("image", (urlValue || "").trim());
      }

      const targetUrl = primaryBanner
        ? `${BASE_URL}/api/banners/${primaryBanner.id}`
        : `${BASE_URL}/api/banners`;
      const method = primaryBanner ? "PATCH" : "POST";

      const res = await fetch(targetUrl, {
        method,
        headers: { Authorization: `Token ${token}` },
        body: fd,
      });

      if (res.ok) {
        const saved = await res.json();
        setCoverUrl(saved.image || "");
        setCoverStatus("Homepage hero cover updated!");
        loadBanners();
      } else {
        const err = await res.json().catch(() => ({}));
        setCoverStatus(err.error || "Failed to update cover.");
      }
    } catch {
      setCoverStatus("Network error while updating cover.");
    } finally {
      setCoverSaving(false);
    }
  };

  const handleCoverFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    savePrimaryCover({ file });
  };

  const handleResetDefaultCover = async () => {
    if (!primaryBanner) {
      setCoverUrl("");
      setCoverStatus("Using default storefront cover.");
      return;
    }
    await savePrimaryCover({ urlValue: "" });
  };

  const openCreate = () => {
    setEditingId(null);
    setModalImageFile(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setModalImageFile(null);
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
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("subtitle", form.subtitle);
      fd.append("badge", form.badge);
      fd.append("cta_text", form.cta_text);
      fd.append("cta_link", form.cta_link);
      fd.append("sort_order", String(form.sort_order || 0));
      fd.append("is_active", form.is_active ? "true" : "false");
      if (modalImageFile) {
        fd.append("image", modalImageFile);
      } else {
        fd.append("image", form.image || "");
      }

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Token ${token}` },
        body: fd,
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
            Customize the 1st Homepage Hero Cover & Promotional Slides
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

      {/* HOMEPAGE 1ST HERO COVER SETTING */}
      <div className="bg-white border border-slate-200 rounded-[2rem] p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-inner">
            <img
              src={previewSrc}
              alt="Homepage 1st Hero Cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-[#FECD08] text-[#212121] text-[0.6rem] font-black uppercase tracking-widest shadow">
              1st Homepage Cover
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
              Homepage Hero Cover Image
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Paste an Image URL or upload a new cover photo to update the 1st hero background on the live storefront.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500">
              Cover Image URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="https://... or /images/hero-banner.webp"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
              <button
                type="button"
                disabled={coverSaving}
                onClick={() => savePrimaryCover({ urlValue: coverUrl })}
                className="px-5 py-3 rounded-xl bg-[#FECD08] text-[#212121] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 hover:shadow-md transition-all cursor-pointer disabled:opacity-50 shrink-0"
              >
                <FaSave size={12} /> {coverSaving ? "Saving..." : "Save URL"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap pt-1">
            <label className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-wider inline-flex items-center gap-2 hover:bg-slate-800 transition-colors cursor-pointer">
              <FaCloudUploadAlt size={14} />
              <span>Change Cover (Upload)</span>
              <input type="file" accept="image/*" onChange={handleCoverFileUpload} hidden />
            </label>

            <button
              type="button"
              onClick={handleResetDefaultCover}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <FaUndo size={11} /> Reset Default
            </button>

            {coverStatus && (
              <span className="text-xs font-bold text-emerald-600">{coverStatus}</span>
            )}
          </div>
        </div>
      </div>

      {/* BANNERS LIST */}
      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Banners...</span>
          </div>
        ) : banners.length === 0 ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400">
            <FaImages size={32} className="mb-3 opacity-40" />
            <p className="text-xs font-black uppercase tracking-widest">No custom banners created yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {banners.map((b) => (
              <div key={b.id} className="p-6 flex items-center justify-between gap-6 flex-wrap hover:bg-slate-50/70">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-24 h-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {b.image ? (
                      <img src={resolveAdminImageUrl(b.image)} alt={b.title} className="w-full h-full object-cover" />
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
                    className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-[#FECD08] hover:text-slate-900 cursor-pointer"
                  >
                    <FaEdit size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b)}
                    className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <FaTrash size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
            onClick={() => setShowModal(false)}
          >
            <div
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
                  {editingId ? "Edit Banner" : "Add Homepage Banner"}
                </h3>
                <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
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
                <div className="space-y-2">
                  <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500">
                    Image URL or Upload Cover
                  </label>
                  <input
                    type="text"
                    placeholder="https://... or /images/hero-banner.webp"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                  />
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer">
                    <FaCloudUploadAlt />
                    <span>{modalImageFile ? modalImageFile.name : "Upload Cover Image File"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setModalImageFile(e.target.files?.[0] || null)}
                      hidden
                    />
                  </label>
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
                    className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-[0.65rem] font-black uppercase tracking-widest cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#FECD08] text-[#212121] text-[0.65rem] font-black uppercase tracking-widest cursor-pointer"
                  >
                    Save Banner
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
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
