import type { Metadata } from "next";
import { buildMetadata } from "@/lib/site/seo";

// A private page reached from a text, not something people should find in search.
export const metadata: Metadata = buildMetadata({
  title: "Wolf Pack Wash | Share your feedback",
  description: "Wolf Pack Wash customer page.",
  path: "/feedback",
  noindex: true,
});

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
