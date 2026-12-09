import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useParams } from "react-router-dom";
import { LBC_CATEGORIES } from "../../utils/categories";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  FaCloudUploadAlt,
  FaTimes,
  FaSave,
  FaArrowLeft,
  FaImages,
  FaVideo,
  FaCube,
  FaCogs,
  FaTag,
  FaInfoCircle,
  FaTrash,
  FaPlus,
  FaPalette,
  FaCamera,
} from "react-icons/fa";

import { resolveAdminImageUrl } from "../../utils/media";

const cleanImageUrl = (path) => resolveAdminImageUrl(path, "");

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, false] }],
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    ["link", "image", "clean"],
  ],
};

const quillFormats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "blockquote",
  "list",
  "bullet",
  "color",
  "background",
  "align",
  "link",
  "image",
];

const AddProduct = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const token = localStorage.getItem("orm_admin_token");

  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formBanner, setFormBanner] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    weight: "",
    category: "",
    collections: [],
    description: "",
    long_description: "",
    price: "",
    old_price: "",
    rating: 0.0,
    is_sale: false,
    video_url: "",
    instagram_reel: "",
    color: "",
    material: "",
    size: "",
    vendor: "lbcmoto.com",
    model_number: "",
    feature: "",
    specifications: "",
  });

  // Color Variants state
  const [variants, setVariants] = useState([]);
  const [imagePickerVariantIndex, setImagePickerVariantIndex] = useState(null);

  // 6 Main Features state (matching storefront ProductPage)
  const [features, setFeatures] = useState(() =>
    Array.from({ length: 6 }, () => ({ title: "", desc: "" }))
  );

  // Product Bundles state + filterable product list
  const [bundles, setBundles] = useState([]);
  const [allCatalogProducts, setAllCatalogProducts] = useState([]);
  const [bundleSearch, setBundleSearch] = useState("");
  const [inTheBoxText, setInTheBoxText] = useState("");

  // 4 Quick Highlight Tech Chips (below product image)
  const [techChips, setTechChips] = useState(() =>
    Array.from({ length: 4 }, () => ({ title: "", subtitle: "" }))
  );

  // Warranty Disclaimer Toggle + 4 Tab Visibility Toggles
  const [showWarrantyDisclaimer, setShowWarrantyDisclaimer] = useState(true);
  const [tabVisibility, setTabVisibility] = useState({
    features: true,
    specs: true,
    inTheBox: true,
    reviews: true,
  });

  useEffect(() => {
    if (imagePickerVariantIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [imagePickerVariantIndex]);

  const [collections, setCollections] = useState([]);
  const [mainImage, setMainImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);

  const [mainPreview, setMainPreview] = useState(null);
  const [galleryPreviews, setGalleryPreviews] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/collections/`)
      .then((res) => res.json())
      .then((data) => setCollections(data))
      .catch((err) => console.error("Error loading collections:", err));

    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/`)
      .then((res) => res.json())
      .then((data) => setAllCatalogProducts(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error loading products for bundles:", err));
  }, []);

  const [productId, setProductId] = useState(null);
  const [reviews, setReviews] = useState([]);

  const loadReviews = (prodId) => {
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/reviews/?product=${prodId}&include_all=true`)
      .then((res) => res.json())
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error loading reviews:", err));
  };

  const handleReviewStatus = async (reviewId, status) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/reviews/${reviewId}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) loadReviews(productId);
    } catch (err) {
      console.error("Error updating review status:", err);
    }
  };

  useEffect(() => {
    if (productId) {
      loadReviews(productId);
    }
  }, [productId]);

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review? This action cannot be undone.")) {
      return;
    }
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/reviews/${reviewId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      if (res.ok) {
        alert("Review deleted successfully!");
        loadReviews(productId);
      } else {
        alert("Failed to delete review.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting review.");
    }
  };

  useEffect(() => {
    if (slug) {
      setIsEditMode(true);
      fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/${slug}/`)
        .then((res) => res.json())
        .then((data) => {
          setProductId(data.id);
          setFormData({
            title: data.title,
            slug: data.slug,
            category: data.category,
            collections: data.collections || [],
            description: data.description || "",
            long_description: data.long_description || "",
            price: data.price,
            old_price: data.old_price || "",
            rating: data.rating,
            is_sale: data.is_sale,
            weight: data.weight || "",
            video_url: data.video_url || "",
            instagram_reel: data.instagram_reel || "",
            color: data.color || "",
            material: data.material || "",
            size: data.size || "",
            vendor: data.vendor || "lbcmoto.com",
            model_number: data.model_number || "",
            feature: data.feature || "",
            specifications: data.specifications || "",
          });

          if (Array.isArray(data.features) && data.features.length > 0) {
            const padded = Array.from({ length: 6 }, (_, i) => ({
              title: data.features[i]?.title || "",
              desc: data.features[i]?.desc || "",
            }));
            setFeatures(padded);
          }
          if (Array.isArray(data.bundles)) {
            setBundles(data.bundles);
          }
          if (Array.isArray(data.in_the_box)) {
            setInTheBoxText(data.in_the_box.join("\n"));
          }
          if (Array.isArray(data.tech_chips) && data.tech_chips.length > 0) {
            setTechChips(
              Array.from({ length: 4 }, (_, i) => ({
                title: data.tech_chips[i]?.title || "",
                subtitle: data.tech_chips[i]?.subtitle || "",
              }))
            );
          }
          if (typeof data.show_warranty_disclaimer === "boolean") {
            setShowWarrantyDisclaimer(data.show_warranty_disclaimer);
          }
          if (data.tab_visibility && typeof data.tab_visibility === "object") {
            setTabVisibility({
              features: data.tab_visibility.features !== false,
              specs: data.tab_visibility.specs !== false,
              inTheBox: data.tab_visibility.inTheBox !== false,
              reviews: data.tab_visibility.reviews !== false,
            });
          }

          if (data.image) {
            setMainPreview(cleanImageUrl(data.image));
          }

          if (data.images && data.images.length > 0) {
            const existing = data.images.map((img) => ({
              id: img.id,
              url: cleanImageUrl(img.image),
              isExisting: true,
              color: img.color || "",
            }));
            setGalleryPreviews(existing);
          }

          // Populate variants from backend if available, or parse from color field
          if (data.variants && data.variants.length > 0) {
            setVariants(
              data.variants.map((v) => ({
                id: v.id,
                color: v.color || "",
                color_code: v.color_code || "",
                price: v.price != null ? v.price : "",
                stock_quantity: v.stock_quantity != null ? v.stock_quantity : 0,
                sku: v.sku || "",
                image_url: v.image ? cleanImageUrl(v.image) : "",
                image_file: null,
                selected: false,
              }))
            );
          } else if (data.color) {
            const parsedColors = data.color.split(",").map((c) => c.trim()).filter(Boolean);
            if (parsedColors.length > 0) {
              setVariants(
                parsedColors.map((cName) => {
                  const matchingImg = (data.images || []).find(
                    (img) => (img.color || "").trim().toLowerCase() === cName.toLowerCase()
                  );
                  return {
                    id: null,
                    color: cName,
                    color_code: "",
                    price: data.price || "",
                    stock_quantity: data.stock_quantity || 0,
                    sku: "",
                    image_url: matchingImg ? cleanImageUrl(matchingImg.image) : "",
                    image_file: null,
                    selected: false,
                  };
                })
              );
            }
          }
        })
        .catch((err) => console.error("Error fetching product:", err));
    }
  }, [slug]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImage(file);
      setMainPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    setGalleryImages([...galleryImages, ...files]);

    const newPreviews = files.map((file) => ({
      url: URL.createObjectURL(file),
      isExisting: false,
    }));
    setGalleryPreviews([...galleryPreviews, ...newPreviews]);
  };

  const removeGalleryImage = async (index, imgObj) => {
    if (imgObj.isExisting) {
      const confirmDelete = window.confirm("Permanently delete image from server?");
      if (!confirmDelete) return;

      try {
        await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/product-images/${imgObj.id}/`, {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
      } catch (err) {
        alert("Deletion failed");
      }
    } else {
      setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
    }
  };

  const handleDragStart = (e, index) => {
    e.dataTransfer.setData("text/plain", index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData("text/plain"));
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const updatedPreviews = [...galleryPreviews];
    const [draggedItem] = updatedPreviews.splice(sourceIndex, 1);
    updatedPreviews.splice(targetIndex, 0, draggedItem);
    setGalleryPreviews(updatedPreviews);
  };

  // Color Variant Actions
  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: null,
        color: `Option ${prev.length + 1}`,
        color_code: "",
        price: formData.price || "",
        stock_quantity: 1,
        sku: "",
        image_url: "",
        image_file: null,
        selected: false,
      },
    ]);
  };

  const handleRemoveVariant = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleVariantImageFile = (index, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], image_file: file, image_url: previewUrl };
      return updated;
    });
    setImagePickerVariantIndex(null);
  };

  const handleVariantImageSelect = (index, url, file = null) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], image_url: url, image_file: file };
      return updated;
    });
    setImagePickerVariantIndex(null);
  };

  const handleSelectAllVariants = (checked) => {
    setVariants((prev) => prev.map((v) => ({ ...v, selected: checked })));
  };

  const handleSelectVariant = (index, checked) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], selected: checked };
      return updated;
    });
  };

  const handleDeleteSelectedVariants = () => {
    if (!window.confirm("Remove selected variants?")) return;
    setVariants((prev) => prev.filter((v) => !v.selected));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    const missingList = [];
    const stripHtml = (html) => String(html || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();

    if (!formData.title || !formData.title.trim()) {
      errs.title = "Product Title is required";
      missingList.push("Product Title");
    }
    if (!formData.description || !formData.description.trim()) {
      errs.description = "Short Summary / Tagline is required";
      missingList.push("Short Summary");
    }
    if (!stripHtml(formData.long_description)) {
      errs.long_description = "Big Description is required";
      missingList.push("Big Description");
    }
    if (!mainImage && !mainPreview) {
      errs.image = "Main Product Image is required";
      missingList.push("Main Image");
    }
    if (!formData.model_number || !formData.model_number.trim()) {
      errs.model_number = "SKU / Model Number is required";
      missingList.push("SKU / Model Number");
    }
    if (!formData.category || !formData.category.trim()) {
      errs.category = "Select at least one Category from the list";
      missingList.push("Category");
    }
    const numPrice = Number(formData.price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      errs.price = "Selling Price must be greater than ₹0";
      missingList.push("Selling Price (> ₹0)");
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setFormBanner(`Cannot save product — missing required fields: ${missingList.join(", ")}.`);
      const order = ["title", "description", "long_description", "image", "model_number", "category", "price"];
      const firstKey = order.find((k) => errs[k]);
      const targetEl =
        firstKey === "image"
          ? document.getElementById("field-main-image")
          : firstKey === "long_description"
          ? document.getElementById("field-long-description")
          : document.querySelector(`[name="${firstKey}"]`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        if (firstKey !== "category" && firstKey !== "image" && firstKey !== "long_description") {
          targetEl.focus();
        }
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    setFieldErrors({});
    setFormBanner("");
    setLoading(true);

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key !== "slug" && key !== "collections") {
        data.append(key, formData[key]);
      }
    });

    if (formData.collections && formData.collections.length > 0) {
      formData.collections.forEach((id) => {
        data.append("collections", id);
      });
    }

    if (mainImage) data.append("image", mainImage);

    galleryImages.forEach((file) => {
      data.append("gallery_images", file);
    });

    if (isEditMode) {
      const existingIds = galleryPreviews.filter((p) => p.isExisting).map((p) => p.id);
      data.append("reordered_image_ids", JSON.stringify(existingIds));
    }

    const cleanFeatures = features.filter((f) => f.title.trim() || f.desc.trim());
    data.append("features", JSON.stringify(cleanFeatures));
    const cleanChips = techChips.filter((c) => c.title.trim() || c.subtitle.trim());
    data.append("tech_chips", JSON.stringify(cleanChips));
    data.append("bundles", JSON.stringify(bundles));
    const boxItems = inTheBoxText.split("\n").map((s) => s.trim()).filter(Boolean);
    data.append("in_the_box", JSON.stringify(boxItems));
    data.append("show_warranty_disclaimer", showWarrantyDisclaimer ? "true" : "false");
    data.append("tab_visibility", JSON.stringify(tabVisibility));

    // Attach structured color variants data & individual variant photos
    if (variants.length > 0) {
      const variantsPayload = variants.map((v) => ({
        id: v.id,
        color: v.color.trim(),
        color_code: v.color_code || null,
        price: v.price !== "" ? v.price : null,
        stock_quantity: parseInt(v.stock_quantity) || 0,
        sku: v.sku || null,
        image_url: (v.image_url && !v.image_url.startsWith("blob:")) ? v.image_url : null,
      }));
      data.append("variants_data", JSON.stringify(variantsPayload));

      variants.forEach((v, idx) => {
        if (v.image_file) {
          data.append(`variant_image_${idx}`, v.image_file);
        }
      });

      // Synchronize comma-separated colors and total stock for full backward compatibility
      data.set("color", variants.map((v) => v.color.trim()).filter(Boolean).join(", "));
      const totalStock = variants.reduce((sum, v) => sum + (parseInt(v.stock_quantity) || 0), 0);
      data.set("stock_quantity", totalStock);
    }

    try {
      const url = `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/products/${isEditMode ? slug + "/" : ""}`;
      const method = isEditMode ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Token ${token}`,
        },
        body: data,
      });

      if (response.ok) {
        navigate("/products");
      } else {
        try {
          const errData = await response.json();
          if (errData.errors) setFieldErrors(errData.errors);
          setFormBanner(errData.error || "Please check the highlighted fields and try again.");
        } catch (e) {
          setFormBanner("Error saving product. Please try again.");
        }
      }
    } catch (error) {
      console.error(error);
      alert("Network error saving product.");
    } finally {
      setLoading(false);
    }
  };

  const priceVal = parseFloat(formData.price);
  const oldPriceVal = parseFloat(formData.old_price);
  const discountPercent = (priceVal && oldPriceVal && oldPriceVal > priceVal)
    ? Math.round(((oldPriceVal - priceVal) / oldPriceVal) * 100)
    : 0;

  return (
    <div className="space-y-10 animate-fadeInUp">
      {/* HEADER BAR */}
      <div className="flex justify-between items-center bg-white shadow-sm backdrop-blur-3xl border border-slate-200 p-8 rounded-[2rem] sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <button
            className="w-12 h-12 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center text-slate-700 transition-all hover:text-slate-900 hover:border-slate-200 active:scale-90"
            onClick={() => navigate("/products")}
          >
            <FaArrowLeft />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
               <div className="w-2.5 h-2.5 bg-[#f59e0b] rounded-full animate-pulse ring-2 ring-[#f59e0b]/20 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
               <span className="text-[0.55rem] font-black uppercase tracking-[0.4em] text-[#f59e0b] font-heading">{isEditMode ? "Edit Product" : "New Product"}</span>
            </div>
            <h2 className="text-[1.8rem] font-black text-slate-900 uppercase tracking-tighter leading-none">
              {isEditMode ? "Update" : "Add"} <span className="text-slate-900 font-heading">Product</span>
            </h2>
          </div>
        </div>
        <div className="flex gap-4">
          <button
            className="px-8 py-4 rounded-xl font-black text-[0.65rem] uppercase tracking-[0.2em] border border-slate-200 text-slate-700 transition-all hover:bg-slate-100 hover:text-slate-900"
            onClick={() => navigate("/products")}
          >
            Discard
          </button>
          <button
            className="group relative overflow-hidden bg-[#FECD08] text-[#212121] font-bold px-10 py-4 rounded-xl font-black text-[0.65rem] uppercase tracking-[0.2em] transition-all flex items-center gap-3 hover:shadow-[0_10px_30px_rgba(251,176,59,0.3)] hover:-translate-y-1 active:scale-95 disabled:opacity-50"
            onClick={handleSubmit}
            disabled={loading}
          >
            <span className="relative z-10 flex items-center gap-3">{loading ? "Saving..." : "Save Product"} <FaSave /></span>
            <div className="absolute inset-0 bg-white translate-y-[100%] transition-transform duration-500 group-hover:translate-y-0"></div>
          </button>
        </div>
      </div>

      {formBanner && (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-700 text-xs font-black tracking-wide animate-error-blink">
          {formBanner}
        </div>
      )}

      <form className="grid grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: CORE SPECS */}
        <div className="col-span-8 flex flex-col gap-8 max-lg:col-span-12">
          {/* GENERAL INFO */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-8">
            <div className="flex items-center gap-4 mb-2">
               <FaInfoCircle className="text-[#b89000]" />
               <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">Product Details</h3>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={(e) => {
                      handleChange(e);
                      if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: "" }));
                    }}
                    className={`w-full bg-slate-50 border p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all ${
                      fieldErrors.title ? "border-rose-500 animate-error-blink" : "border-slate-200"
                    }`}
                    placeholder="Enter product title..."
                    required
                  />
                  {fieldErrors.title && (
                    <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.title}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Slug</label>
                  <input
                    type="text"
                    value={isEditMode ? formData.slug : "auto-generated"}
                    disabled
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-500 text-sm font-mono tracking-tight outline-none cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">
                  Short Summary / Tagline (Under Product Title) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description.replace(/<[^>]+>/g, "")}
                  onChange={(e) => {
                    handleChange(e);
                    if (fieldErrors.description) setFieldErrors((p) => ({ ...p, description: "" }));
                  }}
                  placeholder='e.g. Ultrabright 6" Display • Adventurous Routing™ • IPX7 Weatherproof'
                  className={`w-full bg-slate-50 border p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all ${
                    fieldErrors.description ? "border-rose-500 animate-error-blink" : "border-slate-200"
                  }`}
                />
                {fieldErrors.description && (
                  <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.description}</p>
                )}
              </div>

              <div id="field-long-description" className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">
                  Big Description (Supports Rich Text & Images) <span className="text-rose-500">*</span>
                </label>
                <div className={`rounded-xl border transition-all ${fieldErrors.long_description ? "border-rose-500 animate-error-blink p-0.5" : "border-transparent"}`}>
                  <ReactQuill
                    theme="snow"
                    value={formData.long_description}
                    onChange={(content) => {
                      setFormData((prev) => ({ ...prev, long_description: content }));
                      if (fieldErrors.long_description) setFieldErrors((p) => ({ ...p, long_description: "" }));
                    }}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Enter detailed long description, images, formatting, tables..."
                    className="bg-white rounded-xl text-slate-900"
                  />
                </div>
                {fieldErrors.long_description && (
                  <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.long_description}</p>
                )}
              </div>
            </div>
          </div>

          {/* 6 MAIN FEATURES (MATCHING STOREFRONT PRODUCT PAGE) */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-4">
                <FaInfoCircle className="text-[#b89000]" />
                <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">Features (6 Main Feature Cards)</h3>
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <span className="text-[0.6rem] font-black text-slate-500 uppercase tracking-wider">
                  {tabVisibility.features ? "Tab Shown" : "Tab Hidden"}
                </span>
                <div className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={tabVisibility.features}
                    onChange={(e) => setTabVisibility((p) => ({ ...p, features: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#FECD08]"></div>
                </div>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feat, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                  <div className="text-[0.6rem] font-black text-slate-500 uppercase tracking-widest">
                    Feature 0{idx + 1}
                  </div>
                  <input
                    type="text"
                    value={feat.title}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setFeatures(next);
                    }}
                    placeholder={`Feature ${idx + 1} Title (e.g. 6" Ultrabright Display)`}
                    className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-slate-900 text-xs font-bold outline-none focus:border-[#FECD08]"
                  />
                  <textarea
                    rows="2"
                    value={feat.desc}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      setFeatures(next);
                    }}
                    placeholder="Feature description..."
                    className="w-full bg-white border border-slate-200 px-3.5 py-2 rounded-xl text-slate-800 text-xs outline-none focus:border-[#FECD08]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4 QUICK HIGHLIGHT CHIPS (BELOW PRODUCT IMAGE) */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-4">
                <FaTag className="text-[#b89000]" />
                <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">4 Quick Highlight Badges (Below Image)</h3>
              </div>
              <span className="text-[0.6rem] font-bold text-slate-500 uppercase tracking-wider">e.g. 6.0" HD / Sunlight Screen</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {techChips.map((chip, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="text-[0.55rem] font-black text-slate-500 uppercase tracking-widest">Badge 0{idx + 1}</div>
                  <input
                    type="text"
                    value={chip.title}
                    onChange={(e) => {
                      const next = [...techChips];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setTechChips(next);
                    }}
                    placeholder={['6.0" HD', 'IPX7', 'ROUTING™', 'MIL-STD'][idx]}
                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-900 text-xs font-black outline-none focus:border-[#FECD08]"
                  />
                  <input
                    type="text"
                    value={chip.subtitle}
                    onChange={(e) => {
                      const next = [...techChips];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setTechChips(next);
                    }}
                    placeholder={['Sunlight Screen', '100% Waterproof', 'Curvy Roads', 'Vibration Proof'][idx]}
                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-700 text-[0.7rem] font-semibold outline-none focus:border-[#FECD08]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* PRODUCT BUNDLES (ADD BUNDLE + FILTERABLE PRODUCT DROPDOWN) */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 flex-wrap gap-3">
              <div className="flex items-center gap-4">
                <FaCube className="text-[#b89000]" />
                <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">Product Bundles</h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setBundles((prev) => [
                    ...prev,
                    { id: `bundle-${Date.now()}`, product_id: "", name: "", priceOffset: 0, desc: "" },
                  ])
                }
                className="px-4 py-2 rounded-xl bg-[#FECD08] hover:bg-[#e6b800] text-[#212121] text-[0.65rem] font-black uppercase tracking-wider cursor-pointer transition-all"
              >
                + Add Bundle
              </button>
            </div>

            {bundles.length > 0 && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={bundleSearch}
                  onChange={(e) => setBundleSearch(e.target.value)}
                  placeholder="Filter products in bundle dropdown by name or SKU..."
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:border-[#FECD08]"
                />
                {bundles.map((b, idx) => {
                  const filteredCatalog = allCatalogProducts.filter((p) => {
                    if (productId && p.id === productId) return false;
                    const q = bundleSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      (p.title || "").toLowerCase().includes(q) ||
                      (p.sku || "").toLowerCase().includes(q) ||
                      (p.category || "").toLowerCase().includes(q)
                    );
                  });
                  return (
                    <div key={b.id || idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[0.6rem] font-black text-slate-500 uppercase tracking-widest">
                          Bundle #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBundles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-500 hover:text-red-700 text-[0.65rem] font-bold uppercase cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <select
                          value={b.product_id || ""}
                          onChange={(e) => {
                            const selected = allCatalogProducts.find((p) => String(p.id) === e.target.value);
                            setBundles((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      product_id: selected ? selected.id : "",
                                      slug: selected ? selected.slug : "",
                                      image: selected ? selected.image : "",
                                      name: item.name || (selected ? `+ ${selected.title}` : ""),
                                      priceOffset: item.priceOffset || (selected ? Number(selected.price || 0) : 0),
                                    }
                                  : item
                              )
                            );
                          }}
                          className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-[#FECD08]"
                        >
                          <option value="">Select Product to Bundle...</option>
                          {filteredCatalog.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} (₹{Number(p.price || 0).toLocaleString()})
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={b.name || ""}
                          onChange={(e) =>
                            setBundles((prev) => prev.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)))
                          }
                          placeholder="Bundle Option Label (e.g. Touring Pro Bundle)"
                          className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-[#FECD08]"
                        />
                        <input
                          type="number"
                          value={b.priceOffset ?? 0}
                          onChange={(e) =>
                            setBundles((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, priceOffset: Number(e.target.value) || 0 } : it))
                            )
                          }
                          placeholder="Extra Bundle Price (₹)"
                          className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-[#FECD08]"
                        />
                        <input
                          type="text"
                          value={b.desc || ""}
                          onChange={(e) =>
                            setBundles((prev) => prev.map((it, i) => (i === idx ? { ...it, desc: e.target.value } : it)))
                          }
                          placeholder="Bundle description (e.g. Includes mount + guard)"
                          className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs text-slate-800 outline-none focus:border-[#FECD08]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* MEDIA UPLOADS */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-8">
            <div className="flex items-center gap-4 mb-2">
               <FaImages className="text-[#b89000]" />
               <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">Media</h3>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {/* MAIN VISUAL */}
              <div id="field-main-image" className="space-y-4">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">
                  Main Image <span className="text-rose-500">*</span>
                </label>
                <div
                  className={`relative aspect-video rounded-2xl overflow-hidden bg-white border group ${
                    fieldErrors.image ? "border-rose-500 animate-error-blink" : "border-slate-200"
                  }`}
                >
                  {mainPreview ? (
                    <>
                      <img src={mainPreview} alt="Preview" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                      <button
                        type="button"
                        className="absolute top-4 right-4 w-8 h-8 bg-slate-900/80 backdrop-blur-xl text-white rounded-lg flex items-center justify-center transition-all hover:bg-red-600 cursor-pointer"
                        onClick={() => { setMainImage(null); setMainPreview(null); }}
                      >
                        <FaTimes size={10} />
                      </button>
                    </>
                  ) : (
                    <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-slate-100/50">
                      <FaCloudUploadAlt className="text-3xl text-slate-600 mb-3" />
                      <span className="text-[0.55rem] font-black uppercase tracking-[0.2em] text-slate-500">Upload Image</span>
                      <input
                        type="file"
                        onChange={(e) => {
                          handleMainImageChange(e);
                          if (fieldErrors.image) setFieldErrors((p) => ({ ...p, image: "" }));
                        }}
                        accept="image/*"
                        hidden
                      />
                    </label>
                  )}
                </div>
                {fieldErrors.image && (
                  <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.image}</p>
                )}
              </div>


            </div>

            {/* SECONDARY GALLERY */}
            <div className="space-y-4">
              <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Product Gallery (Drag to rearrange)</label>
              <div className="grid grid-cols-6 gap-4">
                {galleryPreviews.map((img, index) => {
                  const availableColors = formData.color ? formData.color.split(',').map(s => s.trim()).filter(Boolean) : [];
                  return (
                    <div
                      key={index}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      className="relative flex flex-col items-center border border-slate-200 bg-white rounded-xl p-2 group cursor-grab active:cursor-grabbing hover:border-[#FECD08]/40 transition-all shadow-sm"
                    >
                      <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-slate-50">
                        <img src={img.url} alt="Gallery" className="w-full h-full object-cover pointer-events-none transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute top-1 left-1 bg-slate-900/60 backdrop-blur-md px-1.5 py-0.5 rounded text-[0.5rem] font-bold text-white pointer-events-none uppercase tracking-widest opacity-80">
                          {index + 1}
                        </div>
                        <button
                          type="button"
                          className="absolute inset-0 bg-red-500/80 flex items-center justify-center text-slate-900 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          onClick={(e) => { e.stopPropagation(); removeGalleryImage(index, img); }}
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                      
                      {/* Color Tag Selection */}
                      {availableColors.length > 0 && img.isExisting && (
                        <select
                          value={img.color || ""}
                          onChange={async (e) => {
                            const newColor = e.target.value;
                            const updated = galleryPreviews.map((p, idx) => idx === index ? { ...p, color: newColor } : p);
                            setGalleryPreviews(updated);
                            try {
                              await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/product-images/${img.id}/`, {
                                    method: "PATCH",
                                    headers: {
                                      "Content-Type": "application/json",
                                      Authorization: `Token ${token}`,
                                    },
                                    body: JSON.stringify({ color: newColor || null }),
                                  });
                            } catch (err) {
                              console.error("Failed to update image color", err);
                            }
                          }}
                          className="w-full mt-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2 py-1 text-[0.6rem] font-bold outline-none cursor-pointer focus:border-[#FECD08]/50"
                        >
                          <option value="">Tag Color</option>
                          {availableColors.map((c, i) => (
                            <option key={i} value={c}>{c}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  );
                })}
                <label className="aspect-square flex flex-col items-center justify-center bg-slate-100/50 border border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-orm-gold/40 hover:bg-slate-100 transition-all text-slate-500 hover:text-[#b89000] mt-2">
                  <FaPlus size={16} />
                  <span className="text-[0.5rem] font-black uppercase mt-2">ADD</span>
                  <input type="file" multiple onChange={handleGalleryChange} accept="image/*" hidden />
                </label>
              </div>
            </div>

            {/* INSTAGRAM REEL LINK */}
            <div className="space-y-2 pt-6 border-t border-slate-100">
              <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Instagram Reel Link</label>
              <input
                type="url"
                name="instagram_reel"
                value={formData.instagram_reel}
                onChange={handleChange}
                placeholder="e.g. https://www.instagram.com/reel/C3_abc123/"
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
              />
            </div>
          </div>

          {/* COLOR VARIANTS CARD */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FECD08]/10 text-[#b89000] flex items-center justify-center font-bold">
                  <FaPalette size={16} />
                </div>
                <div>
                  <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">
                    Variants ({variants.length})
                  </h3>
                  <p className="text-[0.55rem] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Manage colors, dedicated images, stock and variant pricing
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {variants.some((v) => v.selected) && (
                  <button
                    type="button"
                    onClick={handleDeleteSelectedVariants}
                    className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <FaTrash size={10} />
                    <span>Delete ({variants.filter((v) => v.selected).length})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="px-4 py-2 bg-[#FECD08] hover:bg-amber-400 text-[#212121] font-bold rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <FaPlus size={10} />
                  <span>Add variant</span>
                </button>
              </div>
            </div>

            {variants.length === 0 ? (
              <div className="p-8 border border-dashed border-slate-200 rounded-2xl text-center space-y-3 bg-slate-50/50">
                <FaPalette className="mx-auto text-slate-300 text-2xl" />
                <div>
                  <p className="text-xs font-bold text-slate-700">No color variants created yet</p>
                  <p className="text-[0.6rem] text-slate-400 mt-1">
                    Click "Add variant" to set up individual colors with custom photos and separate inventory.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="px-3 py-1.5 bg-[#FECD08] text-[#212121] font-bold rounded-lg text-xs font-bold uppercase tracking-wider hover:opacity-90"
                >
                  + Add First Variant
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[0.6rem] font-black uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={variants.length > 0 && variants.every((v) => v.selected)}
                          onChange={(e) => handleSelectAllVariants(e.target.checked)}
                          className="accent-[#FECD08] rounded"
                        />
                      </th>
                      <th className="py-3 px-4">Variant</th>
                      <th className="py-3 px-4 w-40">Price (₹)</th>
                      <th className="py-3 px-4 w-36">Available</th>
                      <th className="py-3 px-4 w-12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {variants.map((v, idx) => (
                      <tr key={idx} className={`hover:bg-slate-50/50 transition-colors ${v.selected ? "bg-red-50/20" : ""}`}>
                        {/* Checkbox */}
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={v.selected || false}
                            onChange={(e) => handleSelectVariant(idx, e.target.checked)}
                            className="accent-[#FECD08] rounded"
                          />
                        </td>

                        {/* Thumbnail + Variant Name */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setImagePickerVariantIndex(idx)}
                              title="Click to choose or upload variant image"
                              className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center group shrink-0 hover:border-[#FECD08] transition-all cursor-pointer"
                            >
                              {v.image_url ? (
                                <>
                                  <img
                                    src={cleanImageUrl(v.image_url)}
                                    alt={v.color}
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                    <FaCamera size={12} />
                                  </div>
                                </>
                              ) : (
                                <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-[#b89000] transition-colors">
                                  <FaCamera size={14} />
                                  <span className="text-[0.45rem] font-bold mt-0.5 uppercase">Image</span>
                                </div>
                              )}
                            </button>

                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <input
                                type="text"
                                value={v.color}
                                onChange={(e) => handleVariantChange(idx, "color", e.target.value)}
                                placeholder="e.g. Matte Black"
                                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-900 text-xs font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                                required
                              />
                              <input
                                type="color"
                                value={v.color_code || "#000000"}
                                onChange={(e) => handleVariantChange(idx, "color_code", e.target.value)}
                                title="Pick swatch color"
                                className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 bg-transparent p-0.5 shrink-0"
                              />
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="py-3 px-4">
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                            <input
                              type="number"
                              value={v.price !== null && v.price !== undefined ? v.price : ""}
                              onChange={(e) => handleVariantChange(idx, "price", e.target.value)}
                              placeholder={formData.price ? `${formData.price}` : "0"}
                              className="w-full bg-slate-50 border border-slate-200 pl-7 pr-3 py-2 rounded-xl text-slate-900 text-xs font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                            />
                          </div>
                        </td>

                        {/* Available Stock */}
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min="0"
                            value={v.stock_quantity !== undefined ? v.stock_quantity : 0}
                            onChange={(e) => handleVariantChange(idx, "stock_quantity", e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-900 text-xs font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all text-center"
                          />
                        </td>

                        {/* Delete Action */}
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                            title="Delete variant"
                          >
                            <FaTrash size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50/50 border-t border-slate-200 text-xs text-slate-500">
                      <td colSpan={5} className="py-3 px-4 text-right">
                        <span className="font-medium">Total inventory at Shop location: </span>
                        <strong className="font-bold text-slate-900">
                          {variants.reduce((sum, v) => sum + (parseInt(v.stock_quantity) || 0), 0)} available
                        </strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          {/* TECHNICAL SPECS */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-8">
            <div className="flex items-center gap-4 mb-2">
               <FaCogs className="text-[#b89000]" />
               <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">Specifications</h3>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Material Options (comma-separated)</label>
                  <input
                    type="text"
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                    placeholder="e.g. silk + PU cushion, Leather"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Size Options (comma-separated)</label>
                  <input
                    type="text"
                    name="size"
                    value={formData.size}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                    placeholder="e.g. S, M, L, XL"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Vendor</label>
                  <input
                    type="text"
                    name="vendor"
                    value={formData.vendor}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                    placeholder="e.g. lbcmoto.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">
                    SKU / Model Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="model_number"
                    value={formData.model_number}
                    onChange={(e) => {
                      handleChange(e);
                      if (fieldErrors.model_number) setFieldErrors((p) => ({ ...p, model_number: "" }));
                    }}
                    className={`w-full bg-slate-50 border p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all ${
                      fieldErrors.model_number ? "border-rose-500 animate-error-blink" : "border-slate-200"
                    }`}
                    placeholder="e.g. CL3 or 31004"
                  />
                  {fieldErrors.model_number && (
                    <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.model_number}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Feature</label>
                  <input
                    type="text"
                    name="feature"
                    value={formData.feature}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                    placeholder="e.g. Sports Equipment"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Product Specs (Line Delimited)</label>
                <textarea
                  name="specifications"
                  value={formData.specifications}
                  rows="5"
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-mono outline-none focus:border-[#FECD08] transition-all no-scrollbar"
                  placeholder="Display Size: 6.0 inch HD&#10;Water Rating: IPX7 Waterproof"
                ></textarea>
              </div>
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">What's In The Box (One Item Per Line)</label>
                <textarea
                  value={inTheBoxText}
                  rows="4"
                  onChange={(e) => setInTheBoxText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-mono outline-none focus:border-[#FECD08] transition-all no-scrollbar"
                  placeholder="Main Unit&#10;Handlebar Mount Kit&#10;Power Cable&#10;1-Year Warranty Card"
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LOGISTICS */}
        <div className="col-span-4 flex flex-col gap-8 max-lg:col-span-12">
          {/* CLASSIFICATION */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-6">
            <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em] mb-4 pb-4 border-b border-slate-200">Organization</h3>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">
                  Auto-Assigned Category <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  readOnly
                  placeholder="Select a category below..."
                  className={`w-full bg-slate-100 border p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none cursor-not-allowed ${
                    fieldErrors.category ? "border-rose-500 animate-error-blink" : "border-slate-200"
                  }`}
                />
                {fieldErrors.category && (
                  <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.category}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Categories</label>
                <div className="max-h-[200px] overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 scrollbar-thin">
                  {collections.map((coll) => {
                    const isChecked = formData.collections?.includes(coll.id);
                    return (
                      <label key={coll.id} className="flex items-center gap-3 text-xs font-bold text-slate-700 hover:text-slate-900 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked || false}
                          onChange={(e) => {
                            const newCols = e.target.checked
                              ? [...(formData.collections || []), coll.id]
                              : (formData.collections || []).filter(id => id !== coll.id);
                            const nonTopSelected = collections.filter(
                              (c) => newCols.includes(c.id) && c.title.toLowerCase() !== "top selling items"
                            );
                            const autoCategory =
                              nonTopSelected.length > 0
                                ? nonTopSelected[nonTopSelected.length - 1].title
                                : "";
                            setFormData({ ...formData, collections: newCols, category: autoCategory });
                            if (autoCategory && fieldErrors.category) {
                              setFieldErrors((p) => ({ ...p, category: "" }));
                            }
                          }}
                          className="accent-[#FECD08] rounded"
                        />
                        <span>{coll.title}</span>
                      </label>
                    );
                  })}
                  {collections.length === 0 && (
                    <span className="text-[0.6rem] font-black text-slate-400 uppercase tracking-wider block py-2 text-center">No Collections Available</span>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Weight</label>
                <input
                  type="text"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="e.g. 10kg"
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-900 text-sm font-bold tracking-tight outline-none focus:border-[#FECD08] transition-all"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 group">
                <div className="flex flex-col">
                   <span className="text-[0.65rem] font-black text-slate-900 uppercase tracking-widest">Sale Status</span>
                   <span className="text-[0.5rem] font-bold text-slate-500 uppercase tracking-[0.2em]">Show on Sale</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="is_sale" checked={formData.is_sale} onChange={handleChange} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/20 after:border-slate-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FECD08] peer-checked:after:bg-black"></div>
                </label>
              </div>

              {/* WARRANTY DISCLAIMER TOGGLE */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex flex-col">
                   <span className="text-[0.65rem] font-black text-slate-900 uppercase tracking-widest">Warranty Disclaimer</span>
                   <span className="text-[0.5rem] font-bold text-slate-500 uppercase tracking-[0.2em]">Show / Hide on Product Page</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showWarrantyDisclaimer}
                    onChange={(e) => setShowWarrantyDisclaimer(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FECD08]"></div>
                </label>
              </div>

              {/* 4 TAB VISIBILITY SWITCH TOGGLES */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="text-[0.6rem] font-black text-slate-900 uppercase tracking-widest">
                  Product Page Tabs (Show / Hide)
                </div>
                {[
                  { key: "features", label: "Key Features" },
                  { key: "specs", label: "Tech Specifications" },
                  { key: "inTheBox", label: "What's In The Box" },
                  { key: "reviews", label: "Rider Reviews" },
                ].map((t) => (
                  <div key={t.key} className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">{t.label}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tabVisibility[t.key]}
                        onChange={(e) => setTabVisibility((p) => ({ ...p, [t.key]: e.target.checked }))}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#FECD08]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* VALUATION */}
          <div className="bg-white shadow-sm backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] space-y-6 shadow-2xl shadow-[#FECD08]/5">
            <div className="flex items-center gap-4 mb-2">
               <FaTag className="text-[#b89000]" />
               <h3 className="text-[0.8rem] font-black text-slate-900 uppercase tracking-[0.2em]">Pricing</h3>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">
                  Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={(e) => {
                    handleChange(e);
                    if (fieldErrors.price) setFieldErrors((p) => ({ ...p, price: "" }));
                  }}
                  className={`w-full bg-[#FECD08]/5 border p-4 rounded-xl text-[#b89000] text-lg font-black tracking-tighter outline-none focus:bg-[#FECD08]/10 transition-all ${
                    fieldErrors.price ? "border-rose-500 animate-error-blink" : "border-[#FECD08]/20"
                  }`}
                  required
                />
                {fieldErrors.price && (
                  <p className="text-xs font-bold text-rose-600 ml-1">{fieldErrors.price}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-[0.55rem] font-black text-slate-700 uppercase tracking-[0.3em] ml-1">Old Price (₹)</label>
                <input
                  type="number"
                  name="old_price"
                  value={formData.old_price}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-700 text-sm font-bold tracking-tight outline-none focus:border-slate-200 transition-all"
                />
              </div>
              {discountPercent > 0 && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center justify-between animate-fadeIn">
                  <span className="text-[0.55rem] font-black text-green-700 uppercase tracking-[0.2em] ml-1">Calculated Discount</span>
                  <span className="text-[0.8rem] font-black text-green-700">{discountPercent}% OFF</span>
                </div>
              )}
            </div>
          </div>

          {/* REVIEWS MANAGEMENT SECTION */}
          {isEditMode && (
            <div className="bg-white shadow-sm border border-slate-200 p-6 rounded-[2.5rem] mt-8 shadow-2xl shadow-[#FECD08]/5 animate-fadeIn space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="text-[0.75rem] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#FECD08] shadow-[0_0_8px_#FECD08]" /> Product Reviews ({reviews.length})
                </h3>
                <p className="text-[0.55rem] font-bold text-slate-400 uppercase tracking-widest mt-1">Manage customer comments</p>
              </div>

              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
                {reviews.map((review) => (
                  <div key={review.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-200/60 flex justify-between items-start gap-3 hover:border-slate-300 transition-all">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[0.65rem] font-black text-slate-800 uppercase tracking-wider truncate max-w-[120px]">{review.author || review.name}</span>
                        <span className="text-[0.5rem] font-bold text-slate-400">({new Date(review.created_at).toLocaleDateString()})</span>
                        <div className="flex text-amber-500 text-[10px]">
                          {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[0.55rem] font-black uppercase ${
                          review.status === "approved"
                            ? "bg-emerald-100 text-emerald-700"
                            : review.status === "rejected"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-700"
                        }`}>
                          {review.status || "pending"}
                        </span>
                      </div>
                      <p className="text-[0.7rem] text-slate-600 font-medium tracking-wide break-words leading-relaxed">{review.comment}</p>
                      
                      {/* Review Images */}
                      {review.images && review.images.length > 0 && (
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {review.images.map((img) => (
                            <div key={img.id} className="w-10 h-10 rounded-lg border border-slate-200 overflow-hidden bg-slate-100">
                              <img 
                                src={cleanImageUrl(img.image)} 
                                alt="review" 
                                className="w-full h-full object-cover" 
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {review.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(review.id, "approved")}
                          className="bg-emerald-500/15 hover:bg-emerald-500 text-emerald-700 hover:text-white px-2.5 py-1.5 rounded-xl text-[0.55rem] font-black uppercase transition-all cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {review.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(review.id, "rejected")}
                          className="bg-amber-500/15 hover:bg-amber-500 text-amber-700 hover:text-white px-2.5 py-1.5 rounded-xl text-[0.55rem] font-black uppercase transition-all cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(review.id)}
                        className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 border border-red-500/20 active:scale-95"
                      >
                        <FaTrash size={10} />
                      </button>
                    </div>
                  </div>
                ))}

                {reviews.length === 0 && (
                  <div className="py-12 text-center text-[0.6rem] font-black text-slate-400 uppercase tracking-widest border border-dashed border-slate-200 rounded-2xl opacity-40">
                    No reviews yet.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </form>

      {/* VARIANT IMAGE PICKER MODAL */}
      {imagePickerVariantIndex !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setImagePickerVariantIndex(null)}
          >
            <div
              className="bg-white rounded-[2rem] p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl border border-slate-200 animate-fadeIn my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                    Choose Variant Image ({variants[imagePickerVariantIndex]?.color || "Option"})
                  </h4>
                  <p className="text-[0.6rem] text-slate-400 mt-0.5">
                    Upload a new photo or select from existing product gallery
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setImagePickerVariantIndex(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
                >
                  <FaTimes size={12} />
                </button>
              </div>

              {/* Option 1: Upload from device */}
              <div className="space-y-2">
                <label className="text-[0.6rem] font-black text-slate-700 uppercase tracking-wider">
                  Upload New Image
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-6 cursor-pointer hover:border-[#FECD08] hover:bg-red-50/20 transition-all text-slate-500 hover:text-[#b89000]">
                  <FaCloudUploadAlt size={28} className="mb-2" />
                  <span className="text-xs font-bold">Browse device / Drop image</span>
                  <span className="text-[0.55rem] text-slate-400 mt-1">PNG, JPG, WEBP up to 10MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleVariantImageFile(imagePickerVariantIndex, e.target.files[0]);
                      }
                    }}
                    hidden
                  />
                </label>
              </div>

              {/* Option 2: Select from existing gallery */}
              {(mainPreview || galleryPreviews.length > 0) && (
                <div className="space-y-3">
                  <label className="text-[0.6rem] font-black text-slate-700 uppercase tracking-wider">
                    Or select from Product Gallery
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 max-h-56 overflow-y-auto p-1 scrollbar-thin">
                    {mainPreview && (
                      <button
                        type="button"
                        onClick={() => handleVariantImageSelect(imagePickerVariantIndex, mainPreview, mainImage || null)}
                        className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200 hover:border-[#FECD08] focus:border-[#FECD08] transition-all group cursor-pointer"
                      >
                        <img src={cleanImageUrl(mainPreview)} alt="Main" className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-slate-900/70 text-white text-[0.45rem] font-bold py-0.5 uppercase tracking-wider text-center">
                          Main
                        </span>
                      </button>
                    )}
                    {galleryPreviews.map((p, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => handleVariantImageSelect(imagePickerVariantIndex, p.url, p.file || null)}
                        className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200 hover:border-[#FECD08] focus:border-[#FECD08] transition-all group cursor-pointer"
                      >
                        <img src={cleanImageUrl(p.url)} alt={`Gallery ${pIdx}`} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-slate-900/70 text-white text-[0.45rem] font-bold py-0.5 uppercase tracking-wider text-center">
                          Gallery #{pIdx + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Remove current image option */}
              {variants[imagePickerVariantIndex]?.image_url && (
                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      handleVariantChange(imagePickerVariantIndex, "image_url", "");
                      handleVariantChange(imagePickerVariantIndex, "image_file", null);
                      setImagePickerVariantIndex(null);
                    }}
                    className="text-xs text-red-500 hover:underline font-bold cursor-pointer"
                  >
                    Remove variant image
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default AddProduct;
