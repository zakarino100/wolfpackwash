import type { Metadata } from "next";
import { InteriorServicePage } from "@/components/sections/interior-service-page";
import { heroImage, interiorGalleries, interiorPages } from "@/lib/site/interior-pages";

const page = interiorPages.houseCleaning;

export const metadata: Metadata = page.metadata;

export default function Page() {
  return <InteriorServicePage page={page} hero={heroImage(page.slug, "CLEAN")} gallery={interiorGalleries["house-cleaning"]} />;
}
