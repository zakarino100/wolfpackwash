import type { Metadata } from "next";
import { InteriorServicePage } from "@/components/sections/interior-service-page";
import { heroImage, interiorGalleries, interiorPages } from "@/lib/site/interior-pages";

const page = interiorPages.interiorPainting;

export const metadata: Metadata = page.metadata;

export default function Page() {
  return <InteriorServicePage page={page} hero={heroImage(page.slug, "PAINT")} gallery={interiorGalleries["interior-painting"]} />;
}
