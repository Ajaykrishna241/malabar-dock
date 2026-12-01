import Link from "next/link";

export default function NotFound() {
  return (
    <div className="dock-container py-24 text-center max-w-lg">
      <p className="font-mono-code text-xs uppercase tracking-widest text-accent">
        // Error 404
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold uppercase">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-muted">
        This container isn&apos;t at the dock. Head back to Drop 01.
      </p>
      <Link href="/" className="btn-primary text-xs mt-8">
        Return to Storefront
      </Link>
    </div>
  );
}
