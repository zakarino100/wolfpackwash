export type NavItem = {
  label: string;
  href: string;
  children?: NavItem[];
};

export const siteConfig = {
  name: "Wolf Pack Wash",
  domain: "https://wolfpackwashnc.com",
  phoneDisplay: "(984) 600-7038",
  phoneHref: "tel:+19846007038",
  primaryCta: {
    label: "Get Free Quote",
    href: "/contact",
  },
  secondaryCta: {
    label: "Call Now",
    href: "tel:+19846007038",
  },
  heroVideo: {
    src: "https://wolfpackwashnc.com/wp-content/uploads/2025/05/Scene-4-Crew-at-Work-Shot-5.mp4",
    mobileSrc: "https://wolfpackwashnc.com/wp-content/uploads/2025/05/Scene-4-Crew-at-Work-Shot-5.mp4",
    poster: "/images/hero-poster.webp",
  },
  nav: [
    { label: "Home", href: "/" },
    {
      label: "Services",
      href: "/services",
      children: [
        { label: "House Washing", href: "/house-washing" },
        { label: "Exterior Painting", href: "/exterior-painting" },
        { label: "Soft Washing", href: "/soft-washing" },
        { label: "Roof Washing", href: "/roof-washing" },
        { label: "Window Cleaning", href: "/window-cleaning" },
        { label: "Gutter Cleaning", href: "/gutter-cleaning" },
        { label: "Fence & Deck Cleaning", href: "/fence-deck-cleaning" },
        { label: "Concrete Pressure Washing", href: "/concrete-pressure-washing" },
        { label: "Driveway Pressure Washing", href: "/driveway-pressure-washing" },
        { label: "Deck Pressure Washing", href: "/deck-pressure-washing" },
        { label: "Fence Pressure Washing", href: "/fence-pressure-washing" },
        { label: "Sidewalk Pressure Washing", href: "/sidewalk-pressure-washing" },
        { label: "Holiday Lights", href: "/holiday-lights-installation" },
        { label: "Permanent Lighting", href: "/permanent-lighting" },
        { label: "House Cleaning", href: "/house-cleaning" },
        { label: "Interior Painting", href: "/interior-painting" },
        { label: "Staining", href: "/staining" },
        { label: "Junk Removal", href: "/junk-removal" },
        { label: "Window Replacement", href: "/window-replacement" },
      ],
    },
    { label: "Gallery", href: "/gallery" },
    { label: "Reviews", href: "/reviews" },
    { label: "About", href: "/about-us" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],
  serviceCards: [
    "House Washing",
    "Exterior Painting",
    "Roof Washing",
    "Window Cleaning",
    "Gutter Cleaning",
    "Fence & Deck Cleaning",
    "Concrete Cleaning",
    "Holiday Lights",
    "Permanent Lighting",
    "House Cleaning",
    "Interior Painting",
    "Staining",
    "Junk Removal",
    "Window Replacement",
  ],
} as const;
