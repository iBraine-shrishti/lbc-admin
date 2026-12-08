export function resolveAdminImageUrl(imagePath, fallback = "/image/placeholder.png") {
  if (!imagePath) return fallback;
  const pathStr = imagePath.toString().trim();
  if (!pathStr) return fallback;
  if (pathStr.startsWith("data:") || pathStr.startsWith("blob:")) return pathStr;
  if (
    pathStr.includes("http://") ||
    pathStr.includes("https://") ||
    pathStr.includes("http//") ||
    pathStr.includes("https//")
  ) {
    const clean = pathStr.startsWith("/") ? pathStr.slice(1) : pathStr;
    return clean.replace("https//", "https://").replace("http//", "http://");
  }
  const cleanPath = pathStr.startsWith("/") ? pathStr : `/${pathStr}`;
  if (cleanPath.startsWith("/images/")) {
    const storefrontBase =
      import.meta.env.VITE_STOREFRONT_URL || "https://lbcmoto.vercel.app";
    return `${storefrontBase}${cleanPath}`;
  }
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8000";
  return `${apiBase}${cleanPath}`;
}
