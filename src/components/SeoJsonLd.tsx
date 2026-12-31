import type { getSiteSettings } from "@/lib/editorial/loaders";
import type { getBlogPostBySlug } from "@/lib/content";

type Site = Awaited<ReturnType<typeof getSiteSettings>>;
type Post = Awaited<ReturnType<typeof getBlogPostBySlug>>;

export const SITE_URL = "https://www.studiofulminis.it";

const ROOT = `${SITE_URL}/`;
const ORG_ID = `${ROOT}#organization`;
const PERSON_ID = `${ROOT}#danilo-fulminis`;
const WEBSITE_ID = `${ROOT}#website`;

export function serviceUrl(slug: string): string {
  return `${SITE_URL}/${encodeURIComponent(slug)}/`;
}

export function blogPostUrl(slug: string): string {
  return `${SITE_URL}/blog/${encodeURIComponent(slug)}/`;
}

function absoluteImage(value?: string | null) {
  if (!value) return undefined;

  try {
    const url = new URL(value, ROOT);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return undefined;
    }

    return url.href;
  } catch {
    return undefined;
  }
}

function organization(site: Site) {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.name,
    url: ROOT,
    logo: absoluteImage(site.logo),
    description: site.seoDescription,
    email: site.email,
    telephone: site.phone,
    address: site.address,
  };
}

export function homepageSchema(site: Site) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization(site),
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Danilo Fulminis",
        url: `${ROOT}#chi-sono`,
        worksFor: {
          "@id": ORG_ID,
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: ROOT,
        name: site.name,
        inLanguage: "it-IT",
        publisher: {
          "@id": ORG_ID,
        },
      },
    ],
  };
}

export function editorialSchema(
  site: Site,
  slug: string,
  title: string,
  description?: string | null
) {
  const url = serviceUrl(slug);

  const isService =
    [
      "progettazione-impianti-elettrici",
      "progettazione-impianti-termotecnici",
      "ufficio-tecnico-esterno-installatori",
      "efficienza-energetica-industriale",
      "progettazione-impianti-fotovoltaici",
      "progettazione-cabine-mt-bt",
      "classificazione-atex",
    ].includes(slug);

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description: description || undefined,
    inLanguage: "it-IT",
    isPartOf: {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: ROOT,
      name: site.name,
    },
    publisher: organization(site),
    mainEntity: isService
      ? {
          "@type": "Service",
          "@id": `${url}#service`,
          name: title,
          description: description || undefined,
          url,
          provider: {
            "@id": ORG_ID,
          },
        }
      : undefined,
  };
}

export function articleSchema(
  site: Site,
  post: Post
) {
  const url = blogPostUrl(post.slug);

  const datePublished =
    post.date && !Number.isNaN(Date.parse(post.date))
      ? post.date
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt || undefined,
    url,
    image: absoluteImage(post.coverImage),
    datePublished,
    publisher: organization(site),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: post.tags,
    inLanguage: "it-IT",
    isPartOf: {
      "@type": "Blog",
      "@id": `${SITE_URL}/blog/#blog`,
      url: `${SITE_URL}/blog/`,
      name: `${site.name} - Articoli`,
    },
  };
}

export default function SeoJsonLd({
  data,
}: {
  data: object;
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}