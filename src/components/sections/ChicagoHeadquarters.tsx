import { distributionProfile } from "@/lib/distribution/profile";
import Link from "next/link";
import { chicagoHeadquarters as headquarters } from "@/content/chicago";
import "@/components/cc-skin/pages/company.css";

/** Business headquarters. The full block belongs inside a .ccs-skin page; compact is the footer's. */
export function ChicagoHeadquarters({ compact = false }: { compact?: boolean }) {
  if (distributionProfile() === "neutral") return null;
  if (compact) {
    return (
      <div className="mt-5 text-sm leading-relaxed">
        <p className="mb-3 text-[13px] font-semibold text-[var(--fg)]">
          Downtown Chicago headquarters
        </p>
        <address className="not-italic">
          {headquarters.name}
          <br />
          {headquarters.address}
        </address>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <a className="underline underline-offset-4 py-2" href={headquarters.directions}>
            Directions
          </a>
          <a className="underline underline-offset-4 py-2" href={headquarters.url}>
            About Ferris
          </a>
          <Link className="underline underline-offset-4 py-2" href="/chicago">
            Chicago services
          </Link>
        </div>
      </div>
    );
  }
  return (
    <section className="ccs-section" aria-label="Headquarters">
      <div className="ccs-inner">
        <p className="ccs-label">Downtown Chicago headquarters</p>
        <address className="ccs-company-address" style={{ marginTop: 12 }}>
          {headquarters.name}
          <br />
          {headquarters.address}
        </address>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0 24px", marginTop: 8 }}>
          <a className="ccs-company-link" href={headquarters.directions}>
            Directions
          </a>
          <a className="ccs-company-link" href={headquarters.url}>
            About Ferris
          </a>
          <Link className="ccs-company-link" href="/chicago">
            Chicago services
          </Link>
        </div>
      </div>
    </section>
  );
}
