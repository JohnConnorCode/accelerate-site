"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackConversion } from "@/lib/analytics";

/** The hero's primary button. With `track`, a press is recorded as a strategy-call CTA at that
 * placement, the same event BookCallButton sends. */
export function CcPrimaryLink({
  label,
  href,
  track,
}: {
  label: string;
  href: string;
  track?: string;
}) {
  return (
    <Link
      href={href}
      className="ccs-btn ccs-btn--primary"
      onClick={
        track ? () => trackConversion("Strategy Call CTA Clicked", { location: track }) : undefined
      }
    >
      {label}
      <ArrowRight aria-hidden />
    </Link>
  );
}
