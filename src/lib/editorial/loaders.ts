import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import {
  validatePage,
  validateSlug,
  safeUrl,
  themeVariables,
  // @ts-expect-error Node type-stripping tests require explicit TypeScript extensions.
} from "./model.ts";
import type { EditorialPage, SiteSettings, Theme } from "./model.ts";
const root = () => path.join(process.cwd(), "content");
export async function getSiteSettings(): Promise<SiteSettings> {
  const site = JSON.parse(
    await readFile(path.join(root(), "settings/site.json"), "utf8"),
  ) as SiteSettings;
  for (const key of [
    "name",
    "logo",
    "email",
    "phone",
    "address",
    "workingHours",
    "seoTitle",
    "seoDescription",
  ] as const)
    if (!site[key]?.trim()) throw new Error(`Missing site setting: ${key}`);
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email) ||
    !/^\+?[\d ()-]{7,25}$/.test(site.phone)
  )
    throw new Error("Invalid site contact");
  safeUrl(site.logo);
  if (site.shareImage) safeUrl(site.shareImage);
  for (const key of ["navigation", "footerLinks", "socials"] as const) {
    if (!Array.isArray(site[key])) throw new Error(`Invalid ${key}`);
    for (const link of site[key]) {
      if (!link.label?.trim()) throw new Error("Missing link label");
      safeUrl(link.url);
    }
  }
  if (
    site.mapUrl &&
    !site.mapUrl.startsWith("https://www.google.com/maps/embed?")
  )
    throw new Error("Invalid Google map embed");
  return site;
}
export async function getTheme(): Promise<Theme> {
  const theme = JSON.parse(
    await readFile(path.join(root(), "settings/theme.json"), "utf8"),
  ) as Theme;
  themeVariables(theme);
  return theme;
}
export async function getPageSlugs(): Promise<string[]> {
  const entries = await readdir(path.join(root(), "pages"), {
    withFileTypes: true,
  }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const slugs = entries
    .filter((e) => e.isFile() && e.name.endsWith(".json"))
    .map((e) => validateSlug(e.name.slice(0, -5)))
    .sort();
  for (const slug of slugs) await getPageBySlug(slug);
  return slugs;
}
export async function getPageBySlug(slug: string): Promise<EditorialPage> {
  validateSlug(slug);
  const page = validatePage(
    JSON.parse(
      await readFile(path.join(root(), "pages", `${slug}.json`), "utf8"),
    ),
  );
  if (page.slug !== slug)
    throw new Error(`Page address must match filename: ${slug}`);
  return page;
}
export async function getPageStaticParams() {
  const slugs = await getPageSlugs();
  return (slugs.length ? slugs : ["__empty_pages__"]).map((slug) => ({ slug }));
}
