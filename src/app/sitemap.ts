import type { MetadataRoute } from "next";
import { getBlogSlugs } from "@/lib/content";
import { getPageSlugs } from "@/lib/editorial/loaders";

export const dynamic = "force-static";

const BASE_URL = "https://www.studiofulminis.it";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pageSlugs, blogSlugs] = await Promise.all([
    getPageSlugs(),
    getBlogSlugs(),
  ]);

  const urls = [
    `${BASE_URL}/`,
    `${BASE_URL}/blog/`,
    ...pageSlugs.map(
      (slug) => `${BASE_URL}/${encodeURIComponent(slug)}/`
    ),
    ...blogSlugs.map(
      (slug) => `${BASE_URL}/blog/${encodeURIComponent(slug)}/`
    ),
  ];

  return [...new Set(urls)].map((url) => ({ url }));
}