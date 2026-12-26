import type { Metadata } from "next";
import { pageSeo } from "@/lib/site/page-seo";

export const metadata: Metadata = pageSeo.reviews;

export default function ReviewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
