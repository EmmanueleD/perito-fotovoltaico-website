"use client";
import { createContext, useContext } from "react";
import type { SiteSettings } from "../../lib/editorial/model";
const SiteContext = createContext<SiteSettings | null>(null);
export function SiteProvider({
  site,
  children,
}: {
  site: SiteSettings;
  children: React.ReactNode;
}) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}
export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("Site settings provider is required");
  return site;
}
