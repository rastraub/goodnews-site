/**
 * Signup aliases must 308 to /subscribe and must not shadow a real route.
 * Query strings are forwarded by Next.js redirects; this check locks the config.
 */
import fs from "fs";
import path from "path";
import nextConfig from "../next.config";

export const SUBSCRIBE_PATH = "/subscribe";

export const SUBSCRIBE_ALIASES = [
  "/newsletter",
  "/signup",
  "/sign-up",
  "/join",
  "/email",
  "/top5",
  "/top-5",
  "/daily",
] as const;

function routeCandidates(alias: string): string[] {
  const slug = alias.slice(1);
  return [
    path.join("app", "(site)", slug),
    path.join("app", "es", slug),
    path.join("app", slug),
    path.join("app", "(site)", "api", slug),
    path.join("app", "api", slug),
    path.join("public", slug),
  ];
}

export async function checkSubscribeRedirects(): Promise<void> {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  const sitemap = fs.readFileSync(path.join(process.cwd(), "app/sitemap.ts"), "utf8");
  const subscribePage = fs.readFileSync(path.join(process.cwd(), "app/(site)/subscribe/page.tsx"), "utf8");

  if (!subscribePage.includes('pageAlternates("/subscribe")')) {
    throw new Error("The subscribe page should keep /subscribe as the canonical URL.");
  }
  if (!sitemap.includes('{ path: "/subscribe"')) {
    throw new Error("The sitemap should keep listing /subscribe.");
  }

  for (const alias of SUBSCRIBE_ALIASES) {
    for (const candidate of routeCandidates(alias)) {
      if (fs.existsSync(path.join(process.cwd(), candidate))) {
        throw new Error(`${alias} collides with existing path ${candidate}; skip that alias.`);
      }
    }

    const matches = redirects.filter((rule) => rule.source === alias);
    if (matches.length !== 1) {
      throw new Error(`${alias} should have exactly one redirect, found ${matches.length}.`);
    }
    const rule = matches[0];
    if (!rule || rule.destination !== SUBSCRIBE_PATH || rule.permanent !== true) {
      throw new Error(`${alias} should permanently redirect to ${SUBSCRIBE_PATH}.`);
    }
    if (sitemap.includes(`"${alias}"`) || sitemap.includes(`'${alias}'`)) {
      throw new Error(`The sitemap should not list the signup alias ${alias}.`);
    }
  }

  const subscribeRedirect = redirects.find((rule) => rule.source === SUBSCRIBE_PATH);
  if (subscribeRedirect) {
    throw new Error("/subscribe should stay a page, not a redirect source.");
  }
}

const invokedDirectly = process.argv[1]?.includes("check-subscribe-redirects");
if (invokedDirectly) {
  checkSubscribeRedirects()
    .then(() => {
      console.log(`Checked ${SUBSCRIBE_ALIASES.length} signup aliases redirect to ${SUBSCRIBE_PATH}.`);
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    });
}
