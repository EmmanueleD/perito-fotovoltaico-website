import type { Metadata, Viewport } from "next";
import { getSiteSettings, getTheme } from "@/lib/editorial/loaders";
import { themeVariables } from "@/lib/editorial/model";
import { SiteProvider } from "@/components/editorial/SiteContext";
import Footer from "@/components/Footer";
import type { CSSProperties } from "react";
import Header from "@/components/Header";
import CookieBanner from "@/components/CookieBanner";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://www.studiofulminis.it";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: site.seoTitle,
    description: site.seoDescription,
    robots: "index, follow",
    openGraph: {
      title: site.seoTitle,
      description: site.seoDescription,
      images: site.shareImage ? [site.shareImage] : [],
    },
    icons: { icon: "/images/favicon-32x32.png" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e40af",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = await getSiteSettings();
  const variables = themeVariables(await getTheme());
  return (
    <html lang="it">
      <body className="antialiased" style={variables as CSSProperties}>
        <SiteProvider site={site}>
          <Header />
          <div className="pt-16 md:pt-20">{children}</div>
          <Footer />
          <CookieBanner />
        </SiteProvider>
      </body>
    </html>
  );
}
