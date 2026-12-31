import type { Metadata } from "next";
import { PageBuilder } from "@/components/ui/page-builder";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <PageBuilder
      eyebrow="Page not found"
      title="That page isn't here, but we can still help."
      description="The link may be old or mistyped. Pick a service below, or request your free quote and we'll get back to you the same day."
      sourcePage="/not-found"
      bullets={[
        "Browse every service from the Services page.",
        "See real results on our Gallery and Reviews pages.",
        "Request your free quote, or call (984) 600-7038.",
      ]}
    />
  );
}
