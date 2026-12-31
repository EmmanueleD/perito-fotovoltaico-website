import { notFound } from "next/navigation";
import {
  getPageBySlug,
  getPageSlugs,
  getPageStaticParams,
  getSiteSettings,
} from "../../lib/editorial/loaders";
import PagePreview from "../../components/editorial/PagePreview";
import { pagePreview } from "../../lib/editorial/preview";
import type { Metadata } from "next";
import SeoJsonLd, {
  editorialSchema,
  serviceUrl,
} from "@/components/SeoJsonLd";
export const dynamicParams = false;
export const generateStaticParams = getPageStaticParams;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!(await getPageSlugs()).includes(slug)) return {};
  const page = await getPageBySlug(slug),
    site = await getSiteSettings();
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || site.seoDescription,
    alternates: {
      canonical: serviceUrl(slug),
    },
    robots: page.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: page.seoTitle || page.title,
      description: page.seoDescription || site.seoDescription,
      images: page.shareImage
        ? [page.shareImage]
        : site.shareImage
          ? [site.shareImage]
          : [],
    },
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!(await getPageSlugs()).includes(slug)) notFound();
  const page = await getPageBySlug(slug),
    site = await getSiteSettings();
  const preview = await pagePreview("page", `${slug}.json`, page);
  return (
    <>
      {!page.noIndex && (
        <SeoJsonLd
          data={editorialSchema(
            site,
            slug,
            page.title,
            page.seoDescription
          )}
        />
      )}
      <PagePreview {...preview} collection="page" site={site} />
    </>
  );
}
