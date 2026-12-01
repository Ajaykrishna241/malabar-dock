"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartDrawer() {
  const {
    items,
    totalAmount,
    isBagOpen,
    setIsBagOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isBagOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Dark backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => setIsBagOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-surface border-l border-border h-full flex flex-col">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-accent" />
            <h2 className="font-display text-lg font-extrabold uppercase">
              Your Dock Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            className="p-2 text-muted hover:text-foreground border border-border cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-display text-lg font-bold uppercase">
                Your bag is empty
              </p>
              <p className="mt-2 text-sm text-muted">
                Add pieces from Drop 01 to pay via UPI QR.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                className="flex gap-4 p-3 bg-elevated border border-border"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-20 h-24 object-cover border border-border shrink-0"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display font-bold text-sm uppercase leading-snug">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id, item.size)}
                        className="text-muted hover:text-red-400 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="font-mono-code text-xs text-muted mt-1">
                      SIZE: <span className="text-foreground">{item.size}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-border bg-surface">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.size, -1)}
                        className="p-1.5 hover:bg-elevated cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 font-mono-code text-xs">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.size, 1)}
                        className="p-1.5 hover:bg-elevated cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="font-mono-code text-sm font-bold text-accent">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout CTA */}
        {items.length > 0 && (
          <div className="p-5 border-t border-border bg-background space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-xs uppercase text-muted">
                Total Payable
              </span>
              <span className="font-mono-code text-xl font-bold">
                ₹{totalAmount.toLocaleString("en-IN")}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsBagOpen(false)}
              className="btn-primary w-full text-sm"
            >
              <span>Proceed to UPI Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
