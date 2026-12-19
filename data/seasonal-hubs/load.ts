import type { SeasonalHub } from "./types";

type HubModule = { hub?: SeasonalHub };

type HubContext = {
  keys(): string[];
  (id: string): HubModule;
};

declare const require: NodeRequire & {
  context(directory: string, useSubdirectories: boolean, regExp: RegExp): HubContext;
};

/**
 * Collect every `entries/*.ts` file. Webpack and Turbopack parse the literal
 * `require.context` call and bundle those modules, including into client code.
 * `tsx` has no `require.context`, so the catch reads the directory from disk.
 * A new hub file is picked up without editing this module.
 */
function loadHubModules(): SeasonalHub[] {
  let context: HubContext;
  try {
    context = require.context("./entries", false, /^\.\/[^/]+\.ts$/);
  } catch {
    context = nodeContext();
  }
  const hubs: SeasonalHub[] = [];
  for (const key of context.keys().filter((item) => item.endsWith(".ts")).sort()) {
    const hub = context(key).hub;
    if (!hub) throw new Error(`Seasonal hub file ${key} must export hub.`);
    hubs.push(hub);
  }
  return hubs;
}

function nodeContext(): HubContext {
  const builtin = (process as NodeJS.Process & { getBuiltinModule?: (id: string) => NodeRequire }).getBuiltinModule;
  if (!builtin) throw new Error("Seasonal hubs need Node.js 22 to load outside the Next.js bundler.");
  const fs = builtin("node:fs") as unknown as typeof import("node:fs");
  const path = builtin("node:path") as unknown as typeof import("node:path");
  const url = builtin("node:url") as unknown as typeof import("node:url");
  const nodeModule = builtin("node:module") as unknown as { createRequire(filename: string): NodeRequire };
  const loadFile = nodeModule.createRequire(import.meta.url);
  const here = path.dirname(url.fileURLToPath(import.meta.url));
  const dir = path.join(here, "entries");
  const keys = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".ts"))
    .sort()
    .map((name) => `./${name}`);
  const load = (key: string) => loadFile(path.join(dir, key)) as HubModule;
  return Object.assign(load, { keys: () => keys });
}

let cache: SeasonalHub[] | null = null;

export function getSeasonalHubs(): readonly SeasonalHub[] {
  if (!cache) cache = loadHubModules();
  return cache;
}

export function seasonalHubBySlug(slug: string): SeasonalHub | undefined {
  return getSeasonalHubs().find((hub) => hub.slug === slug);
}

/** Paths IndexNow should submit. Hubs without a sitemap entry stay out. */
export function seasonalHubIndexPaths(): string[] {
  return getSeasonalHubs().flatMap((hub) => {
    if (!hub.sitemap || hub.indexNow === false) return [];
    return [hub.path];
  });
}

/** Footer links for hubs that are not already hard-placed in the footer. */
export function footerSeasonalLinks(): SeasonalHub[] {
  return getSeasonalHubs().filter((hub) => hub.footerLabel);
}
