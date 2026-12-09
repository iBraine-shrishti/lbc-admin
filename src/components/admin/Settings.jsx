import React, { useEffect, useState } from "react";
import { FaSave, FaCog, FaCheckCircle } from "react-icons/fa";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Settings = () => {
  const [form, setForm] = useState({
    store_name: "LBC MOTO",
    support_email: "",
    support_phone: "",
    gstin: "",
    tax_rate: 18,
    shipping_flat_fee: 0,
    free_shipping_threshold: 0,
    razorpay_enabled: true,
    cod_enabled: true,
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("orm_admin_token");
    fetch(`${BASE_URL}/api/settings`, {
      headers: { Authorization: `Token ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setForm((prev) => ({ ...prev, ...data }));
      })
      .catch((err) => console.error("Settings load error:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSavedBanner(false);
    const token = localStorage.getItem("orm_admin_token");
    try {
      const res = await fetch(`${BASE_URL}/api/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated = await res.json();
        setForm((prev) => ({ ...prev, ...updated }));
        setSavedBanner(true);
      } else {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err.error || "Failed to save settings.");
      }
    } catch {
      setErrorMsg("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeInUp pb-20">
      <div className="flex justify-between items-end gap-6 flex-wrap">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Store Configuration</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">
            Store <span className="text-slate-900 font-heading">Settings</span>
          </h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">
            Shipping, Tax, Payment Gateways & Business Info
          </p>
        </div>
      </div>

      {savedBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
          <FaCheckCircle /> Store settings saved successfully.
        </div>
      )}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-5 py-3.5 rounded-2xl text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center bg-white rounded-[2rem] border border-slate-200">
          <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
          <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Settings...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">Store Name</label>
              <input
                type="text"
                required
                value={form.store_name}
                onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">Support Email</label>
              <input
                type="email"
                value={form.support_email || ""}
                onChange={(e) => setForm({ ...form, support_email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">Support Phone</label>
              <input
                type="text"
                value={form.support_phone || ""}
                onChange={(e) => setForm({ ...form, support_phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">GSTIN</label>
              <input
                type="text"
                value={form.gstin || ""}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">GST / Tax Rate (%)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.tax_rate}
                onChange={(e) => setForm({ ...form, tax_rate: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">Flat Shipping Fee (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.shipping_flat_fee}
                onChange={(e) => setForm({ ...form, shipping_flat_fee: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div>
              <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">Free Shipping Threshold (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.free_shipping_threshold}
                onChange={(e) => setForm({ ...form, free_shipping_threshold: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
              />
            </div>
            <div className="flex items-center gap-6 pt-6">
              <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.razorpay_enabled}
                  onChange={(e) => setForm({ ...form, razorpay_enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#FECD08]"
                />
                <span>Razorpay Online Payments</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.cod_enabled}
                  onChange={(e) => setForm({ ...form, cod_enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#FECD08]"
                />
                <span>Cash on Delivery (COD)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-2">Store Address</label>
            <textarea
              rows={3}
              value={form.address || ""}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:border-[#FECD08]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#FECD08] text-[#212121] px-8 py-3.5 rounded-xl font-black text-[0.7rem] uppercase tracking-[0.2em] flex items-center gap-2 hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              <FaSave /> {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Settings;
