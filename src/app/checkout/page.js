"use client";

import { useState } from "react";
import Link from "next/link";
import {
  QrCode,
  Copy,
  Check,
  Upload,
  CheckCircle2,
  ArrowLeft,
  Trash2,
  Loader2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

export default function CheckoutPage() {
  const { items, totalAmount, removeFromCart, clearCart } = useCart();

  const upiId = process.env.NEXT_PUBLIC_UPI_ID || "ajaypesam1232255@oksbi";
  const upiName = process.env.NEXT_PUBLIC_UPI_NAME || "Malabar Dock";

  const [qrSrc, setQrSrc] = useState("/QR.jpeg");
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Customer shipping fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  // Manual UPI verification fields
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  function handleCopyUpi() {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1500);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
  }

  async function handleSubmitOrder(e) {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your bag is empty. Add items before checking out.");
      return;
    }

    if (!screenshotFile) {
      setError("Please upload your UPI payment screenshot.");
      return;
    }

    setSubmitting(true);

    try {
      // 1. Upload payment screenshot to Cloudinary
      const screenshotUrl = await uploadImageToCloudinary(
        screenshotFile,
        "malabar-dock/payments"
      );

      // 2. Save order with UTR + screenshot URL to Supabase via API
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          shipping_address: shippingAddress,
          utr_number: utrNumber,
          screenshot_url: screenshotUrl,
          items,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not place order.");
      }

      clearCart();
      setPlacedOrder(data.order);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  // Order Success View
  if (placedOrder) {
    return (
      <div className="dock-container py-16 max-w-2xl">
        <div className="dock-card p-8 md:p-10 text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
          <p className="mt-4 font-mono-code text-xs uppercase tracking-widest text-accent">
            // Order Submitted — Pending Verification
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold uppercase">
            Order {placedOrder.order_code}
          </h1>
          <p className="mt-3 text-sm text-muted leading-relaxed">
            Thanks! We received your UTR{" "}
            <span className="font-mono-code text-foreground font-bold">
              {placedOrder.utr_number}
            </span>{" "}
            and payment screenshot. Our team will verify it manually and update
            your status shortly.
          </p>

          <div className="mt-6 p-4 bg-elevated border border-border font-mono-code text-xs flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              AMOUNT: <strong>₹{placedOrder.total_amount}</strong>
            </span>
            <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase">
              Status: {placedOrder.payment_status}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/track" className="btn-primary text-xs">
              Track Order Status
            </Link>
            <Link href="/" className="btn-outline text-xs">
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dock-container py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-mono-code uppercase text-muted hover:text-foreground mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Store</span>
      </Link>

      <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase mb-8">
        Manual UPI Checkout
      </h1>

      {items.length === 0 ? (
        <div className="dock-card p-10 text-center">
          <p className="font-display text-xl font-bold uppercase">
            Your bag is empty
          </p>
          <p className="mt-2 text-sm text-muted">
            Add products from Drop 01 before checking out.
          </p>
          <Link href="/#drop" className="btn-primary text-xs mt-6">
            Browse Drop 01
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Shipping + UPI QR + Proof Upload */}
          <form
            onSubmit={handleSubmitOrder}
            className="lg:col-span-7 space-y-8"
          >
            {/* Step 1: Shipping Details */}
            <section className="dock-card p-6 sm:p-8 space-y-4">
              <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
                // Step 1 — Shipping Details
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Arjun Menon"
                    className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="arjun@example.com"
                  className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                  Full Delivery Address + Pincode *
                </label>
                <textarea
                  required
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat No, Street, City, Kerala - 673001"
                  className="w-full px-3.5 py-2.5 bg-elevated border border-border text-sm focus:outline-none focus:border-accent"
                />
              </div>
            </section>

            {/* Step 2: UPI QR Payment + UTR + Screenshot */}
            <section className="dock-card p-6 sm:p-8 space-y-6">
              <div>
                <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
                  // Step 2 — Scan &amp; Pay via UPI
                </p>
                <p className="mt-1 text-sm text-muted">
                  Pay exactly{" "}
                  <strong className="text-foreground font-mono-code">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </strong>{" "}
                  to {upiName}, then enter your UTR and upload the screenshot.
                </p>
              </div>

              {/* QR Display Card */}
              <div className="p-5 bg-elevated border border-border flex flex-col sm:flex-row items-center gap-6">
                <div className="w-44 h-44 bg-white p-2 shrink-0 border border-border">
                  <img
                    src={qrSrc}
                    onError={() => setQrSrc("/upi-qr-placeholder.svg")}
                    alt="Malabar Dock UPI QR"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="space-y-3 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-code text-accent uppercase">
                    <QrCode className="w-4 h-4" />
                    <span>GPay / PhonePe / Paytm</span>
                  </div>

                  <div>
                    <p className="text-xs text-muted font-mono-code uppercase">
                      UPI ID
                    </p>
                    <div className="mt-1 flex items-center justify-center sm:justify-start gap-2">
                      <code className="font-mono-code text-sm bg-surface px-2.5 py-1 border border-border">
                        {upiId}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-2.5 py-1.5 border border-border bg-surface hover:border-accent text-xs font-mono-code inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-muted">
                    Amount:{" "}
                    <span className="font-mono-code font-bold text-foreground">
                      ₹{totalAmount.toLocaleString("en-IN")}
                    </span>
                  </p>
                </div>
              </div>

              {/* UTR Input */}
              <div>
                <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                  UTR / UPI Transaction ID *
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 432918273645"
                  className="w-full px-3.5 py-2.5 bg-elevated border border-border font-mono-code text-sm uppercase focus:outline-none focus:border-accent"
                />
                <p className="mt-1 text-[11px] text-muted">
                  You can find the 12-digit UTR / Ref No inside your UPI app
                  payment receipt.
                </p>
              </div>

              {/* Screenshot Upload */}
              <div>
                <label className="block text-xs font-mono-code uppercase text-muted mb-1.5">
                  Payment Screenshot *
                </label>
                <label className="flex flex-col items-center justify-center p-6 border border-dashed border-border bg-elevated hover:border-accent cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-accent mb-2" />
                  <span className="text-xs font-mono-code uppercase">
                    {screenshotFile
                      ? screenshotFile.name
                      : "Click to upload payment screenshot (PNG/JPG)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {screenshotPreview && (
                  <div className="mt-3 flex items-center gap-3 p-2 bg-elevated border border-border">
                    <img
                      src={screenshotPreview}
                      alt="Payment proof preview"
                      className="w-16 h-16 object-cover border border-border"
                    />
                    <span className="text-xs text-muted font-mono-code">
                      Screenshot attached &amp; ready for upload
                    </span>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 border border-red-500/50 bg-red-500/10 text-red-300 text-xs">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full text-sm disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading Proof &amp; Placing Order...</span>
                  </>
                ) : (
                  <span>Submit Order for Verification</span>
                )}
              </button>
            </section>
          </form>

          {/* Right Column: Bag Summary */}
          <aside className="lg:col-span-5 dock-card p-6 space-y-5 sticky top-24">
            <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
              // Bag Summary
            </p>

            <div className="space-y-3 divide-y divide-border">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="pt-3 first:pt-0 flex items-center gap-3"
                >
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-14 h-16 object-cover border border-border shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm uppercase truncate">
                      {item.name}
                    </p>
                    <p className="font-mono-code text-xs text-muted">
                      Size: {item.size} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-code text-sm font-bold">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id, item.size)}
                      className="text-muted hover:text-red-400 mt-1 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between">
              <span className="font-mono-code text-xs uppercase text-muted">
                Total Payable
              </span>
              <span className="font-mono-code text-2xl font-bold text-accent">
                ₹{totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
