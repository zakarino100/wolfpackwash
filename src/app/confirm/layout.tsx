import type { Metadata } from "next";
import { buildMetadata } from "@/lib/site/seo";

// A private page reached from a text, not something people should find in search.
export const metadata: Metadata = buildMetadata({
  title: "Wolf Pack Wash | Confirm your service",
  description: "Wolf Pack Wash customer page.",
  path: "/confirm",
  noindex: true,
});

export default function ConfirmLayout({ children }: { children: React.ReactNode }) {
  return children;
}
