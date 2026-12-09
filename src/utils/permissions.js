export const ALL_PERMISSION_TABS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "top-selling", label: "Top Selling Items" },
  { key: "products", label: "Products & Categories" },
  { key: "orders", label: "Orders & Refunds" },
  { key: "customers", label: "Customers & Segments" },
  { key: "discount", label: "Discounts" },
  { key: "faqs", label: "FAQs" },
  { key: "reviews", label: "Reviews" },
  { key: "blog", label: "Blog" },
  { key: "reports", label: "Reports & Exports" },
  { key: "banners", label: "Banners" },
  { key: "admin-users", label: "Admin Users" },
  { key: "settings", label: "Settings" },
];

export const ROLE_PERMISSIONS = {
  admin: ALL_PERMISSION_TABS.map((t) => t.key),
  manager: [
    "dashboard",
    "top-selling",
    "products",
    "orders",
    "customers",
    "discount",
    "faqs",
    "reviews",
    "blog",
    "reports",
    "banners",
  ],
  support: ["dashboard", "orders", "customers", "faqs", "reviews"],
};

export const ROLE_LABELS = {
  admin: "Super Admin",
  manager: "Store Manager",
  support: "Order Support",
};

export function getCurrentAdminUser() {
  try {
    const raw =
      localStorage.getItem("lbc_admin_user") ||
      localStorage.getItem("orm_admin_user");
    if (raw) return JSON.parse(raw);
  } catch {}
  return { username: "LBC Admin", email: "support@lbcmoto.com", role: "admin", permissions: null };
}

export function normalizeRole(rawRole) {
  const r = String(rawRole || "admin").trim().toLowerCase();
  if (r === "super admin" || r === "admin") return "admin";
  if (r === "store manager" || r === "manager") return "manager";
  if (r === "order support" || r === "support") return "support";
  return "admin";
}

export function hasPermission(sectionKey) {
  const user = getCurrentAdminUser();
  if (Array.isArray(user?.permissions)) {
    return user.permissions.includes(sectionKey);
  }
  const roleKey = normalizeRole(user?.role);
  const allowed = ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.admin;
  return allowed.includes(sectionKey);
}

export function getRoutePermissionKey(pathname) {
  const p = String(pathname || "").toLowerCase();
  if (p.startsWith("/dashboard")) return "dashboard";
  if (p.startsWith("/top-selling") || p.startsWith("/products/top-selling")) return "top-selling";
  if (
    p.startsWith("/products") ||
    p.startsWith("/add-product") ||
    p.startsWith("/edit-product")
  ) {
    return "products";
  }
  if (p.startsWith("/orders")) return "orders";
  if (p.startsWith("/customers")) return "customers";
  if (p.startsWith("/discount")) return "discount";
  if (p.startsWith("/faqs")) return "faqs";
  if (p.startsWith("/reviews")) return "reviews";
  if (p.startsWith("/blog")) return "blog";
  if (p.startsWith("/reports")) return "reports";
  if (p.startsWith("/banners")) return "banners";
  if (p.startsWith("/admin-users")) return "admin-users";
  if (p.startsWith("/settings")) return "settings";
  return "dashboard";
}

export function hasRoutePermission(pathname) {
  return hasPermission(getRoutePermissionKey(pathname));
}
