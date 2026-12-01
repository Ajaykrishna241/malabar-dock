"use client";

import Link from "next/link";
import { ShoppingBag, ShieldCheck, Anchor, Search } from "lucide-react";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { href: "/#drop", label: "Drop 01" },
  { href: "/#craft", label: "Foundation" },
  { href: "/#how-to-pay", label: "UPI Guide" },
  { href: "/track", label: "Track Order" },
];

export default function Navbar() {
  const { totalItems, setIsBagOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      {/* Top announcement ticker */}
      <div className="bg-accent text-black text-[11px] font-mono-code font-bold uppercase tracking-widest py-1.5 px-4 text-center">
        DROP 01 LIVE // FREE SHIPPING ACROSS INDIA ABOVE ₹1,999 // MANUAL UPI VERIFIED
      </div>

      <div className="dock-container h-16 flex items-center justify-between gap-4">
        {/* Brand Mark */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-8 h-8 flex items-center justify-center bg-foreground text-background group-hover:bg-accent transition-colors">
            <Anchor className="w-4 h-4" />
          </span>
          <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight uppercase">
            Malabar<span className="text-accent">.</span>Dock
          </span>
        </Link>

        {/* Primary Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium uppercase tracking-wider text-muted">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/track"
            className="md:hidden inline-flex items-center gap-1 text-xs font-mono-code uppercase px-2.5 py-2 border border-border text-muted hover:text-foreground"
            aria-label="Track order"
          >
            <Search className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider px-3 py-2 border border-border text-muted hover:text-foreground hover:border-foreground transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            <span>Admin</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-mono-code font-bold uppercase tracking-wider px-3.5 py-2 bg-elevated border border-border hover:border-accent transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-accent" />
            <span>Bag</span>
            <span className="px-1.5 py-0.5 text-[11px] bg-accent text-black leading-none">
              {totalItems}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
