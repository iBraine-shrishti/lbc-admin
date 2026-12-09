import React, { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaUserShield, FaTimes } from "react-icons/fa";
import ConfirmModal from "./ConfirmModal";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "manager" });
  const [formError, setFormError] = useState("");
  const [confirmModal, setConfirmModal] = useState({ open: false, title: "", message: "", onConfirm: null });

  const loadUsers = () => {
    setLoading(true);
    const token = localStorage.getItem("orm_admin_token");
    fetch(`${BASE_URL}/api/admin-users`, {
      headers: { Authorization: `Token ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Admin users load error:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    const token = localStorage.getItem("orm_admin_token");
    try {
      const res = await fetch(`${BASE_URL}/api/admin-users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setShowModal(false);
        setForm({ username: "", email: "", password: "", role: "manager" });
        loadUsers();
      } else {
        setFormError(data.error || "Failed to create admin user.");
      }
    } catch {
      setFormError("Network error creating admin user.");
    }
  };

  const handleRoleChange = async (user, role) => {
    const token = localStorage.getItem("orm_admin_token");
    const res = await fetch(`${BASE_URL}/api/admin-users/${user.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role } : u)));
    }
  };

  const handleDelete = (user) => {
    setConfirmModal({
      open: true,
      title: "Remove Admin User",
      message: `Are you sure you want to remove "${user.username || user.email}" from admin access?`,
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        const token = localStorage.getItem("orm_admin_token");
        const res = await fetch(`${BASE_URL}/api/admin-users/${user.id}`, {
          method: "DELETE",
          headers: { Authorization: `Token ${token}` },
        });
        if (res.ok) {
          setUsers((prev) => prev.filter((u) => u.id !== user.id));
        } else {
          const err = await res.json().catch(() => ({}));
          alert(err.error || "Unable to remove admin user.");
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
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">Access Control</span>
          </div>
          <h2 className="text-[2.2rem] font-black text-slate-900 uppercase tracking-tighter leading-none">
            Admin <span className="text-slate-900 font-heading">Users</span>
          </h2>
          <p className="text-[0.7rem] font-bold text-slate-500 uppercase tracking-widest mt-2">
            Staff Accounts & Role Permissions
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setShowModal(true);
          }}
          className="bg-[#FECD08] text-[#212121] px-6 py-3 rounded-xl font-black text-[0.7rem] uppercase tracking-[0.2em] flex items-center gap-2 hover:shadow-md transition-all cursor-pointer"
        >
          <FaPlus size={10} /> Invite Admin
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[0.6rem] font-black uppercase">Super Admin</span>
          <p className="text-xs text-slate-600 mt-2">Full access to all tabs including Admin Users, Settings, Reports, Banners, Products, Orders & Refunds.</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[0.6rem] font-black uppercase">Store Manager</span>
          <p className="text-xs text-slate-600 mt-2">Access to Products, Categories, Inventory, Orders, Customers, Discounts, Blog, Reports & Banners (no Settings or Admin Users).</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[0.6rem] font-black uppercase">Order Support</span>
          <p className="text-xs text-slate-600 mt-2">Access to Dashboard, Orders (Invoices & Refunds), Customers, FAQs & Reviews only.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Staff...</span>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Staff</th>
                <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Email</th>
                <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Role</th>
                <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="p-6 font-bold text-slate-900 text-sm flex items-center gap-3">
                    <FaUserShield className="text-[#b89000]" />
                    <span>{u.username}</span>
                  </td>
                  <td className="p-6 text-xs font-bold text-slate-600">{u.email}</td>
                  <td className="p-6">
                    <select
                      value={u.role || "admin"}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 outline-none"
                    >
                      <option value="admin">Super Admin</option>
                      <option value="manager">Store Manager</option>
                      <option value="support">Order Support</option>
                    </select>
                  </td>
                  <td className="p-6 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(u)}
                      className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 inline-flex items-center justify-center hover:bg-rose-50 hover:text-rose-600"
                    >
                      <FaTrash size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Create Admin User</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700">
                <FaTimes />
              </button>
            </div>
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {formError}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Username *</label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                />
              </div>
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                />
              </div>
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Password *</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                />
              </div>
              <div>
                <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                >
                  <option value="admin">Super Admin</option>
                  <option value="manager">Store Manager</option>
                  <option value="support">Order Support</option>
                </select>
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
                  Create User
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

export default AdminUsers;
