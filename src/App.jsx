import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// --- ADMIN IMPORTS ---
import AdminLayout from "./components/admin/AdminLayout";
import AdminLogin from "./components/admin/AdminLogin";
import Dashboard from "./components/admin/Dashboard";
import AddProduct from "./components/admin/AddProduct";
import AllProducts from "./components/admin/AllProducts";
import Collections from "./components/admin/Collections";
import EditCollection from "./components/admin/EditCollection";
import Inventory from "./components/admin/Inventory";
import TopSellingAdmin from "./components/admin/TopSellingAdmin";
import Orders from "./components/admin/Orders";
import OrderDetails from "./components/admin/OrderDetails";
import CreateOrder from "./components/admin/CreateOrder";
import Customers from "./components/admin/Customers";
import CustomerDetails from "./components/admin/CustomerDetails";
import CustomerSegments from "./components/admin/CustomerSegments";
import Subscribers from "./components/admin/Subscribers";
import ContactInquiries from "./components/admin/ContactInquiries";
import Discounts from "./components/admin/Discounts";
import CreateDiscount from "./components/admin/CreateDiscount";
import BlogList from "./components/admin/BlogList";
import EditBlog from "./components/admin/EditBlog";
import BlogCategories from "./components/admin/BlogCategories";
import FAQs from "./components/admin/FAQs";
import Reviews from "./components/admin/Reviews";
import Reports from "./components/admin/Reports";
import Settings from "./components/admin/Settings";
import Banners from "./components/admin/Banners";
import AdminUsers from "./components/admin/AdminUsers";
import NotFound from "./components/admin/NotFound";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import ToastContainer from "./components/admin/ToastContainer";

function App() {
  return (
    <Router>
      <ToastContainer />
      <Routes>
        {/* --- Root redirect to login portal --- */}
        <Route path="/" element={<Navigate to="/admin" replace />} />

        {/* --- ADMIN LOGIN ROUTE (PUBLIC) --- */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin-login" element={<Navigate to="/admin" replace />} />

        {/* --- PROTECTED ADMIN DASHBOARD ROUTES (PRIVATE) --- */}
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            {/* Functionality Pages */}
            <Route path="add-product" element={<AddProduct />} />
            {/* Edit Product (Reusing same component) */}
            <Route path="edit-product/:slug" element={<AddProduct />} />
            <Route path="products" element={<AllProducts />} />
            <Route path="products/categories" element={<Collections />} />
            <Route path="products/categories/:id" element={<EditCollection />} />
            <Route path="products/collections" element={<Navigate to="/products/categories" replace />} />
            <Route path="products/collections/:id" element={<EditCollection />} />
            <Route path="products/inventory" element={<Inventory />} />
            <Route path="top-selling" element={<TopSellingAdmin />} />
            <Route path="products/top-selling" element={<TopSellingAdmin />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/new" element={<CreateOrder />} />
            <Route path="orders/create" element={<CreateOrder />} />
            <Route path="orders/:id" element={<OrderDetails />} />
            <Route path="customers" element={<Customers />} />
            <Route path="customers/:email" element={<CustomerDetails />} />
            <Route path="customers/segments" element={<CustomerSegments />} />
            <Route path="customers/subscribers" element={<Subscribers />} />
            <Route path="customers/inquiries" element={<ContactInquiries />} />
            <Route path="discount" element={<Discounts />} />
            <Route path="discounts/new" element={<CreateDiscount />} />
            <Route path="discounts/:id" element={<CreateDiscount />} />
            <Route path="faqs" element={<FAQs />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="blog" element={<BlogList />} />
            <Route path="blog/categories" element={<BlogCategories />} />
            <Route path="blog/new" element={<EditBlog />} />
            <Route path="blog/edit/:id" element={<EditBlog />} />
            <Route path="reports" element={<Reports />} />
            <Route path="banners" element={<Banners />} />
            <Route path="admin-users" element={<AdminUsers />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>
        
        {/* --- 404 Not Found --- */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
