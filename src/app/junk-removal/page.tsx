import type { Metadata } from "next";
import { InteriorServicePage } from "@/components/sections/interior-service-page";
import { heroImage, interiorGalleries, interiorPages } from "@/lib/site/interior-pages";

const page = interiorPages.junkRemoval;

export const metadata: Metadata = page.metadata;

export default function Page() {
  return <InteriorServicePage page={page} hero={heroImage(page.slug, "JUNK")} gallery={interiorGalleries["junk-removal"]} />;
}
