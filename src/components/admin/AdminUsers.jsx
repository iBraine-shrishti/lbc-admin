import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { FaPlus, FaTrash, FaUserShield, FaTimes, FaLock, FaUnlock, FaSlidersH, FaChevronDown, FaCheck } from "react-icons/fa";
import ConfirmModal from "./ConfirmModal";
import { ALL_PERMISSION_TABS, ROLE_PERMISSIONS, ROLE_LABELS, normalizeRole } from "../../utils/permissions";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const ROLE_OPTIONS = [
  { value: "admin", label: "Super Admin", hint: "Full Access" },
  { value: "manager", label: "Store Manager", hint: "Store & Reports" },
  { value: "support", label: "Order Support", hint: "Orders & Reviews" },
];

const RoleDropdown = ({ value, onChange, fullWidth = false, showHint = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const current = ROLE_OPTIONS.find((o) => o.value === value) || ROLE_OPTIONS[0];

  return (
    <div ref={ref} className={`relative ${fullWidth ? "w-full" : "inline-block min-w-[170px]"}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
          open
            ? "bg-white border-[#FECD08] ring-2 ring-[#FECD08]/25 shadow-xs"
            : "bg-slate-50 border-slate-200 hover:border-slate-300"
        }`}
      >
        <span className="text-xs font-bold text-slate-900 truncate">
          {current.label}
          {showHint && current.value === "admin" ? " (All Tabs)" : ""}
        </span>
        <FaChevronDown
          size={10}
          className={`text-slate-500 transition-transform duration-200 shrink-0 ${open ? "rotate-180 text-[#b89000]" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 w-full min-w-[200px] rounded-xl bg-white border border-slate-200 shadow-xl z-[10000] p-1.5 space-y-0.5 animate-fadeInUp">
          {ROLE_OPTIONS.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#FECD08] text-[#212121] font-black"
                    : "text-slate-700 hover:bg-slate-100 font-bold"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs truncate">{opt.label}</div>
                  {showHint && (
                    <div className={`text-[0.6rem] ${active ? "text-[#212121]/75" : "text-slate-400"}`}>
                      {opt.hint}
                    </div>
                  )}
                </div>
                {active && <FaCheck size={10} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "manager",
    permissions: [...ROLE_PERMISSIONS.manager],
  });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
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

  const openCreateModal = () => {
    setEditingUser(null);
    setFormError("");
    setForm({
      username: "",
      email: "",
      password: "",
      role: "manager",
      permissions: [...ROLE_PERMISSIONS.manager],
    });
    setShowModal(true);
  };

  const openEditPermissionsModal = (user) => {
    const roleKey = normalizeRole(user.role);
    const currentPerms = Array.isArray(user.permissions)
      ? user.permissions
      : [...(ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.admin)];
    setEditingUser(user);
    setFormError("");
    setForm({
      username: user.username || "",
      email: user.email || "",
      password: "",
      role: roleKey,
      permissions: currentPerms,
    });
    setShowModal(true);
  };

  const toggleTab = (key) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(key);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((k) => k !== key)
          : [...prev.permissions, key],
      };
    });
  };

  const handleRoleSelectInModal = (newRole) => {
    setForm((prev) => ({
      ...prev,
      role: newRole,
      permissions: [...(ROLE_PERMISSIONS[newRole] || ROLE_PERMISSIONS.manager)],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    const token = localStorage.getItem("orm_admin_token");
    try {
      const url = editingUser
        ? `${BASE_URL}/api/admin-users/${editingUser.id}`
        : `${BASE_URL}/api/admin-users`;
      const method = editingUser ? "PATCH" : "POST";
      const payload = editingUser
        ? {
            role: form.role,
            permissions: form.permissions,
            ...(form.password ? { password: form.password } : {}),
          }
        : form;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setShowModal(false);
        loadUsers();
      } else {
        setFormError(data.error || "Failed to save admin user.");
      }
    } catch {
      setFormError("Network error saving admin user.");
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (user, role) => {
    const token = localStorage.getItem("orm_admin_token");
    const defaultPerms = [...(ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.manager)];
    const res = await fetch(`${BASE_URL}/api/admin-users/${user.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({ role, permissions: defaultPerms }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role, permissions: defaultPerms } : u))
      );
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
            Staff Accounts & Per-User Navbar Tab Permissions
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="bg-[#FECD08] text-[#212121] px-6 py-3.5 rounded-xl font-black text-[0.7rem] uppercase tracking-[0.2em] flex items-center gap-2 hover:shadow-md transition-all cursor-pointer"
        >
          <FaPlus size={10} /> Create Admin User
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-visible">
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-t-2 border-orm-gold rounded-full animate-spin mb-4"></div>
            <span className="text-[0.6rem] font-black uppercase tracking-[0.4em] text-slate-500">Loading Staff...</span>
          </div>
        ) : (
          <div className="overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Staff Member</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Role</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500">Unlocked Navbar Tabs</th>
                  <th className="p-6 text-[0.55rem] font-black uppercase tracking-[0.4em] text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const roleKey = normalizeRole(u.role);
                  const activePerms = Array.isArray(u.permissions)
                    ? u.permissions
                    : ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.admin;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-6">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-slate-900 text-[#FECD08] flex items-center justify-center font-black text-sm shrink-0">
                            {(u.username || u.email || "A")[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-black text-slate-900 text-sm flex items-center gap-2">
                              <span>{u.username}</span>
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[0.6rem] font-bold">
                                {ROLE_LABELS[roleKey] || "Admin"}
                              </span>
                            </div>
                            <div className="text-xs font-medium text-slate-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <RoleDropdown
                          value={roleKey}
                          onChange={(val) => handleRoleChange(u, val)}
                        />
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-1.5 flex-wrap max-w-md">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[0.65rem] font-black">
                            <FaUnlock size={9} /> {activePerms.length} / {ALL_PERMISSION_TABS.length} Tabs
                          </span>
                          {activePerms.slice(0, 3).map((k) => {
                            const tabObj = ALL_PERMISSION_TABS.find((t) => t.key === k);
                            return (
                              <span
                                key={k}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[0.65rem] font-bold"
                              >
                                {tabObj?.label || k}
                              </span>
                            );
                          })}
                          {activePerms.length > 3 && (
                            <span className="text-[0.65rem] font-bold text-slate-400">
                              +{activePerms.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditPermissionsModal(u)}
                            className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[0.65rem] font-black uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-[#FECD08] hover:text-slate-900 transition-colors cursor-pointer"
                            title="Select which navbar tabs this user can view or lock"
                          >
                            <FaSlidersH size={11} /> Edit Tabs
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(u)}
                            className="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 inline-flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Remove User"
                          >
                            <FaTrash size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={() => setShowModal(false)}
          >
            <div
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-7 space-y-6 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FECD08]/20 text-[#b89000] flex items-center justify-center">
                    <FaUserShield size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-black uppercase tracking-tight text-slate-900">
                      {editingUser ? `Tab Permissions — ${editingUser.username}` : "Create Admin User"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Choose which navbar tabs are unlocked or locked for this admin account
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
                >
                  <FaTimes size={13} />
                </button>
              </div>

              {formError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-5">
                {!editingUser && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                        Username *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rituja"
                        value={form.username}
                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                      />
                    </div>
                    <div>
                      <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="staff@lbcmoto.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                      Role Preset
                    </label>
                    <RoleDropdown
                      value={form.role}
                      onChange={handleRoleSelectInModal}
                      fullWidth
                      showHint
                    />
                  </div>
                  <div>
                    <label className="block text-[0.65rem] font-black uppercase tracking-widest text-slate-500 mb-1.5">
                      {editingUser ? "New Password (Optional)" : "Password *"}
                    </label>
                    <input
                      type="password"
                      required={!editingUser}
                      placeholder={editingUser ? "Leave blank to keep current" : "Enter password"}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold outline-none focus:border-[#FECD08]"
                    />
                  </div>
                </div>

                {/* PER-USER NAVBAR TAB ACCESS */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-[0.65rem] font-black uppercase tracking-widest text-slate-700">
                      Navbar Tabs Access ({form.permissions.length}/{ALL_PERMISSION_TABS.length} Unlocked)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, permissions: ALL_PERMISSION_TABS.map((t) => t.key) }))}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[0.65rem] font-bold text-slate-700 cursor-pointer"
                      >
                        Unlock All
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, permissions: ["dashboard"] }))}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[0.65rem] font-bold text-slate-700 cursor-pointer"
                      >
                        Lock All (Dashboard Only)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto p-1">
                    {ALL_PERMISSION_TABS.map((tab) => {
                      const unlocked = form.permissions.includes(tab.key);
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => toggleTab(tab.key)}
                          className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            unlocked
                              ? "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs"
                              : "bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300"
                          }`}
                        >
                          <span className="text-xs font-bold truncate">{tab.label}</span>
                          {unlocked ? (
                            <FaUnlock size={11} className="text-emerald-600 shrink-0" />
                          ) : (
                            <FaLock size={11} className="text-slate-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-black uppercase tracking-widest hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-[#FECD08] text-[#212121] text-xs font-black uppercase tracking-widest hover:shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? "Saving..." : editingUser ? "Save Permissions" : "Create User"}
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

export default AdminUsers;
