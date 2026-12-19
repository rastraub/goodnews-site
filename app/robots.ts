import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";

/**
 * Search and answer-engine crawlers. Each gets an explicit Allow for the
 * site. The disallow list matches User-agent: * because a crawler uses only
 * its own group and does not also read the wildcard group.
 */
const NAMED_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot",
] as const;

function siteRule(): { allow: string; disallow: string[] } {
  return { allow: "/", disallow: ["/api/"] };
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...siteRule() },
      ...NAMED_CRAWLERS.map((userAgent) => ({ userAgent, ...siteRule() })),
    ],
    sitemap: [`${siteConfig.url}/sitemap.xml`, `${siteConfig.url}/news-sitemap.xml`],
    host: siteConfig.url,
  };
}
