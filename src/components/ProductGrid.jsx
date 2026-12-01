"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, Check, AlertCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";

const CATEGORIES = ["All", "Tees", "Hoodies", "Cargos", "Caps"];

export default function ProductGrid() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Could not load products");
        }
        setProducts(data.products || []);
        setIsDemo(Boolean(data.isDemo));

        // Default each product to its first available size
        const defaults = {};
        (data.products || []).forEach((p) => {
          defaults[p.id] = p.sizes?.[0] || "M";
        });
        setSelectedSizes(defaults);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter(
          (p) => p.category?.toLowerCase() === activeCategory.toLowerCase()
        );

  function handleAdd(product) {
    const size = selectedSizes[product.id] || product.sizes?.[0] || "M";
    addToCart(product, size);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  }

  return (
    <div>
      {/* Demo Mode Banner (only shown until .env.local Supabase keys are added) */}
      {isDemo && (
        <div className="mb-8 p-4 border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <span className="font-bold uppercase">Preview Mode:</span> Showing
            starter garments. Add your Supabase keys in{" "}
            <code className="font-mono-code bg-black/40 px-1.5 py-0.5">
              .env.local
            </code>{" "}
            and run{" "}
            <code className="font-mono-code bg-black/40 px-1.5 py-0.5">
              supabase/schema.sql
            </code>{" "}
            to load live products from your database.
          </div>
        </div>
      )}

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 text-xs font-mono-code uppercase tracking-wider border transition-colors cursor-pointer ${
                active
                  ? "bg-accent text-black border-accent font-bold"
                  : "bg-surface text-muted border-border hover:text-foreground hover:border-foreground"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Loading / Error / Empty States */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="dock-card h-96 animate-pulse bg-surface"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="dock-card p-8 text-center text-red-400 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="dock-card p-10 text-center">
          <p className="font-display text-lg font-bold uppercase">
            No items in {activeCategory} yet
          </p>
          <p className="mt-2 text-sm text-muted">
            Upload new products from the Admin Dashboard.
          </p>
        </div>
      )}

      {/* Product Cards */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const currentSize =
              selectedSizes[product.id] || product.sizes?.[0] || "M";
            const isAdded = addedId === product.id;

            return (
              <article
                key={product.id}
                className="dock-card flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  <div className="relative aspect-[4/5] bg-elevated overflow-hidden border-b border-border">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-background/90 border border-border font-mono-code text-[10px] uppercase tracking-widest">
                      {product.category}
                    </span>
                    {!product.in_stock && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 bg-red-600 text-white font-mono-code text-[10px] uppercase font-bold">
                        Sold Out
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold uppercase text-base leading-snug">
                        {product.name}
                      </h3>
                      <span className="font-mono-code font-bold text-accent shrink-0">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </span>
                    </div>

                    {product.description && (
                      <p className="mt-2 text-xs text-muted line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    )}

                    {/* Size Picker */}
                    <div className="mt-4">
                      <p className="font-mono-code text-[10px] uppercase tracking-widest text-muted mb-2">
                        Select Size
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(product.sizes || ["S", "M", "L", "XL"]).map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [product.id]: size,
                              }))
                            }
                            className={`px-2.5 py-1 text-[11px] font-mono-code border cursor-pointer transition-colors ${
                              currentSize === size
                                ? "bg-foreground text-background border-foreground font-bold"
                                : "bg-elevated text-muted border-border hover:text-foreground"
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    disabled={!product.in_stock}
                    onClick={() => handleAdd(product)}
                    className="btn-primary w-full text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{product.in_stock ? "Add to Bag" : "Sold Out"}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
