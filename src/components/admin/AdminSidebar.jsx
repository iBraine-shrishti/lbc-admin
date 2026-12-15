import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaBox,
  FaShoppingBag,
  FaPenNib,
  FaTags,
  FaUsers,
  FaChevronDown,
  FaChevronUp,
  FaSignOutAlt,
  FaChartLine,
  FaUserShield,
  FaQuestionCircle,
  FaStar,
  FaFire,
  FaBars,
  FaChevronLeft,
  FaTimes,
  FaChartBar,
  FaImages,
  FaCog,
} from "react-icons/fa";
import { hasPermission, ROLE_LABELS, normalizeRole } from "../../utils/permissions";

const AdminSidebar = ({
  isCollapsed = false,
  toggleSidebar = () => {},
  isMobileOpen = false,
  setIsMobileOpen = () => {},
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState({
    username: "LBC Admin",
    email: "support@lbcmoto.com",
  });

  // SINGLE ACTIVE MENU ACCORDION (When one opens, all others close)
  const [openMenu, setOpenMenu] = useState(() => {
    if (
      location.pathname.includes("/products") ||
      location.pathname.includes("/add-product") ||
      location.pathname.includes("/inventory") ||
      location.pathname.includes("/categories") ||
      location.pathname.includes("/collections")
    ) {
      return "products";
    }
    if (location.pathname.includes("/orders")) return "orders";
    if (location.pathname.includes("/customers")) return "customers";
    if (location.pathname.includes("/blog")) return "blog";
    return null;
  });

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const storedUser =
      localStorage.getItem("lbc_admin_user") ||
      localStorage.getItem("orm_admin_user");
    if (storedUser) {
      try {
        setAdminUser(JSON.parse(storedUser));
      } catch (e) {
        // fallback
      }
    }
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("lbc_admin_token");
      localStorage.removeItem("lbc_admin_user");
      localStorage.removeItem("orm_admin_token");
      localStorage.removeItem("orm_admin_user");
      navigate("/admin");
    }
  };

  // Accordion toggle: opening any menu automatically closes all other menus
  const toggleMenu = (menuName) => {
    if (isCollapsed) {
      toggleSidebar();
      setOpenMenu(menuName);
    } else {
      setOpenMenu((prev) => (prev === menuName ? null : menuName));
    }
  };

  const isProductsOpen = openMenu === "products";
  const isOrdersOpen = openMenu === "orders";
  const isCustomersOpen = openMenu === "customers";
  const isBlogOpen = openMenu === "blog";

  return (
    <aside
      className={`bg-[#181818] border-r border-white/10 flex flex-col fixed h-screen left-0 top-0 z-[100] transition-all duration-300 ease-in-out text-slate-300 ${
        isCollapsed ? "w-[80px] p-4" : "w-[280px] p-6"
      } ${
        isMobileOpen
          ? "translate-x-0 !w-[280px] !p-6 shadow-2xl"
          : "max-md:-translate-x-full"
      }`}
    >
      {/* SIDEBAR HEADER / TOGGLE */}
      <div className="mb-6 flex items-center justify-between pb-4 border-b border-white/10">
        {!isCollapsed || isMobileOpen ? (
          <>
            <Link to="/dashboard" className="block group min-w-0">
              <img
                src="/images/lbcmoto-logo.png"
                alt="LBC Moto Admin"
                className="w-[130px] h-auto block transition-transform duration-500 group-hover:scale-105 object-contain"
              />
              <div className="mt-1.5 text-[0.62rem] font-black text-[#FECD08] uppercase tracking-[0.3em] font-heading">
                Admin Console
              </div>
            </Link>

            {/* Desktop Collapse Button */}
            <button
              onClick={toggleSidebar}
              className="hidden md:flex w-8 h-8 rounded-xl bg-[#242424] hover:bg-[#FECD08] hover:text-[#212121] text-slate-300 items-center justify-center transition-all cursor-pointer shadow-sm border border-white/10"
              title="Click to Close Sidebar"
            >
              <FaChevronLeft size={11} />
            </button>

            {/* Mobile Close Button */}
            <button
              onClick={() => setIsMobileOpen(false)}
              className="flex md:hidden w-8 h-8 rounded-xl bg-[#242424] text-slate-300 items-center justify-center transition-all cursor-pointer shadow-sm border border-white/10"
              title="Close Menu"
            >
              <FaTimes size={13} />
            </button>
          </>
        ) : (
          /* Collapsed Header Mode */
          <div className="w-full flex flex-col items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="w-10 h-10 rounded-xl bg-[#242424] hover:bg-[#FECD08] hover:text-[#212121] text-slate-300 flex items-center justify-center transition-all cursor-pointer shadow-sm border border-white/10 active:scale-95"
              title="Click to Open Sidebar"
            >
              <FaBars size={14} />
            </button>
            <Link to="/dashboard" title="Dashboard">
              <img
                src="/fav-icon.png"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/images/lbcmoto-logo.png";
                }}
                alt="LBC Moto"
                className="w-8 h-8 object-contain rounded-md"
              />
            </Link>
          </div>
        )}
      </div>

      {/* NAVIGATION ITEMS */}
      <nav className="flex flex-col gap-1.5 flex-1 overflow-y-auto no-scrollbar">
        {(!isCollapsed || isMobileOpen) && (
          <div className="text-[0.65rem] font-black uppercase tracking-[0.25em] text-slate-500 mb-1 px-3">
            Main Menu
          </div>
        )}

        {/* DASHBOARD */}
        <Link
          to="/dashboard"
          title="Dashboard"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/dashboard")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaChartLine
            className={`text-base shrink-0 ${
              isActive("/dashboard")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Dashboard</span>}
        </Link>

        {/* TOP SELLING ITEMS */}
        {hasPermission("top-selling") && (
          <Link
            to="/top-selling"
            title="Top Selling Items"
            className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
              isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
            } ${
              isActive("/top-selling")
                ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <FaFire
              className={`text-base shrink-0 ${
                isActive("/top-selling")
                  ? "text-[#212121]"
                  : "text-amber-400 group-hover:text-amber-300"
              }`}
            />
            {(!isCollapsed || isMobileOpen) && <span>Top Selling Items</span>}
          </Link>
        )}

        {/* PRODUCTS GROUP */}
        {hasPermission("products") && (
        <div className="flex flex-col">
          <div
            title="Products"
            className={`flex items-center justify-between gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 cursor-pointer group ${
              isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
            } ${
              location.pathname.includes("/products") ||
              location.pathname.includes("/add-product")
                ? "text-white bg-white/10 font-black"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
            onClick={() => toggleMenu("products")}
          >
            <div className="flex items-center gap-3.5">
              <FaBox
                className={`text-base shrink-0 ${
                  location.pathname.includes("/products") ||
                  location.pathname.includes("/add-product")
                    ? "text-[#FECD08]"
                    : "text-slate-400 group-hover:text-[#FECD08]"
                }`}
              />
              {(!isCollapsed || isMobileOpen) && <span>Products</span>}
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div>
                {isProductsOpen ? <FaChevronUp size={8} /> : <FaChevronDown size={8} />}
              </div>
            )}
          </div>
          {isProductsOpen && (!isCollapsed || isMobileOpen) && (
            <div className="flex flex-col pl-10 mt-1 gap-1 animate-fadeInUp border-l border-white/10 ml-4">
              {[
                { name: "All Products", path: "/products" },
                { name: "Add Product", path: "/add-product" },
                { name: "Categories", path: "/products/categories" },
                { name: "Inventory", path: "/products/inventory" },
              ].map((sub) => (
                <Link
                  key={sub.path}
                  to={sub.path}
                  className={`text-[0.68rem] font-bold py-2 px-3 rounded-xl transition-all ${
                    location.pathname === sub.path
                      ? "text-[#FECD08] bg-[#FECD08]/15 font-black border-l-2 border-[#FECD08]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        )}

        {/* ORDERS GROUP */}
        {hasPermission("orders") && (
        <div className="flex flex-col">
          <div
            title="Orders"
            className={`flex items-center justify-between gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 cursor-pointer group ${
              isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
            } ${
              location.pathname.includes("/orders")
                ? "text-white bg-white/10 font-black"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
            onClick={() => toggleMenu("orders")}
          >
            <div className="flex items-center gap-3.5">
              <FaShoppingBag
                className={`text-base shrink-0 ${
                  location.pathname.includes("/orders")
                    ? "text-[#FECD08]"
                    : "text-slate-400 group-hover:text-[#FECD08]"
                }`}
              />
              {(!isCollapsed || isMobileOpen) && <span>Orders</span>}
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div>
                {isOrdersOpen ? <FaChevronUp size={8} /> : <FaChevronDown size={8} />}
              </div>
            )}
          </div>
          {isOrdersOpen && (!isCollapsed || isMobileOpen) && (
            <div className="flex flex-col pl-10 mt-1 gap-1 animate-fadeInUp border-l border-white/10 ml-4">
              {[
                { name: "All Orders", path: "/orders" },
                { name: "Create Order", path: "/orders/new" },
              ].map((sub) => (
                <Link
                  key={sub.path}
                  to={sub.path}
                  className={`text-[0.68rem] font-bold py-2 px-3 rounded-xl transition-all ${
                    location.pathname === sub.path
                      ? "text-[#FECD08] bg-[#FECD08]/15 font-black border-l-2 border-[#FECD08]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        )}

        {/* CUSTOMERS GROUP */}
        {hasPermission("customers") && (
        <div className="flex flex-col">
          <div
            title="Customers"
            className={`flex items-center justify-between gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 cursor-pointer group ${
              isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
            } ${
              location.pathname.includes("/customers")
                ? "text-white bg-white/10 font-black"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
            onClick={() => toggleMenu("customers")}
          >
            <div className="flex items-center gap-3.5">
              <FaUsers
                className={`text-base shrink-0 ${
                  location.pathname.includes("/customers")
                    ? "text-[#FECD08]"
                    : "text-slate-400 group-hover:text-[#FECD08]"
                }`}
              />
              {(!isCollapsed || isMobileOpen) && <span>Customers</span>}
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div>
                {isCustomersOpen ? <FaChevronUp size={8} /> : <FaChevronDown size={8} />}
              </div>
            )}
          </div>
          {isCustomersOpen && (!isCollapsed || isMobileOpen) && (
            <div className="flex flex-col pl-10 mt-1 gap-1 animate-fadeInUp border-l border-white/10 ml-4">
              {[
                { name: "All Customers", path: "/customers" },
                { name: "Segments", path: "/customers/segments" },
                { name: "Subscribers", path: "/customers/subscribers" },
                { name: "Inquiries", path: "/customers/inquiries" },
              ].map((sub) => (
                <Link
                  key={sub.path}
                  to={sub.path}
                  className={`text-[0.68rem] font-bold py-2 px-3 rounded-xl transition-all ${
                    location.pathname === sub.path
                      ? "text-[#FECD08] bg-[#FECD08]/15 font-black border-l-2 border-[#FECD08]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        )}

        {/* DISCOUNTS */}
        {hasPermission("discount") && (
        <Link
          to="/discount"
          title="Discounts"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/discount")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaTags
            className={`text-base shrink-0 ${
              isActive("/discount")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Discounts</span>}
        </Link>
        )}

        {/* FAQS */}
        {hasPermission("faqs") && (
        <Link
          to="/faqs"
          title="FAQs"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/faqs")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaQuestionCircle
            className={`text-base shrink-0 ${
              isActive("/faqs")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>FAQs</span>}
        </Link>
        )}

        {/* REVIEWS */}
        {hasPermission("reviews") && (
        <Link
          to="/reviews"
          title="Reviews"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/reviews")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaStar
            className={`text-base shrink-0 ${
              isActive("/reviews")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Reviews</span>}
        </Link>
        )}

        {/* BLOG GROUP */}
        {hasPermission("blog") && (
        <div className="flex flex-col">
          <div
            title="Blog"
            className={`flex items-center justify-between gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 cursor-pointer group ${
              isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
            } ${
              location.pathname.includes("/blog")
                ? "text-white bg-white/10 font-black"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
            onClick={() => toggleMenu("blog")}
          >
            <div className="flex items-center gap-3.5">
              <FaPenNib
                className={`text-base shrink-0 ${
                  location.pathname.includes("/blog")
                    ? "text-[#FECD08]"
                    : "text-slate-400 group-hover:text-[#FECD08]"
                }`}
              />
              {(!isCollapsed || isMobileOpen) && <span>Blog</span>}
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div>
                {isBlogOpen ? <FaChevronUp size={8} /> : <FaChevronDown size={8} />}
              </div>
            )}
          </div>
          {isBlogOpen && (!isCollapsed || isMobileOpen) && (
            <div className="flex flex-col pl-10 mt-1 gap-1 animate-fadeInUp border-l border-white/10 ml-4">
              {[
                { name: "All Posts", path: "/blog" },
                { name: "Categories", path: "/blog/categories" },
              ].map((sub) => (
                <Link
                  key={sub.path}
                  to={sub.path}
                  className={`text-[0.68rem] font-bold py-2 px-3 rounded-xl transition-all ${
                    location.pathname === sub.path
                      ? "text-[#FECD08] bg-[#FECD08]/15 font-black border-l-2 border-[#FECD08]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        )}

        {/* REPORTS */}
        {hasPermission("reports") && (
        <Link
          to="/reports"
          title="Reports"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/reports")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaChartBar
            className={`text-base shrink-0 ${
              isActive("/reports")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Reports</span>}
        </Link>
        )}

        {/* BANNERS */}
        {hasPermission("banners") && (
        <Link
          to="/banners"
          title="Banners"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/banners")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaImages
            className={`text-base shrink-0 ${
              isActive("/banners")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Banners</span>}
        </Link>
        )}

        {/* ADMIN USERS */}
        {hasPermission("admin-users") && (
        <Link
          to="/admin-users"
          title="Admin Users"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/admin-users")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaUserShield
            className={`text-base shrink-0 ${
              isActive("/admin-users")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Admin Users</span>}
        </Link>
        )}

        {/* SETTINGS */}
        {hasPermission("settings") && (
        <Link
          to="/settings"
          title="Settings"
          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[0.75rem] font-bold tracking-tight transition-all duration-300 group ${
            isCollapsed && !isMobileOpen ? "justify-center px-0" : ""
          } ${
            isActive("/settings")
              ? "bg-[#FECD08] text-[#212121] shadow-lg shadow-[#FECD08]/20 font-black"
              : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <FaCog
            className={`text-base shrink-0 ${
              isActive("/settings")
                ? "text-[#212121]"
                : "text-slate-400 group-hover:text-[#FECD08]"
            }`}
          />
          {(!isCollapsed || isMobileOpen) && <span>Settings</span>}
        </Link>
        )}
      </nav>

      {/* FOOTER USER / LOGOUT */}
      <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
        {!isCollapsed || isMobileOpen ? (
          <>
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-[#FECD08]/15 border border-[#FECD08]/30 flex items-center justify-center text-[#FECD08] shrink-0 shadow-sm">
                <FaUserShield size={16} />
              </div>
              <div className="overflow-hidden">
                <h4 className="text-[0.7rem] font-black text-white uppercase tracking-wider truncate font-heading">
                  {adminUser.username || "LBC Admin"}
                </h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-[0.55rem] font-bold text-[#FECD08] uppercase tracking-widest truncate max-w-[130px] block">
                    {ROLE_LABELS[normalizeRole(adminUser.role)] || "Super Admin"}
                  </span>
                </div>
              </div>
            </div>
            <button
              className="w-9 h-9 rounded-xl bg-[#242424] text-slate-400 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 flex items-center justify-center transition-all cursor-pointer border border-white/10 shadow-xs"
              onClick={handleLogout}
              title="Logout"
            >
              <FaSignOutAlt size={13} />
            </button>
          </>
        ) : (
          <div className="w-full flex justify-center">
            <button
              className="w-10 h-10 rounded-xl bg-[#242424] text-slate-400 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 flex items-center justify-center transition-all cursor-pointer border border-white/10 shadow-xs"
              onClick={handleLogout}
              title="Logout"
            >
              <FaSignOutAlt size={14} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default AdminSidebar;
