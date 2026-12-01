"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  LogOut,
  CheckCircle2,
  XCircle,
  Upload,
  Trash2,
  ExternalLink,
  Plus,
  Loader2,
  Clock,
} from "lucide-react";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

const CATEGORIES = ["Tees", "Hoodies", "Cargos", "Caps"];
const ALL_SIZES = ["S", "M", "L", "XL", "ONE SIZE"];

export default function AdminDashboardPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState("orders");
  const [orderFilter, setOrderFilter] = useState("all");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [dataError, setDataError] = useState("");
  const [loadingData, setLoadingData] = useState(false);

  // New Product Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Tees");
  const [sizes, setSizes] = useState(["S", "M", "L", "XL"]);
  const [description, setDescription] = useState("");
  const [productImage, setProductImage] = useState(null);
  const [productPreview, setProductPreview] = useState("");
  const [uploadingProduct, setUploadingProduct] = useState(false);
  const [productMessage, setProductMessage] = useState("");

  // Check if admin cookie is already valid
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/login");
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
      } finally {
        setCheckingAuth(false);
      }
    }
    checkSession();
  }, []);

  // Load orders & products once authenticated
  useEffect(() => {
    if (authenticated) {
      loadAdminData();
    }
  }, [authenticated]);

  async function loadAdminData() {
    setLoadingData(true);
    setDataError("");
    try {
      const [ordersRes, productsRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/products"),
      ]);

      const ordersData = await ordersRes.json();
      const productsData = await productsRes.json();

      if (!ordersRes.ok) {
        throw new Error(ordersData.error || "Could not load orders.");
      }

      setOrders(ordersData.orders || []);
      setProducts(productsData.isDemo ? [] : productsData.products || []);
    } catch (err) {
      setDataError(err.message);
    } finally {
      setLoadingData(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const data = await res.json();

    if (!res.ok) {
      setAuthError(data.error || "Login failed.");
      return;
    }

    setPin("");
    setAuthenticated(true);
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setOrders([]);
  }

  async function updateOrderStatus(orderId, paymentStatus) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_status: paymentStatus }),
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Failed to update order status.");
      return;
    }

    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? data.order : order))
    );
  }

  function toggleSize(size) {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    setProductMessage("");
    setDataError("");

    if (!productImage) {
      setDataError("Please choose a product image.");
      return;
    }

    setUploadingProduct(true);
    try {
      const imageUrl = await uploadImageToCloudinary(
        productImage,
        "malabar-dock/products"
      );

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: parseInt(price, 10),
          category,
          sizes,
          description,
          image_url: imageUrl,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create product.");
      }

      setProducts((prev) => [data.product, ...prev]);
      setName("");
      setPrice("");
      setDescription("");
      setProductImage(null);
      setProductPreview("");
      setProductMessage("Product uploaded and live in the store!");
    } catch (err) {
      setDataError(err.message);
    } finally {
      setUploadingProduct(false);
    }
  }

  async function toggleStock(product) {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ in_stock: !product.in_stock }),
    });
    const data = await res.json();
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
    }
  }

  async function deleteProduct(productId) {
    if (!confirm("Delete this product from the store?")) return;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    }
  }

  if (checkingAuth) {
    return (
      <div className="dock-container py-20 text-center font-mono-code text-sm text-muted">
        Checking admin session...
      </div>
    );
  }

  // Admin Login Gate
  if (!authenticated) {
    return (
      <div className="dock-container py-20 max-w-md">
        <form onSubmit={handleLogin} className="dock-card p-8 space-y-5">
          <div className="flex items-center gap-2 text-accent font-mono-code text-xs uppercase">
            <ShieldCheck className="w-4 h-4" />
            <span>Malabar Dock Admin</span>
          </div>

          <h1 className="font-display text-2xl font-extrabold uppercase">
            Enter Admin PIN
          </h1>
          <p className="text-xs text-muted">
            Sign in with your <code className="font-mono-code">ADMIN_SECRET_PIN</code>{" "}
            from <code className="font-mono-code">.env.local</code> to verify UPI
            payments and upload products.
          </p>

          <input
            type="password"
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN"
            className="w-full px-4 py-3 bg-elevated border border-border font-mono-code text-sm focus:outline-none focus:border-accent"
          />

          {authError && (
            <p className="text-xs text-red-400 font-mono-code">{authError}</p>
          )}

          <button type="submit" className="btn-primary w-full text-xs">
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orders.filter((o) => o.payment_status === orderFilter);

  const pendingCount = orders.filter((o) => o.payment_status === "pending").length;

  return (
    <div className="dock-container py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
            // Malabar Dock Control Center
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadAdminData}
            className="btn-outline text-xs py-2 px-3.5"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-outline text-xs py-2 px-3.5 text-red-400 border-red-500/40 hover:border-red-400"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2.5 text-xs font-mono-code uppercase border cursor-pointer ${
            activeTab === "orders"
              ? "bg-accent text-black border-accent font-bold"
              : "bg-surface text-muted border-border hover:text-foreground"
          }`}
        >
          Verify Payments ({pendingCount} Pending)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`px-5 py-2.5 text-xs font-mono-code uppercase border cursor-pointer ${
            activeTab === "products"
              ? "bg-accent text-black border-accent font-bold"
              : "bg-surface text-muted border-border hover:text-foreground"
          }`}
        >
          Upload &amp; Manage Products ({products.length})
        </button>
      </div>

      {dataError && (
        <div className="p-4 border border-red-500/40 bg-red-500/10 text-red-300 text-xs sm:text-sm">
          {dataError}
        </div>
      )}

      {/* TAB 1: ORDERS VERIFICATION */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {["all", "pending", "verified", "rejected"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setOrderFilter(status)}
                className={`px-3 py-1.5 text-[11px] font-mono-code uppercase border cursor-pointer ${
                  orderFilter === status
                    ? "bg-foreground text-background border-foreground font-bold"
                    : "bg-surface text-muted border-border"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {loadingData ? (
            <p className="font-mono-code text-xs text-muted">Loading orders...</p>
          ) : filteredOrders.length === 0 ? (
            <div className="dock-card p-10 text-center text-sm text-muted">
              No {orderFilter === "all" ? "" : orderFilter} orders found yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="dock-card p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  {/* Customer & Items Info */}
                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display text-lg font-extrabold uppercase">
                        {order.order_code}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-mono-code uppercase border ${
                          order.payment_status === "verified"
                            ? "bg-green-500/15 text-green-300 border-green-500/40"
                            : order.payment_status === "rejected"
                            ? "bg-red-500/15 text-red-300 border-red-500/40"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/40"
                        }`}
                      >
                        {order.payment_status}
                      </span>
                      <span className="font-mono-code text-xs text-muted">
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </div>

                    <div className="text-sm space-y-1">
                      <p>
                        <strong>{order.customer_name}</strong> ·{" "}
                        <span className="font-mono-code text-muted">
                          {order.customer_phone}
                        </span>
                      </p>
                      <p className="text-xs text-muted">{order.shipping_address}</p>
                    </div>

                    <div className="p-3 bg-elevated border border-border text-xs space-y-1">
                      {(order.items || []).map((item, i) => (
                        <div key={i} className="flex justify-between">
                          <span>
                            {item.name} ({item.size}) × {item.quantity}
                          </span>
                          <span className="font-mono-code">
                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-border flex justify-between font-mono-code font-bold text-accent">
                        <span>Total Paid</span>
                        <span>
                          ₹{Number(order.total_amount).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* UTR + Screenshot */}
                  <div className="lg:col-span-3 space-y-2">
                    <p className="font-mono-code text-[11px] uppercase text-muted">
                      UTR / Transaction ID
                    </p>
                    <p className="font-mono-code text-sm font-bold bg-elevated px-3 py-2 border border-border">
                      {order.utr_number}
                    </p>

                    <a
                      href={order.screenshot_url}
                      target="_blank"
                      rel="noreferrer"
                      className="block group border border-border overflow-hidden bg-elevated"
                    >
                      <img
                        src={order.screenshot_url}
                        alt={`Payment proof for ${order.order_code}`}
                        className="w-full h-36 object-cover group-hover:opacity-90"
                      />
                      <div className="px-3 py-1.5 text-[11px] font-mono-code uppercase flex items-center justify-between text-muted group-hover:text-accent">
                        <span>Open Full Screenshot</span>
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </a>
                  </div>

                  {/* Verification Actions */}
                  <div className="lg:col-span-3 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "verified")}
                      disabled={order.payment_status === "verified"}
                      className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white text-xs font-mono-code font-bold uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Payment</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "rejected")}
                      disabled={order.payment_status === "rejected"}
                      className="w-full py-2.5 px-4 border border-red-500/50 text-red-300 hover:bg-red-500/15 disabled:opacity-40 text-xs font-mono-code uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>

                    {order.payment_status !== "pending" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "pending")}
                        className="w-full py-2 px-4 border border-border text-muted hover:text-foreground text-[11px] font-mono-code uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Mark Pending</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: UPLOAD & MANAGE PRODUCTS */}
      {activeTab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Upload Form */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-5 dock-card p-6 space-y-4"
          >
            <div className="flex items-center gap-2 font-mono-code text-xs uppercase text-accent">
              <Plus className="w-4 h-4" />
              <span>Upload New Garment</span>
            </div>

            <div>
              <label className="block text-xs font-mono-code uppercase text-muted mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Malabar Boxy Tee — Charcoal"
                className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono-code uppercase text-muted mb-1">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="1299"
                  className="w-full px-3.5 py-2.5 bg-elevated border border-border font-mono-code text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase text-muted mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                Available Sizes
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`px-2.5 py-1 text-xs font-mono-code border cursor-pointer ${
                      sizes.includes(s)
                        ? "bg-foreground text-background border-foreground font-bold"
                        : "bg-elevated text-muted border-border"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono-code uppercase text-muted mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="260 GSM heavyweight combed cotton..."
                className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-mono-code uppercase text-muted mb-1">
                Product Image *
              </label>
              <label className="flex flex-col items-center justify-center p-5 border border-dashed border-border bg-elevated hover:border-accent cursor-pointer">
                <Upload className="w-4 h-4 text-accent mb-1.5" />
                <span className="text-xs font-mono-code uppercase">
                  {productImage ? productImage.name : "Choose Garment Image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setProductImage(file);
                    setProductPreview(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
              </label>
              {productPreview && (
                <img
                  src={productPreview}
                  alt="Preview"
                  className="mt-3 w-24 h-28 object-cover border border-border"
                />
              )}
            </div>

            {productMessage && (
              <p className="text-xs text-green-400 font-mono-code">
                {productMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={uploadingProduct}
              className="btn-primary w-full text-xs disabled:opacity-50"
            >
              {uploadingProduct ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading to Cloudinary &amp; DB...</span>
                </>
              ) : (
                <span>Publish Product</span>
              )}
            </button>
          </form>

          {/* Existing Products List */}
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono-code text-xs uppercase text-muted">
              Store Catalog ({products.length})
            </p>

            {products.length === 0 ? (
              <div className="dock-card p-8 text-center text-sm text-muted">
                No products found in Supabase yet. Add your first garment using
                the form or run <code className="font-mono-code">supabase/schema.sql</code>.
              </div>
            ) : (
              products.map((product) => (
                <div
                  key={product.id}
                  className="dock-card p-4 flex items-center gap-4"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-16 h-20 object-cover border border-border shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold uppercase text-sm truncate">
                      {product.name}
                    </p>
                    <p className="font-mono-code text-xs text-muted mt-0.5">
                      {product.category} · ₹{product.price} ·{" "}
                      {(product.sizes || []).join(", ")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStock(product)}
                      className={`px-2.5 py-1.5 text-[11px] font-mono-code uppercase border cursor-pointer ${
                        product.in_stock
                          ? "border-green-500/40 text-green-300 bg-green-500/10"
                          : "border-amber-500/40 text-amber-300 bg-amber-500/10"
                      }`}
                    >
                      {product.in_stock ? "In Stock" : "Sold Out"}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteProduct(product.id)}
                      className="p-2 border border-border text-muted hover:text-red-400 hover:border-red-400 cursor-pointer"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
