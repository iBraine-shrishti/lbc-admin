import React from "react";
import { Link } from "react-router-dom";
import { FaCompass, FaArrowLeft } from "react-icons/fa";

const NotFound = () => {
  const token = localStorage.getItem("orm_admin_token");
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-6 py-16">
      <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-5">
        <FaCompass size={28} />
      </div>
      <div className="text-xs font-black uppercase tracking-[0.35em] text-amber-600 mb-2">
        404 • Page Not Found
      </div>
      <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-3">
        This admin route doesn&apos;t exist
      </h1>
      <p className="text-sm text-slate-500 max-w-md mb-6">
        The page you tried to open may have moved or the URL was mistyped.
      </p>
      <Link
        to={token ? "/dashboard" : "/admin"}
        className="px-6 py-3 rounded-xl bg-[#FECD08] hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 shadow-md transition-all"
      >
        <FaArrowLeft size={11} />
        <span>{token ? "Back to Dashboard" : "Go to Login"}</span>
      </Link>
    </div>
  );
};

export default NotFound;
