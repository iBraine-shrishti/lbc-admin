import React from "react";
import { Navigate, Outlet, useLocation, Link } from "react-router-dom";
import { hasRoutePermission, getCurrentAdminUser, ROLE_LABELS, normalizeRole } from "../../utils/permissions";

const AdminProtectedRoute = () => {
  const location = useLocation();
  const adminToken =
    localStorage.getItem("lbc_admin_token") ||
    localStorage.getItem("orm_admin_token");

  // If no token, redirect to Admin Login
  if (!adminToken) {
    return <Navigate to="/admin" replace />;
  }

  // Enforce role-based access to route
  if (!hasRoutePermission(location.pathname)) {
    const user = getCurrentAdminUser();
    const roleLabel = ROLE_LABELS[normalizeRole(user?.role)] || "Staff";
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-lg space-y-4">
          <div className="inline-flex px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-[0.65rem] font-black uppercase tracking-widest">
            Access Restricted ({roleLabel})
          </div>
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
            Permission Required
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your account role ({roleLabel}) does not have permission to open this section. Contact a Super Admin if you need access.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#FECD08] text-[#212121] text-xs font-black uppercase tracking-widest hover:shadow-md"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // If token exists & authorized, show the Admin Layout
  return <Outlet />;
};

export default AdminProtectedRoute;
