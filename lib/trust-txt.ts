/**
 * JournalList trust.txt (spec v1.5).
 * Only confirmed contact and social accounts from site config.
 * No belongto/member lines, and no personal names.
 */
import { absoluteUrl } from "./seo";
import { siteConfig, socialLinks } from "@/site.config";

export const TRUST_TXT_PATH = "/trust.txt";
export const TRUST_TXT_WELL_KNOWN_PATH = "/.well-known/trust.txt";
export const TRUST_TXT_SPEC_URL = "https://journallist.net/reference-document-for-trust-txt-specifications";

export function renderTrustTxt(): string {
  const lines = [
    `# JournalList trust.txt spec: ${TRUST_TXT_SPEC_URL}`,
    `# Publisher contact and accounts this site already lists as its own.`,
    `contact=mailto:${siteConfig.contactEmail}`,
    `contact=${absoluteUrl("/contact")}`,
    ...socialLinks().map((social) => `social=${social.href}`),
    "",
  ];
  return lines.join("\n");
}
