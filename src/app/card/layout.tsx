import type { Metadata } from "next";
import { buildMetadata } from "@/lib/site/seo";

export const metadata: Metadata = buildMetadata({
  title: "Wolf Pack Wash | Free Quote",
  description: "Request your free Wolf Pack Wash quote. Exterior cleaning and lighting across Raleigh, Cary, Apex and Holly Springs.",
  path: "/card",
  noindex: true,
});

export default function CardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
