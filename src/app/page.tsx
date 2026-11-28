import TinaProvider from "@/components/TinaProvider";
import { getHomepageContent } from "@/lib/content";
export default async function Home() {
  const homepage = await getHomepageContent();
  return <TinaProvider data={{ homepage }} />;
}
