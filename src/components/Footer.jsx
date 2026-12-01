import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-20">
      <div className="dock-container py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <p className="font-display text-xl font-extrabold uppercase tracking-tight">
            Malabar<span className="text-accent">.</span>Dock
          </p>
          <p className="mt-3 text-sm text-muted max-w-xs leading-relaxed">
            Built along the Malabar coast. Heavyweight 260 GSM cotton, boxy
            industrial cuts, and zero middleman markups.
          </p>
        </div>

        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-muted mb-3">
            Navigation
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-accent transition-colors">
                Storefront
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-accent transition-colors">
                UPI QR Checkout
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-accent transition-colors">
                Admin Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-muted mb-3">
            Payment & Verification
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Direct UPI QR payments. Every order is verified manually via UTR
            number and payment screenshot before dispatch.
          </p>
          <p className="mt-4 font-mono-code text-xs text-muted">
            © {new Date().getFullYear()} MALABAR DOCK. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </footer>
  );
}
