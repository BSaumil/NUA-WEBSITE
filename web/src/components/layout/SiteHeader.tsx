"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { BRAND } from "@/data/brand";

/**
 * Shared header. Lives in the layout so both routes get the same one and the
 * skip link stays the first focusable element in the document.
 *
 * `aria-current="page"` rather than colour alone marks the active route: a
 * burgundy label is not something a screen reader announces, and on this
 * palette it is also the only visual difference.
 */
const NAV = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/#pricing" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-nua-border bg-nua-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
          <BrandMark size={26} />
          <span className="font-display text-base font-bold uppercase tracking-tight text-nua-ink">
            {BRAND.name}
          </span>
          <span className="hidden rounded-full border border-nua-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-nua-muted sm:inline-block">
            Live sandbox
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-1">
          {NAV.map((item) => {
            // "/#pricing" is a section of the home page, not a route of its own,
            // so it is never the current page.
            const isRoute = !item.href.includes("#");
            const active = isRoute && pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "rounded-md px-2 py-1.5 text-[13px] transition-colors sm:px-2.5",
                  active
                    ? "font-semibold text-nua-burgundy"
                    : "text-nua-ink2 hover:text-nua-ink",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
