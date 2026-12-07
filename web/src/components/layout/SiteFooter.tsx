import { BrandMark } from "@/components/BrandMark";
import { BRAND } from "@/data/brand";

/** The one dark band on the site. Production reserves it for this; so does this. */
export function SiteFooter() {
  return (
    <footer className="bg-nua-dark">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <BrandMark size={22} />
          <span className="font-mono text-[11px] text-nua-darkBody">
            {BRAND.legalName} · {BRAND.supportEmail}
          </span>
        </div>
        <p className="font-mono text-[11px] text-nua-darkBody">
          Preview build · prices AUD excluding GST
        </p>
      </div>
    </footer>
  );
}
