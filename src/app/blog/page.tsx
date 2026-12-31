import type { Metadata } from "next";
import BlogIndexClient from "@/components/BlogIndexClient";
import { getBlogPosts } from "@/lib/content";
import { getSiteSettings } from "@/lib/editorial/loaders";
import SeoJsonLd, {
  SITE_URL,
} from "@/components/SeoJsonLd";

const BLOG_URL = `${SITE_URL}/blog/`;

const TITLE =
  "Articoli tecnici e guide sugli impianti | Studio Fulminis";

const DESCRIPTION =
  "Approfondimenti sulla progettazione degli impianti elettrici, meccanici e termotecnici, sulle energie rinnovabili e sull'efficienza energetica. Guide per privati, installatori e aziende.";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();

  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
      canonical: BLOG_URL,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      title: TITLE,
      description: DESCRIPTION,
      url: BLOG_URL,
      images: site.shareImage ? [site.shareImage] : [],
    },
  };
}

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const site = await getSiteSettings();

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${BLOG_URL}#webpage`,
    url: BLOG_URL,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "it-IT",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: site.name,
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      "@type": "Blog",
      "@id": `${BLOG_URL}#blog`,
      name: `${site.name} - Articoli`,
      url: BLOG_URL,
      publisher: {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: site.name,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <SeoJsonLd data={schema} />
      <BlogIndexClient posts={posts} />
    </>
  );
}