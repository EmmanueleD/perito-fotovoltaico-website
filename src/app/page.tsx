import { getHomepageContent } from "@/lib/content";
import SeoJsonLd, {
  homepageSchema,
  SITE_URL,
} from "@/components/SeoJsonLd";
import { getSiteSettings } from "@/lib/editorial/loaders";
import { pagePreview } from "@/lib/editorial/preview";
import PagePreview from "@/components/editorial/PagePreview";
import type { EditorialPage } from "@/lib/editorial/model";
export default async function Home() {
  const homepage = await getHomepageContent();
  const site = await getSiteSettings();
  const preview = await pagePreview(
    "homepage",
    "home.json",
    homepage as unknown as EditorialPage,
  );
  return (
    <>
      {!homepage.noIndex && (
        <SeoJsonLd data={homepageSchema(site)} />
      )}
      <PagePreview {...preview} collection="homepage" site={site} />
    </>
  );
}

export async function generateMetadata() {
  const page = await getHomepageContent();
  const site = await getSiteSettings();
  return {
    title: typeof page.seoTitle === "string" && page.seoTitle.trim() ? page.seoTitle : site.seoTitle,
    description:
      typeof page.seoDescription === "string" && page.seoDescription.trim()
        ? page.seoDescription
        : site.seoDescription,
    alternates: {
      canonical: `${SITE_URL}/`,
    },
    robots: page.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      images:
        typeof page.shareImage === "string"
          ? [page.shareImage]
          : site.shareImage
            ? [site.shareImage]
            : [],
    },
  };
}
