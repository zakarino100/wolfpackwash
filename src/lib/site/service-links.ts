/**
 * Per-page service data for the shared conversion blocks:
 * - formService: the option the quick request form preselects (must match lead-form-options)
 * - related: other service pages linked from inside the page
 */

export type ServiceLink = { href: string; label: string; blurb: string };

const links: Record<string, ServiceLink> = {
  "/house-washing": { href: "/house-washing", label: "House Washing", blurb: "Soft wash siding, brick and trim without high pressure." },
  "/soft-washing": { href: "/soft-washing", label: "Soft Washing", blurb: "Low-pressure cleaning that treats algae and mildew at the root." },
  "/roof-washing": { href: "/roof-washing", label: "Roof Washing", blurb: "Remove black streaks and growth from shingles safely." },
  "/window-cleaning": { href: "/window-cleaning", label: "Window Cleaning", blurb: "Streak-free glass, frames, tracks and sills, inside and out." },
  "/gutter-cleaning": { href: "/gutter-cleaning", label: "Gutter Cleaning", blurb: "Clear leaves and debris so water drains away from your home." },
  "/concrete-pressure-washing": { href: "/concrete-pressure-washing", label: "Concrete Cleaning", blurb: "Lift dirt, mildew and stains from patios and slabs." },
  "/driveway-pressure-washing": { href: "/driveway-pressure-washing", label: "Driveway Cleaning", blurb: "Bring your driveway back to a clean, even finish." },
  "/sidewalk-pressure-washing": { href: "/sidewalk-pressure-washing", label: "Sidewalk Cleaning", blurb: "Clean walkways that make the front of your home pop." },
  "/deck-pressure-washing": { href: "/deck-pressure-washing", label: "Deck Cleaning", blurb: "Wash away grime and mildew before you stain or seal." },
  "/fence-pressure-washing": { href: "/fence-pressure-washing", label: "Fence Cleaning", blurb: "Remove green growth and built-up grime from fences." },
  "/fence-deck-cleaning": { href: "/fence-deck-cleaning", label: "Fence & Deck Cleaning", blurb: "Clean wood and vinyl fences and decks in one visit." },
  "/exterior-painting": { href: "/exterior-painting", label: "Exterior Painting", blurb: "Fresh paint for siding, trim and doors." },
  "/holiday-lights-installation": { href: "/holiday-lights-installation", label: "Holiday Lights", blurb: "Custom holiday lighting, installed and taken down for you." },
  "/permanent-lighting": { href: "/permanent-lighting", label: "Permanent Lighting", blurb: "Year-round lights you control from your phone." },
  "/maintenance-plan": { href: "/maintenance-plan", label: "Exterior Care Plan", blurb: "Keep your home clean all year on a set schedule." },
  "/house-cleaning": { href: "/house-cleaning", label: "House Cleaning", blurb: "Interior cleaning for kitchens, baths and living spaces." },
  "/interior-painting": { href: "/interior-painting", label: "Interior Painting", blurb: "Rooms, ceilings, trim and doors painted cleanly." },
  "/staining": { href: "/staining", label: "Staining", blurb: "Stain and seal decks, fences and doors." },
  "/junk-removal": { href: "/junk-removal", label: "Junk Removal", blurb: "We haul away furniture, clutter and yard debris." },
  "/window-replacement": { href: "/window-replacement", label: "Window Replacement", blurb: "New, energy-efficient windows for your home." },
};

const relatedPaths: Record<string, string[]> = {
  "/house-washing": ["/window-cleaning", "/gutter-cleaning", "/roof-washing"],
  "/soft-washing": ["/house-washing", "/roof-washing", "/fence-deck-cleaning"],
  "/roof-washing": ["/house-washing", "/gutter-cleaning", "/soft-washing"],
  "/window-cleaning": ["/house-washing", "/gutter-cleaning", "/window-replacement"],
  "/gutter-cleaning": ["/roof-washing", "/house-washing", "/window-cleaning"],
  "/concrete-pressure-washing": ["/driveway-pressure-washing", "/sidewalk-pressure-washing", "/house-washing"],
  "/driveway-pressure-washing": ["/sidewalk-pressure-washing", "/concrete-pressure-washing", "/house-washing"],
  "/sidewalk-pressure-washing": ["/driveway-pressure-washing", "/concrete-pressure-washing", "/house-washing"],
  "/deck-pressure-washing": ["/staining", "/fence-pressure-washing", "/concrete-pressure-washing"],
  "/fence-pressure-washing": ["/staining", "/deck-pressure-washing", "/house-washing"],
  "/fence-deck-cleaning": ["/staining", "/house-washing", "/concrete-pressure-washing"],
  "/exterior-painting": ["/house-washing", "/interior-painting", "/staining"],
  "/holiday-lights-installation": ["/permanent-lighting", "/gutter-cleaning", "/house-washing"],
  "/permanent-lighting": ["/holiday-lights-installation", "/house-washing", "/gutter-cleaning"],
  "/maintenance-plan": ["/house-washing", "/window-cleaning", "/gutter-cleaning"],
  "/house-cleaning": ["/window-cleaning", "/junk-removal", "/interior-painting"],
  "/interior-painting": ["/exterior-painting", "/house-cleaning", "/staining"],
  "/staining": ["/fence-deck-cleaning", "/deck-pressure-washing", "/exterior-painting"],
  "/junk-removal": ["/house-cleaning", "/gutter-cleaning", "/interior-painting"],
  "/window-replacement": ["/window-cleaning", "/exterior-painting", "/house-washing"],
};

const formServiceByPath: Record<string, string> = {
  "/house-washing": "House Washing",
  "/soft-washing": "House Washing",
  "/roof-washing": "House Washing",
  "/window-cleaning": "Window Cleaning",
  "/gutter-cleaning": "Gutter Cleaning",
  "/concrete-pressure-washing": "Concrete Cleaning",
  "/driveway-pressure-washing": "Driveway Cleaning",
  "/sidewalk-pressure-washing": "Sidewalk Cleaning",
  "/deck-pressure-washing": "Deck Cleaning",
  "/fence-pressure-washing": "Fence Cleaning",
  "/fence-deck-cleaning": "Deck Cleaning",
  "/exterior-painting": "Exterior Painting",
  "/holiday-lights-installation": "Holiday Lights",
  "/permanent-lighting": "Permanent Lighting",
  "/maintenance-plan": "Exterior Care Plan",
  "/house-cleaning": "House Cleaning",
  "/interior-painting": "Interior Painting",
  "/staining": "Staining",
  "/junk-removal": "Junk Removal",
  "/window-replacement": "Window Replacement",
};

export function relatedServices(path: string): ServiceLink[] {
  return (relatedPaths[path] ?? []).map((p) => links[p]).filter(Boolean);
}

export function formServiceFor(path: string): string {
  return formServiceByPath[path] ?? "";
}

export function isServicePath(path: string): boolean {
  return path in relatedPaths;
}
