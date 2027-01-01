import type { Metadata } from "next";
import { buildMetadata } from "@/lib/site/seo";

/**
 * Content for the five interior and add-on service pages.
 * Source: "Wolf Pack Wash new service pages: copy, SEO and image plan".
 * Site rule: no prices, dollar amounts or ad deals on any page. Every page leads to a request.
 */

export type ServiceCard = { title: string; body: string; badge?: string };
export type RelatedLink = { label: string; href: string };

export type InteriorServicePage = {
  slug: string;
  service: string;
  metadata: Metadata;
  eyebrow: string;
  title: string;
  subhead: string;
  offerLine: string;
  ctaLabel: string;
  extraField: { label: string; name: string; options: string[] };
  offerStack: { heading: string; items: string[] };
  cards?: { heading: string; note?: string; items: ServiceCard[] };
  checklist?: { heading: string; items: string[] };
  bundle?: { heading: string; body: string; link?: RelatedLink };
  guarantee: string;
  why: string[];
  steps: { title: string; body: string; image: string }[];
  urgency: string;
  faqs: { q: string; a: string }[];
  closing: string;
  thankYou: string;
  related: RelatedLink[];
};

// Photos are stored as WebP; names keep the .png form used in the image plan.
/** Shared urgency line: no prices, offers or deadlines. */
const URGENCY = "Our calendar fills up in busy season. Send your request now and we'll reply the same day with the next open date.";

const img = (slug: string, file: string) => `/images/services/${slug}/${file.replace(/\.png$/, ".webp")}`;

const gallery = (slug: string, prefix: string, alts: string[]) =>
  alts.map((alt, i) => ({ src: img(slug, `${prefix}-GAL-${i + 1}.png`), alt }));

export const defaultThankYou =
  "You're on the schedule list. We'll text you shortly to confirm your walkthrough time.";

export const timingOptions = ["This week", "Next week", "Just pricing for now"];

export const interiorPages = {
  houseCleaning: {
    slug: "house-cleaning",
    service: "House Cleaning",
    metadata: buildMetadata({
      title: "Deep House Cleaning in Raleigh, Cary & Apex",
      description:
        "Deep house cleaning in Raleigh, Cary, Apex and Holly Springs. Move-out cleans and add-ons, and you don't pay until you're happy. Request a free quote.",
      path: "/house-cleaning",
      keywords: [
        "house cleaning Raleigh NC", "deep cleaning Raleigh", "move out cleaning Raleigh",
        "house cleaning Cary NC", "deep cleaning Apex NC", "house cleaners Holly Springs NC",
        "apartment move out cleaning Raleigh",
      ],
    }),
    eyebrow: "Interior House Cleaning",
    title: "Walk Into a Deep-Clean Home Without Lifting a Finger.",
    subhead:
      "Top to bottom, baseboards to ceiling fans, with a room-by-room checklist so nothing gets skipped.",
    offerLine: "Free quote, sent by text the same day. Limited cleaning spots each week.",
    ctaLabel: "Book My Free Walkthrough",
    extraField: {
      label: "Home size",
      name: "homeSize",
      options: ["Up to 2,000 sq ft", "2,000 to 3,000 sq ft", "3,000 to 4,000 sq ft", "4,000 to 5,000 sq ft", "Over 5,000 sq ft"],
    },
    checklist: {
      heading: "Every room, top to bottom",
      items: [
        "High and low dusting: ceiling fans, vents and light fixtures.",
        "Baseboards, door frames and light switches.",
        "Kitchen counters, sink and the outside of every appliance.",
        "Inside the microwave.",
        "Bathrooms top to bottom.",
        "Vacuum and mop throughout.",
      ],
    },
    cards: {
      heading: "Go deeper when you need it",
      note: "Tell us which level you want when we send your quote, or decide at your walkthrough.",
      items: [
        { title: "Deep Clean", body: "Everything in the room-by-room list above." },
        { title: "Premium Deep Clean", body: "Everything in Deep Clean, plus inside the oven and inside the fridge." },
        {
          title: "Extreme Deep Clean",
          body: "Everything in Premium, plus inside all cabinets and drawers, interior windows, blinds and spot-cleaning walls.",
          badge: "Most complete",
        },
      ],
    },
    offerStack: {
      heading: "Add only what you need",
      items: [
        "Inside oven", "Inside fridge", "Inside cabinets and drawers", "Interior windows",
        "Blinds", "Laundry: wash, dry and fold", "Dishes: wash and put away", "Garage sweep and tidy",
      ],
    },
    bundle: {
      heading: "Moving out? Get your deposit back.",
      body:
        "Empty-home deep clean with inside the fridge, oven and cabinets included. Add junk removal the same week and leave the keys with nothing left behind.",
      link: { label: "See junk removal", href: "/junk-removal" },
    },
    guarantee:
      "You don't pay anything until you're completely happy and satisfied. If a spot was missed, we make it right before you pay.",
    why: [
      "A clear quote before we start, so there are no surprises when we finish.",
      "A checklist for every room, so nothing gets skipped.",
      "Licensed and insured, with one point of contact from booking to final walkthrough.",
      "One company for the inside and outside of your home: add windows, gutters or a house wash in the same week.",
    ],
    steps: [
      { title: "Tell us about your home", body: "We text you your quote and the first open days.", image: img("house-cleaning", "CLEAN-STEP-1.png") },
      { title: "We deep clean every room", body: "Checklist in hand, top to bottom, with your add-ons.", image: img("house-cleaning", "CLEAN-STEP-2.png") },
      { title: "You walk through first", body: "You check every room, and you pay only once you're happy.", image: img("house-cleaning", "CLEAN-STEP-3.png") },
    ],
    urgency: URGENCY,
    faqs: [
      { q: "Do I need to be home?", a: "No. Many homeowners leave a code or key. We text before we arrive and when we finish." },
      { q: "Do you bring supplies?", a: "Yes, all supplies and equipment. Tell us if you prefer a product you already use." },
      { q: "How long does a deep clean take?", a: "Most homes take most of the day for a full deep clean. We give you a time window when you book." },
      { q: "Do you offer recurring cleaning?", a: "Yes. After the first deep clean, ask about a weekly, every-2-weeks or monthly schedule." },
      { q: "What areas do you serve?", a: "Raleigh, Cary, Apex, Holly Springs and the rest of Wake County." },
    ],
    closing: "Ready for a home that feels brand new?",
    thankYou: "You're on the schedule list. We'll text you your quote and the first open dates.",
    related: [
      { label: "Junk Removal", href: "/junk-removal" },
      { label: "Window Cleaning", href: "/window-cleaning" },
      { label: "Gutter Cleaning", href: "/gutter-cleaning" },
    ],
  },
  interiorPainting: {
    slug: "interior-painting",
    service: "Interior Painting",
    metadata: buildMetadata({
      title: "Interior Painting in Raleigh, Cary & Apex",
      description:
        "Interior painters in Raleigh, Cary, Apex and Holly Springs. Accent walls and bathrooms in one day, plus full rooms and whole homes. Free color walkthrough.",
      path: "/interior-painting",
      keywords: [
        "interior painters Raleigh NC", "interior painting Cary NC", "accent wall painting Raleigh",
        "bathroom painting Raleigh", "interior house painters Apex NC", "trim and door painting Holly Springs",
      ],
    }),
    eyebrow: "Interior Painting",
    title: "Fresh, Flawless Walls in One Day, Without Moving a Thing Yourself.",
    subhead:
      "Accent walls, bathrooms, full rooms and whole homes. We move the furniture, protect the floors, paint, and put everything back.",
    offerLine: "Accent walls and bathrooms done in one day. Free in-home color walkthrough.",
    ctaLabel: "Book My Free Walkthrough",
    extraField: {
      label: "What are we painting?",
      name: "paintScope",
      options: ["Accent wall", "Bathroom", "One room", "Several rooms", "Whole home", "Trim, doors or ceilings"],
    },
    offerStack: {
      heading: "Everything that comes with your new wall",
      items: [
        "Free in-home color walkthrough, so you see the shade on your wall before we start.",
        "Furniture moved and put back, floors and trim fully covered.",
        "Patching of small nail holes and dings before paint.",
        "Two coats with sharp, clean lines at the ceiling and trim.",
        "Full cleanup, so the room is ready to use that night.",
        "Pay only when you're happy with the finished wall.",
      ],
    },
    cards: {
      heading: "Start with one wall, or do the whole house",
      items: [
        { title: "Accent wall or bathroom", body: "Done in one day." },
        { title: "One full room", body: "Walls, quoted at your walkthrough." },
        { title: "Whole home or several rooms", body: "Walls, trim, doors and ceilings, quoted at your walkthrough." },
      ],
    },
    guarantee: "You don't pay anything until you're completely happy and satisfied with every wall.",
    why: [
      "One-day accent walls and bathrooms, so your home isn't torn up for a week.",
      "Prep done right: patching, taping and covering before a drop of paint.",
      "Clean lines and two full coats, not one thin coat.",
      "We paint exteriors too, so one company can refresh the whole house.",
    ],
    steps: [
      { title: "Free color walkthrough", body: "We look at the room, help you pick the color and give you your quote on the spot.", image: img("interior-painting", "PAINT-STEP-1.png") },
      { title: "We prep and paint", body: "Furniture moved, floors covered, holes patched, two coats.", image: img("interior-painting", "PAINT-STEP-2.png") },
      { title: "You walk through first", body: "We put the room back together and you pay once you're happy.", image: img("interior-painting", "PAINT-STEP-3.png") },
    ],
    urgency: URGENCY,
    faqs: [
      { q: "How long does it take?", a: "An accent wall or a bathroom is done in one day. Full rooms and whole homes get a timeline at the walkthrough." },
      { q: "Can I use my own paint?", a: "Yes, or we can supply it. We'll cover both options at your walkthrough." },
      { q: "Do you help pick colors?", a: "Yes, the color walkthrough is free and we bring samples." },
      { q: "Do I need to move furniture?", a: "No. We move it, cover it and put it back." },
      { q: "Do you paint ceilings, trim and doors?", a: "Yes, and they can be added to any room at your walkthrough." },
    ],
    closing: "Ready for walls you love walking past?",
    thankYou: defaultThankYou,
    related: [
      { label: "Exterior Painting", href: "/exterior-painting" },
      { label: "Staining", href: "/staining" },
      { label: "House Cleaning", href: "/house-cleaning" },
    ],
  },
  staining: {
    slug: "staining",
    service: "Staining",
    metadata: buildMetadata({
      title: "Deck, Fence & Door Staining in Raleigh NC",
      description:
        "Deck staining, fence staining and front door refinishing in Raleigh, Cary, Apex and Holly Springs. Cleaned, prepped and stained in one booking.",
      path: "/staining",
      keywords: [
        "deck staining Raleigh NC", "fence staining Raleigh", "front door refinishing Raleigh",
        "wood door staining Cary NC", "deck sealing Apex NC", "fence staining Holly Springs",
      ],
    }),
    eyebrow: "Staining & Wood Refinishing",
    title: "Bring Your Deck, Fence and Front Door Back to Rich, Like-New Wood.",
    subhead:
      "Gray, faded and peeling wood cleaned, prepped and stained to last through Carolina sun and rain.",
    offerLine: "Free in-home walkthrough with stain samples on your own wood.",
    ctaLabel: "Book My Free Walkthrough",
    extraField: {
      label: "What are we staining?",
      name: "stainScope",
      options: ["Front door", "Deck", "Fence", "More than one"],
    },
    cards: {
      heading: "Pick your project",
      items: [
        { title: "Front door refresh", body: "Sanded, stained or painted, and sealed with a protective topcoat. Hardware removed and put back. Done in one visit." },
        { title: "Deck staining", body: "Soft-wash clean, dry time, sanding of rough boards, two coats of penetrating stain, railings included." },
        { title: "Fence staining", body: "Clean, dry, then stain both sides or the street side only." },
      ],
    },
    bundle: {
      heading: "Clean and stain in one booking.",
      body:
        "Wood has to be cleaned and fully dry before stain, so we schedule the wash and the stain as one project and you get one quote.",
      link: { label: "See fence & deck cleaning", href: "/fence-deck-cleaning" },
    },
    offerStack: {
      heading: "What comes with every deck and fence",
      items: [
        "Free in-home walkthrough with stain color samples on your actual wood.",
        "Cleaning included in your quote, not an extra visit.",
        "Plants, siding and patio covered before any stain goes on.",
        "Two coats on decks for even color and longer life.",
        "Pay only when you're happy with the finished wood.",
      ],
    },
    guarantee: "You don't pay anything until you're completely happy and satisfied.",
    why: [
      "Clean, dry, then stain, in the right order, so the stain soaks in instead of peeling.",
      "Stains picked for Carolina sun and humidity.",
      "Front door, deck and fence from one company, on one schedule.",
      "Licensed and insured, with the same crew standards as our house washing.",
    ],
    steps: [
      { title: "Free walkthrough", body: "We test stain colors on your wood and give you one quote.", image: img("staining", "STAIN-STEP-1.png") },
      { title: "We clean, prep and stain", body: "Wash, dry time, sanding, two coats.", image: img("staining", "STAIN-STEP-2.png") },
      { title: "You walk the finished wood", body: "You pay once you're happy.", image: img("staining", "STAIN-STEP-3.png") },
    ],
    urgency: URGENCY,
    faqs: [
      { q: "How long does stain last?", a: "Usually a few years on decks and longer on vertical fences, depending on sun and foot traffic. We tell you what to expect for your wood at the walkthrough." },
      { q: "Can you stain in winter?", a: "Only on dry days that are warm enough for the stain to cure. We schedule around the forecast." },
      { q: "Do you strip old stain?", a: "Yes, when the old coat is peeling we strip or sand it first. That's included in your quote." },
      { q: "Can I pick the color?", a: "Yes, we bring samples and test them on your wood." },
      { q: "Can I paint my front door instead?", a: "Yes. Front doors can be stained or painted, whichever suits your home." },
    ],
    closing: "Ready for wood that looks new again?",
    thankYou: defaultThankYou,
    related: [
      { label: "Fence & Deck Cleaning", href: "/fence-deck-cleaning" },
      { label: "Exterior Painting", href: "/exterior-painting" },
      { label: "Interior Painting", href: "/interior-painting" },
    ],
  },
  junkRemoval: {
    slug: "junk-removal",
    service: "Junk Removal",
    metadata: buildMetadata({
      title: "Junk Removal in Raleigh, Cary & Apex NC",
      description:
        "Junk removal in Raleigh, Cary, Apex and Holly Springs. Furniture, garage and move-out cleanouts, all lifting included, swept clean when we leave.",
      path: "/junk-removal",
      keywords: [
        "junk removal Raleigh NC", "junk hauling Cary NC", "furniture removal Raleigh",
        "garage cleanout Raleigh", "junk removal Apex NC", "appliance removal Holly Springs",
        "estate cleanout Wake County",
      ],
    }),
    eyebrow: "Junk Removal",
    title: "Point at It, and It's Gone. Your Space Back in One Visit.",
    subhead:
      "Furniture, appliances, garage piles and move-out leftovers. We lift it, load it, haul it and sweep up after.",
    offerLine: "Free photo quote. All lifting and haul-away included.",
    ctaLabel: "Get My Free Junk Quote",
    extraField: {
      label: "How much is going?",
      name: "junkSize",
      options: ["A single item", "A small pile", "A room or garage", "A whole home or estate"],
    },
    offerStack: {
      heading: "What's included",
      items: [
        "Free quote from a photo or a walkthrough, set before we lift anything.",
        "All lifting and loading from anywhere: garage, attic, basement, backyard.",
        "Swept clean when we leave.",
        "Items in good shape are donated where possible, and the rest recycled or disposed of properly.",
        "Pay only when the space is clear and you're happy.",
      ],
    },
    checklist: {
      heading: "What we take",
      items: [
        "Furniture and mattresses", "Appliances and electronics", "Yard debris",
        "Boxes and clutter", "Hot tubs and playsets", "Construction scraps",
      ],
    },
    bundle: {
      heading: "Moving out?",
      body: "Junk out Monday, deep clean Tuesday, keys back with nothing left behind.",
      link: { label: "See house cleaning", href: "/house-cleaning" },
    },
    guarantee: "You don't pay anything until you're completely happy and satisfied with the cleared space.",
    why: [
      "Your quote is set before we lift anything, so nothing changes on the driveway.",
      "We do all the heavy lifting. You just point.",
      "The same company can clean the house or wash the garage floor right after.",
      "Licensed and insured, and careful with your walls, floors and doorways.",
    ],
    steps: [
      { title: "Send a photo or book a walkthrough", body: "You get your quote before we come.", image: img("junk-removal", "JUNK-GAL-1.png") },
      { title: "We lift, load and haul", body: "Everything you point to, from anywhere on the property.", image: img("junk-removal", "JUNK-STEP-2.png") },
      { title: "We sweep up and you check", body: "You pay once the space is clear.", image: img("junk-removal", "JUNK-STEP-3.png") },
    ],
    urgency: URGENCY,
    faqs: [
      { q: "Do I need to be home?", a: "Not if the items are outside or in an open garage. We text photos when we're done." },
      { q: "How fast can you come?", a: "Often within the same week. Your quote shows the next open days." },
      { q: "Do you take single items?", a: "Yes, a single couch or appliance is fine." },
      { q: "Where does it go?", a: "Donation first, recycling second, disposal last." },
      { q: "Do you remove hot tubs, sheds or playsets?", a: "Yes, quoted at a walkthrough because they take extra time." },
      { q: "Is there anything you can't take?", a: "Paint cans, chemicals, fuel, tires and other hazardous materials." },
    ],
    closing: "Ready to get your space back?",
    thankYou: "Got it. We'll text you shortly with your quote and the next open pickup days.",
    related: [
      { label: "House Cleaning", href: "/house-cleaning" },
      { label: "Concrete Cleaning", href: "/concrete-pressure-washing" },
      { label: "Gutter Cleaning", href: "/gutter-cleaning" },
    ],
  },
  windowReplacement: {
    slug: "window-replacement",
    service: "Window Replacement",
    metadata: buildMetadata({
      title: "Window Replacement in Raleigh, Cary & Apex",
      description:
        "Replacement windows installed in Raleigh, Cary, Apex and Holly Springs. A free in-home draft check and a written quote before you commit.",
      path: "/window-replacement",
      keywords: [
        "window replacement Raleigh NC", "replacement windows Cary NC", "energy efficient windows Raleigh",
        "vinyl window installation Apex NC", "window installers Holly Springs", "drafty windows Raleigh",
      ],
    }),
    eyebrow: "Window Replacement",
    title: "Feel That Draft? That's Your Money Leaking Out.",
    subhead:
      "New energy-efficient windows that seal out drafts, quiet the street and help with heating and cooling bills, installed by a local team.",
    offerLine: "Free in-home draft check. A written quote before you commit.",
    ctaLabel: "Book My Free Draft Check",
    extraField: {
      label: "How many windows?",
      name: "windowCount",
      options: ["1 to 4", "5 to 9", "10 or more", "Not sure yet"],
    },
    offerStack: {
      heading: "What your free draft check includes",
      items: [
        "A room-by-room check of every window for drafts, fogging, rot and sticking sashes.",
        "A clear list of which windows need replacing now and which can wait, so you don't replace more than you need.",
        "Style and color options brought to your home, so you see them against your trim.",
        "A written quote for each window, with no pressure to sign that day.",
        "Pay only when you're happy with the finished windows.",
      ],
    },
    checklist: {
      heading: "Signs it's time",
      items: [
        "Drafts or cold spots near the glass", "Fog or moisture between the panes", "Windows that stick or won't lock",
        "Soft or rotting frames", "Rising energy bills", "Outside noise coming through",
      ],
    },
    guarantee: "You don't pay anything until you're completely happy and satisfied with your new windows.",
    why: [
      "A straight answer on which windows really need replacing.",
      "A written quote before anything is ordered.",
      "Clean install with old windows hauled away and the area vacuumed.",
      "The same company cleans your windows, gutters and siding for years after.",
    ],
    steps: [
      { title: "Free in-home draft check", body: "About 30 to 45 minutes, with your written quote.", image: img("window-replacement", "WIN-STEP-1.png") },
      { title: "We order and install", body: "Measured to fit, old windows removed and hauled away.", image: img("window-replacement", "WIN-STEP-2.png") },
      { title: "You check every window", body: "Open, close, lock. You pay once you're happy.", image: img("window-replacement", "WIN-STEP-3.png") },
    ],
    urgency: URGENCY,
    faqs: [
      { q: "How much do replacement windows cost?", a: "It depends on size, style and how many windows. You get a written quote at the free draft check." },
      { q: "Do I have to replace every window?", a: "No. We show you which ones need it now and which can wait." },
      { q: "How long does install take?", a: "We give you the install date and how long it takes when you order." },
      { q: "Will new windows lower my energy bill?", a: "Sealing out drafts usually helps heating and cooling costs. How much depends on your home and your old windows." },
      { q: "Do you remove the old windows?", a: "Yes, removal, haul-away and cleanup are included." },
    ],
    closing: "Ready to stop paying for the draft?",
    thankYou: defaultThankYou,
    related: [
      { label: "Window Cleaning", href: "/window-cleaning" },
      { label: "House Washing", href: "/house-washing" },
      { label: "Gutter Cleaning", href: "/gutter-cleaning" },
    ],
  },
} satisfies Record<string, InteriorServicePage>;

export const interiorGalleries = {
  "house-cleaning": gallery("house-cleaning", "CLEAN", [
    "Freshly deep cleaned primary bathroom in a Raleigh NC home",
    "Spotless range and backsplash after a deep clean in Cary NC",
    "Inside of a cleaned refrigerator, Apex NC deep clean",
    "Freshly cleaned bedroom, Holly Springs NC",
    "Dust-free baseboards after a deep clean, Wake County NC",
    "Move-out clean of an empty living room in Raleigh NC",
  ]),
  "interior-painting": gallery("interior-painting", "PAINT", [
    "Bathroom repainted soft blue-green in Raleigh NC",
    "Sage green bedroom accent wall, Cary NC",
    "Forest green dining room accent wall, Apex NC",
    "Clean paint line where a charcoal wall meets white trim",
    "Whole main floor repainted warm white, Holly Springs NC",
    "Terracotta home office accent wall, Wake County NC",
  ]),
  staining: gallery("staining", "STAIN", [
    "Front door refinished in deep walnut stain, Raleigh NC",
    "Privacy fence stained cedar, Cary NC",
    "Freshly stained deck boards with water beading",
    "Double front door refinished in honey oak, Apex NC",
    "Deck stairs and railing stained dark brown, Holly Springs NC",
    "Weathered fence next to a freshly stained section",
  ]),
  // The first photo is a "before" garage, so it's used as step 1 ("send a photo") and left
  // out of the results gallery.
  "junk-removal": gallery("junk-removal", "JUNK", [
    "Cluttered garage before a junk removal in Raleigh NC",
    "A garage emptied and swept clean",
    "Attic room after a cleanout, Cary NC",
    "Backyard cleared of debris, Apex NC",
    "Spare bedroom after an estate cleanout, Holly Springs NC",
    "Box truck loaded with furniture for haul-away",
  ]).slice(1),
  "window-replacement": gallery("window-replacement", "WIN", [
    "Brick home with all-new white vinyl windows, Raleigh NC",
    "Old wood window with fogged glass before replacement",
    "Kitchen picture window over the sink, Cary NC",
    "Bedroom with new black-frame casement windows, Apex NC",
    "Close-up of a new window latch and seal",
    "Sunroom with new energy-efficient windows, Holly Springs NC",
  ]),
} as const;

export const heroImage = (slug: string, prefix: string) => ({
  desktop: img(slug, `${prefix}-HERO.png`),
  mobile: img(slug, `${prefix}-HERO-mobile.png`),
});
