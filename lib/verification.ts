import type { Metadata } from "next";

/**
 * Search Console, Bing, and Pinterest HTML-tag verification.
 * Each value is the content attribute only. A blank variable emits nothing.
 * Pinterest is only the p:domain_verify meta tag.
 */
export function siteVerification(): Metadata["verification"] {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.BING_SITE_VERIFICATION?.trim();
  const pinterest = process.env.PINTEREST_DOMAIN_VERIFY?.trim();
  if (!google && !bing && !pinterest) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(bing || pinterest
      ? {
          other: {
            ...(bing ? { "msvalidate.01": bing } : {}),
            ...(pinterest ? { "p:domain_verify": pinterest } : {}),
          },
        }
      : {}),
  };
}
