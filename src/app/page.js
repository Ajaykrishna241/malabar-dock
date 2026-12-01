import Link from "next/link";
import { ArrowUpRight, QrCode, Upload, CheckCircle2 } from "lucide-react";
import ProductGrid from "@/components/ProductGrid";

const BRAND_PILLARS = [
  {
    code: "01",
    title: "260 GSM Heavy Jersey",
    desc: "Drop-shoulder boxy silhouettes built for structure and everyday wear.",
  },
  {
    code: "02",
    title: "Direct UPI QR Pay",
    desc: "Zero gateway fees. Scan the QR, enter your UTR, upload your screenshot.",
  },
  {
    code: "03",
    title: "Manual Verification",
    desc: "Every transaction is verified by our dock team before dispatch.",
  },
];

export default function HomePage() {
  return (
    <div className="dock-grid-bg">
      {/* Hero Section */}
      <section className="dock-container pt-14 pb-16 md:pt-24 md:pb-24">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 border border-border bg-surface text-xs font-mono-code uppercase tracking-widest text-muted">
            <span className="w-2 h-2 bg-accent inline-block" />
            <span>Drop 01 // Coastal Industrial Streetwear</span>
          </div>

          <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-extrabold uppercase leading-[0.92] tracking-tight">
            Built For <br />
            The <span className="text-accent">Malabar</span> <br />
            Streets.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-muted max-w-xl leading-relaxed">
            Heavyweight monochrome silhouettes stamped with dockside utility.
            No bloated payment gateways — scan our UPI QR, submit your UTR &amp;
            screenshot, and ride out.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="#drop" className="btn-primary text-sm">
              <span>Shop Drop 01</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link href="/track" className="btn-outline text-sm">
              <span>Track Order Status</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Pillars Strip */}
      <section id="craft" className="border-y border-border bg-surface/80">
        <div className="dock-container py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {BRAND_PILLARS.map((pillar) => (
            <div key={pillar.code} className="dock-card p-6">
              <span className="font-mono-code text-xs text-accent font-bold">
                // {pillar.code}
              </span>
              <h2 className="mt-2 font-display text-xl font-bold uppercase">
                {pillar.title}
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Storefront Product Grid */}
      <section id="drop" className="dock-container py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
              // Drop 01 Catalog
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase">
              Latest Dock Releases
            </h2>
          </div>
          <Link
            href="/checkout"
            className="font-mono-code text-xs text-muted hover:text-accent uppercase underline underline-offset-4"
          >
            Go to UPI Checkout →
          </Link>
        </div>

        <ProductGrid />
      </section>

      {/* Manual UPI Checkout Preview Flow */}
      <section id="how-to-pay" className="dock-container pb-10">
        <div className="dock-card p-8 md:p-10">
          <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
            // Payment Architecture
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold uppercase">
            3-Step Manual UPI Checkout
          </h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-border bg-elevated p-5">
              <QrCode className="w-6 h-6 text-accent" />
              <h3 className="mt-4 font-display font-bold uppercase">
                1. Scan UPI QR
              </h3>
              <p className="mt-1.5 text-sm text-muted">
                Pay your order total directly via GPay, PhonePe, or Paytm using
                our static QR.
              </p>
            </div>

            <div className="border border-border bg-elevated p-5">
              <Upload className="w-6 h-6 text-accent" />
              <h3 className="mt-4 font-display font-bold uppercase">
                2. Enter UTR &amp; Screenshot
              </h3>
              <p className="mt-1.5 text-sm text-muted">
                Paste your UTR / Transaction ID and upload the payment
                screenshot.
              </p>
            </div>

            <div className="border border-border bg-elevated p-5">
              <CheckCircle2 className="w-6 h-6 text-accent" />
              <h3 className="mt-4 font-display font-bold uppercase">
                3. Admin Verifies
              </h3>
              <p className="mt-1.5 text-sm text-muted">
                Admin confirms your payment inside the dashboard and ships your
                order.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
