"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Asks the vote API, which follows the clock. A story page baked before
 * results day can still grow the badge once the winner is public.
 * The response names a slug. It does not include vote totals.
 */
export function ReadersChoiceBadge({ slug, href, label }: { slug: string; href: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let cancel = false;
    fetch("/api/readers-choice")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { phase?: string; winner?: string | null } | null) => {
        if (!cancel && data?.phase === "results" && data.winner === slug) setShow(true);
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [slug]);
  if (!show) return null;
  return (
    <Link href={href} className="gn-badge">
      {label}
    </Link>
  );
}
