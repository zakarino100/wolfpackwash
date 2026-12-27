/**
 * Extra content for each service page: a local H1, a short intro, what's included,
 * signs it's time, what goes into a quote (no prices), and local FAQs.
 * Site rules: no prices, no ad offers, no personal names, no invented facts or numbers.
 */

export type ServiceDetail = {
  /** Local, keyword H1 shown above the big headline. */
  h1: string;
  intro: string[];
  included: { title: string; body: string }[];
  signs: string[];
  factors: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
  /** CSS object-position for the hero photo. */
  heroPosition?: string;
};

export const SERVICE_AREAS = [
  { name: "Raleigh", href: "/raleigh" },
  { name: "Cary" },
  { name: "Apex" },
  { name: "Holly Springs" },
  { name: "Morrisville" },
  { name: "Fuquay-Varina" },
  { name: "Garner" },
  { name: "Wake Forest" },
] as const;

const recurringFaq = (service: string, often: string) => ({
  q: `Can I put ${service.toLowerCase()} on a recurring schedule?`,
  a: `Yes. When you request a quote, choose recurring service and pick how often you want ${service.toLowerCase()} done. ${often}`,
});

export const serviceDetails: Record<string, ServiceDetail> = {
  "/house-washing": {
    h1: "House Washing in Raleigh, NC",
    intro: [
      "Pollen, humidity and shade give Triangle siding a green and gray film that keeps coming back. We soft wash it off with low pressure and cleaning solutions that treat the growth, not just the stain you can see.",
      "It works on vinyl, brick, stucco and wood, and it's safe for your plants because we wet them down before we start and rinse them after.",
    ],
    included: [
      { title: "Full exterior walk-around", body: "We look at your siding type and the problem spots before anything gets sprayed." },
      { title: "Plants protected", body: "Landscaping is wet down first and rinsed again at the end." },
      { title: "Siding, trim and soffits", body: "The whole house gets washed, not just the side facing the street." },
      { title: "Low-pressure soft wash", body: "No high-pressure blasting that can force water behind siding or strip paint." },
      { title: "Final rinse and check", body: "We rinse everything down and look it over with you before we leave." },
    ],
    signs: [
      "Green or gray film on the shady side of the house",
      "Black streaks or spots on siding, trim or soffits",
      "Yellow pollen that doesn't rinse off in the rain",
      "Dirt splash along the bottom few feet of the walls",
    ],
    factors: [
      { title: "Size and stories", body: "Square footage and how many stories the house has." },
      { title: "Siding type", body: "Vinyl, brick, stucco and wood each get the right mix." },
      { title: "How much growth", body: "A light pollen film takes less than years of algae." },
      { title: "What you bundle", body: "Windows, gutters or concrete in the same visit." },
    ],
    faqs: [
      { q: "Do you serve my part of the Triangle?", a: "We wash homes across Raleigh, Cary, Apex, Holly Springs, Morrisville, Fuquay-Varina, Garner and Wake Forest." },
      recurringFaq("House washing", "Most homes do well once a year, and shady homes often twice."),
    ],
    heroPosition: "center",
  },
  "/soft-washing": {
    h1: "Soft Washing in Raleigh, NC",
    intro: [
      "Soft washing cleans with low-pressure water and biodegradable solutions instead of a high-pressure blast. It treats algae, mold and mildew where they start, so the clean lasts longer.",
      "It's the right method for most siding, roofs and painted surfaces in the Triangle, where humidity keeps growth coming back.",
    ],
    included: [
      { title: "Surface check first", body: "We match the solution to siding, roof or wood before we start." },
      { title: "Plant protection", body: "Plants are pre-wet and rinsed after, so they're not harmed." },
      { title: "Treat, then rinse", body: "The solution works on the growth, then everything is rinsed clean." },
      { title: "Safe on paint and trim", body: "Low pressure won't strip paint or force water where it shouldn't go." },
    ],
    signs: [
      "Green growth that comes back after you hose it off",
      "Black streaks on the roof or siding",
      "Mildew on painted trim or shaded walls",
      "A wood fence or deck turning green",
    ],
    factors: [
      { title: "Surfaces", body: "House, roof, fence, deck or a mix of them." },
      { title: "Size and height", body: "Square footage, stories and how easy it is to reach." },
      { title: "Growth level", body: "How long the algae and mildew have been building up." },
      { title: "Bundled work", body: "Adding windows or gutters in the same visit." },
    ],
    faqs: [
      { q: "Is soft washing the same as pressure washing?", a: "No. Soft washing uses low pressure and cleaning solutions. Pressure washing uses high-pressure water, which we save for concrete and other hard surfaces." },
      recurringFaq("Soft washing", "Many homes repeat it once a year after pollen season."),
    ],
  },
  "/roof-washing": {
    h1: "Roof Washing in Raleigh, NC",
    intro: [
      "Those black streaks on Triangle roofs are algae, often the kind called Gloeocapsa magma, not just old shingles. We remove them with a soft wash, never a pressure washer on your roof.",
      "A clean roof changes how the whole house looks from the street, and it takes off the growth instead of just the stain.",
    ],
    included: [
      { title: "Roof check from the ground and the eaves", body: "We look at the shingles and the problem areas first." },
      { title: "Soft wash only", body: "Low pressure and cleaning solution, no blasting the shingles." },
      { title: "Landscaping protected", body: "Plants below are wet down before and rinsed after." },
      { title: "Gutters and siding rinsed", body: "Runoff is rinsed off the gutters and walls below." },
    ],
    signs: [
      "Black streaks running down the shingles",
      "Lichen spots on the roof",
      "One side of the roof darker than the other",
      "Stains showing up again after a few years",
    ],
    factors: [
      { title: "Roof size", body: "The area of the roof and how many sections it has." },
      { title: "Pitch and height", body: "How steep the roof is and how many stories." },
      { title: "Amount of growth", body: "Light streaking versus heavy growth or lichen." },
      { title: "Bundled work", body: "Adding a house wash or gutter cleaning the same day." },
    ],
    faqs: [
      { q: "Will roof washing damage my shingles?", a: "Not the way we do it. We use a soft wash, not high pressure, which is what can damage shingles." },
      recurringFaq("Roof washing", "Many homes only need it every few years, depending on shade."),
    ],
  },
  "/window-cleaning": {
    h1: "Window Cleaning in Raleigh, NC",
    intro: [
      "Spring pollen, hard-water spots and summer storms leave a film on Triangle windows that rain won't wash off. We clean the glass, frames, tracks and sills so it looks clean up close, not just from the driveway.",
      "We clean single-story and multi-story homes, inside and out, across Raleigh and the rest of the Triangle.",
    ],
    included: [
      { title: "Glass scrubbed pane by pane", body: "Pollen film and spots come off instead of getting smeared around." },
      { title: "Frames wiped", body: "The frames get cleaned along with the glass." },
      { title: "Tracks and sills cleared", body: "Dirt in the tracks and on the sills is cleaned out." },
      { title: "Inside, outside or both", body: "Book exterior only, or both sides for the brightest result." },
      { title: "Upper floors handled safely", body: "Our crew is set up to reach second-story windows without damage." },
    ],
    signs: [
      "A haze that shows up when the sun hits the glass",
      "Spots from sprinklers or rain splash",
      "Pollen film after spring",
      "Dirty tracks and sills you can't reach",
    ],
    factors: [
      { title: "Number of windows", body: "How many windows and how big they are." },
      { title: "Inside, outside or both", body: "Exterior only or both sides." },
      { title: "Stories", body: "Upper-floor windows take more setup." },
      { title: "Bundled work", body: "Adding a house wash first for a full exterior refresh." },
    ],
    faqs: [
      { q: "Do you clean windows in Cary and Apex too?", a: "Yes. We clean windows across Raleigh, Cary, Apex, Holly Springs, Morrisville, Fuquay-Varina, Garner and Wake Forest." },
      recurringFaq("Window cleaning", "Twice a year is common: after pollen season and before the holidays."),
    ],
  },
  "/gutter-cleaning": {
    heroPosition: "85% center",
    h1: "Gutter Cleaning in Raleigh, NC",
    intro: [
      "Triangle trees fill gutters twice a year: pollen and seeds in spring, and a heavy load of leaves in late fall when the oaks let go. When gutters clog, water spills over the edge onto siding, fascia and the ground at your foundation.",
      "We clear the gutters by hand and flush every downspout so the whole run is moving water again.",
    ],
    included: [
      { title: "Debris cleared by hand", body: "Leaves, twigs, seeds and shingle grit come out of every run." },
      { title: "Every downspout flushed", body: "We confirm water flows all the way through." },
      { title: "Trouble spots noted", body: "If we find a blockage or damage the flush doesn't clear, we tell you." },
      { title: "Cleanup after", body: "Debris is cleaned up, not left in your beds." },
    ],
    signs: [
      "Water pouring over the edge in rain",
      "Plants or seedlings growing out of the gutter",
      "Gutters sagging or pulling away",
      "Puddles or washed-out mulch along the foundation",
    ],
    factors: [
      { title: "Length of gutter", body: "How many feet of gutter the house has." },
      { title: "Stories and roof pitch", body: "Height and access change the setup." },
      { title: "How full they are", body: "A spring cleaning versus a packed fall cleaning." },
      { title: "Bundled work", body: "Adding a house wash or roof wash the same visit." },
    ],
    faqs: [
      { q: "When should I clean gutters in Raleigh?", a: "Most homes need it at least twice a year: late spring after pollen, and late fall after the leaves drop. Heavy tree cover can mean more." },
      recurringFaq("Gutter cleaning", "Twice a year is the usual schedule."),
    ],
  },
  "/concrete-pressure-washing": {
    h1: "Concrete Cleaning in Raleigh, NC",
    intro: [
      "Patios, slabs and walkways in the Triangle collect dirt, mildew and dark stains in the shade. We pressure wash them back to an even, clean finish.",
      "Clean concrete makes the whole property look kept up, and it pairs well with a house wash in the same visit.",
    ],
    included: [
      { title: "Surface pre-treat where needed", body: "Mildew and stubborn spots get treated before the wash." },
      { title: "Even, streak-free cleaning", body: "We clean the whole surface so it doesn't look striped." },
      { title: "Edges and corners", body: "The spots along walls and edges get cleaned too." },
      { title: "Rinse down", body: "Dirt and runoff are rinsed away when we finish." },
    ],
    signs: [
      "Dark or green patches in shady spots",
      "Slippery areas after rain",
      "Dirt and grime that doesn't rinse off",
      "Concrete that looks darker than it used to",
    ],
    factors: [
      { title: "Square footage", body: "How much concrete there is to clean." },
      { title: "Type of stains", body: "General dirt versus heavy mildew or rust spots." },
      { title: "Access", body: "How easy it is to reach and rinse." },
      { title: "Bundled work", body: "Adding the driveway, sidewalk or a house wash." },
    ],
    faqs: [
      recurringFaq("Concrete cleaning", "Many homes do it once a year."),
    ],
  },
  "/driveway-pressure-washing": {
    h1: "Driveway Cleaning in Raleigh, NC",
    intro: [
      "Your driveway is one of the first things people see. Tire marks, dirt and mildew build up fast in the Triangle humidity.",
      "We pressure wash it back to a clean, even finish so the front of your home looks sharp.",
    ],
    included: [
      { title: "Pre-treat stubborn spots", body: "Mildew and tough areas get treated before the wash." },
      { title: "Even surface cleaning", body: "No stripes or patchy areas left behind." },
      { title: "Edges along the lawn", body: "We clean right up to the edges." },
      { title: "Rinse and finish", body: "Dirt is rinsed away when we're done." },
    ],
    signs: [
      "Dark tire tracks and dirt lines",
      "Green or black patches in the shade",
      "The driveway looks dingy next to a clean house",
      "Slick spots after rain",
    ],
    factors: [
      { title: "Driveway size", body: "Length and width of the driveway." },
      { title: "Stains", body: "Everyday dirt versus heavy mildew or rust." },
      { title: "Spots", body: "Rust or other stubborn spots that need extra work." },
      { title: "Bundled work", body: "Adding walkways, the patio or a house wash." },
    ],
    faqs: [recurringFaq("Driveway cleaning", "Once a year keeps most driveways looking clean.")],
  },
  "/sidewalk-pressure-washing": {
    h1: "Sidewalk Cleaning in Raleigh, NC",
    intro: [
      "Walkways and sidewalks collect dirt, mildew and dark spots, especially under trees. Cleaning them brightens the whole entry to your home.",
      "We pressure wash them to an even finish, often in the same visit as the driveway.",
    ],
    included: [
      { title: "Pre-treat where needed", body: "Mildew spots are treated first." },
      { title: "Even cleaning", body: "The whole walkway, not just the worst spots." },
      { title: "Edges and steps", body: "Edges and front steps are cleaned too." },
      { title: "Rinse down", body: "Runoff is rinsed off when we finish." },
    ],
    signs: [
      "Green or black patches under trees",
      "Slippery spots after rain",
      "A walkway that looks darker than the driveway",
      "Dirt that doesn't rinse off",
    ],
    factors: [
      { title: "Length and width", body: "How much walkway there is." },
      { title: "Stains", body: "Light dirt or heavy mildew." },
      { title: "Steps and edges", body: "Front steps and borders add detail work." },
      { title: "Bundled work", body: "Adding the driveway or a house wash." },
    ],
    faqs: [recurringFaq("Sidewalk cleaning", "Once a year is common.")],
  },
  "/deck-pressure-washing": {
    h1: "Deck Cleaning in Raleigh, NC",
    intro: [
      "Decks in the Triangle turn green and gray from shade, pollen and moisture. We wash off the grime and mildew so the wood looks clean again.",
      "Cleaning is also the first step before staining or sealing, so the finish soaks in instead of peeling.",
    ],
    included: [
      { title: "Wood-safe cleaning", body: "The right pressure and solution for the boards." },
      { title: "Boards, rails and steps", body: "The whole deck, not just the floor." },
      { title: "Mildew treated", body: "Green growth is treated, not just rinsed." },
      { title: "Ready for stain", body: "A clean surface if you want it stained next." },
    ],
    signs: [
      "Green or black patches on the boards",
      "Gray, faded wood",
      "Slippery spots after rain",
      "Old stain flaking off",
    ],
    factors: [
      { title: "Deck size", body: "Square footage and levels." },
      { title: "Rails and stairs", body: "How many rails and steps there are." },
      { title: "Condition", body: "Light dirt or heavy mildew." },
      { title: "Staining after", body: "Adding staining once the wood dries." },
    ],
    faqs: [
      { q: "Can you stain my deck after cleaning it?", a: "Yes. We can clean, prep and stain the deck. See our staining page for how that works." },
      recurringFaq("Deck cleaning", "Many homes do it once a year."),
    ],
  },
  "/fence-pressure-washing": {
    h1: "Fence Cleaning in Raleigh, NC",
    intro: [
      "Fences in shady Triangle yards pick up green growth and grime on both sides. We clean them so they look new again.",
      "We clean wood and vinyl fences, and we can stain a wood fence afterward if you want it protected.",
    ],
    included: [
      { title: "Right method for the material", body: "Wood and vinyl are cleaned differently." },
      { title: "Growth treated", body: "Green and black growth is treated, not just rinsed." },
      { title: "Both sides if you want", body: "Clean the side you see, or both." },
      { title: "Plants protected", body: "Plants along the fence are rinsed before and after." },
    ],
    signs: [
      "Green or black growth on the boards",
      "A fence that looks dingy next to a clean house",
      "Mildew on vinyl panels",
      "Old stain fading or peeling",
    ],
    factors: [
      { title: "Length and height", body: "How many feet of fence and how tall." },
      { title: "Material", body: "Wood or vinyl." },
      { title: "Sides", body: "One side or both." },
      { title: "Staining after", body: "Adding stain to a wood fence." },
    ],
    faqs: [recurringFaq("Fence cleaning", "Every year or two keeps most fences clean.")],
  },
  "/fence-deck-cleaning": {
    h1: "Fence and Deck Cleaning in Raleigh, NC",
    intro: [
      "Clean the fence and the deck in one visit. Shade and moisture turn both green in the Triangle, and they look best when they're done together.",
      "We clean wood and vinyl and can stain the wood afterward.",
    ],
    included: [
      { title: "Both done in one visit", body: "One appointment for the fence and the deck." },
      { title: "Right method per surface", body: "Wood and vinyl each get the right approach." },
      { title: "Growth treated", body: "Mildew and algae are treated, then rinsed." },
      { title: "Ready for stain", body: "Clean wood that's ready if you want it stained." },
    ],
    signs: [
      "Green or gray boards on the deck",
      "Growth on the shady side of the fence",
      "Slippery deck boards",
      "Faded or flaking stain",
    ],
    factors: [
      { title: "Fence length and deck size", body: "How much of each there is." },
      { title: "Material", body: "Wood, vinyl or both." },
      { title: "Condition", body: "Light dirt or heavy growth." },
      { title: "Staining after", body: "Adding stain once the wood dries." },
    ],
    faqs: [recurringFaq("Fence and deck cleaning", "Once a year is common.")],
  },
  "/exterior-painting": {
    h1: "Exterior Painting in Raleigh, NC",
    intro: [
      "Fresh exterior paint changes how your home looks from the street. We repaint siding, trim, doors and shutters with the prep that makes paint last.",
      "Many homeowners pair painting with a house wash, since paint goes on best over a clean surface.",
    ],
    included: [
      { title: "Prep before paint", body: "Surfaces are cleaned and prepped so the paint holds." },
      { title: "Siding and trim", body: "Full repaints or just the trim." },
      { title: "Doors and shutters", body: "Front doors and shutters can be included." },
      { title: "Clean finish", body: "We clean up when the job is done." },
    ],
    signs: [
      "Peeling or flaking paint",
      "Faded color on the sunny side",
      "Bare wood showing on trim",
      "A color you're ready to change",
    ],
    factors: [
      { title: "Size of the home", body: "Square footage and stories." },
      { title: "What gets painted", body: "Siding, trim, doors, shutters or all of them." },
      { title: "Prep needed", body: "How much scraping and repair the surfaces need." },
      { title: "Bundled work", body: "Adding a house wash before painting." },
    ],
    faqs: [
      { q: "Do you wash the house before painting?", a: "Paint goes on best over a clean surface, so many homeowners book a house wash first. We can include it in your quote." },
    ],
  },
  "/holiday-lights-installation": {
    h1: "Holiday Light Installation in Raleigh, NC",
    intro: [
      "Get your home lit for the holidays without climbing a ladder. We design, install and take down your lights.",
      "Installs fill up fast in the fall, so booking early gives you the most choice of dates.",
    ],
    included: [
      { title: "Design with you", body: "Tell us what you want lit and we plan the layout." },
      { title: "Professional install", body: "Rooflines, trees and bushes, installed for you." },
      { title: "Takedown included", body: "We take the lights down at the end of the season." },
      { title: "Safe and clean", body: "No ladders for you and no tangled boxes." },
    ],
    signs: [
      "You'd rather not be on a ladder in November",
      "You want a cleaner, more even look than DIY",
      "You're short on time before the holidays",
      "You want the lights taken down for you too",
    ],
    factors: [
      { title: "What gets lit", body: "Rooflines, trees, bushes and walkways." },
      { title: "Size of the home", body: "Length of the rooflines and stories." },
      { title: "Style", body: "Warm white, color or a mix." },
      { title: "Timing", body: "Earlier bookings have more date choices." },
    ],
    faqs: [
      { q: "Do you take the lights down after the season?", a: "Yes. Takedown and removal is included." },
    ],
  },
  "/permanent-lighting": {
    h1: "Permanent Lighting in Raleigh, NC",
    intro: [
      "Permanent lighting stays on your home all year and runs from your phone. Warm white for everyday, colors for holidays and game days.",
      "No more putting lights up and taking them down every season.",
    ],
    included: [
      { title: "Layout planned with you", body: "We plan where the lights go on your home." },
      { title: "Professional install", body: "Mounted along the roofline for a clean look." },
      { title: "Phone control", body: "Change colors and schedules from your phone." },
      { title: "Year-round use", body: "Everyday white, holidays and special occasions." },
    ],
    signs: [
      "You're tired of hanging holiday lights every year",
      "You want lighting for every holiday, not just December",
      "You want a clean look with no visible cords",
      "You want to change colors from your phone",
    ],
    factors: [
      { title: "Roofline length", body: "How many feet of roofline get lights." },
      { title: "Stories", body: "Height and access for the install." },
      { title: "Layout", body: "Front only or more of the home." },
      { title: "Timing", body: "When you want it installed." },
    ],
    faqs: [
      { q: "Can I change the colors myself?", a: "Yes. You run every color and schedule from your phone." },
    ],
  },
};

/** Extra content for the five interior pages, keyed by slug. */
export const interiorDetails: Record<string, Pick<ServiceDetail, "h1" | "intro" | "factors" | "faqs" | "heroPosition">> = {
  "house-cleaning": {
    h1: "House Cleaning in Raleigh, NC",
    intro: [
      "A deep clean takes the work off your plate: baseboards, ceiling fans, kitchens and bathrooms, done with a room-by-room checklist so nothing gets skipped.",
      "Book a one-time deep clean, a move-out clean, or put cleaning on a recurring schedule.",
    ],
    factors: [
      { title: "Home size", body: "Square footage and number of bathrooms." },
      { title: "Cleaning level", body: "Deep Clean, Premium Deep Clean or Extreme Deep Clean." },
      { title: "Add-ons", body: "Inside the oven, fridge, cabinets, blinds and more." },
      { title: "How often", body: "One time or on a recurring schedule." },
    ],
    faqs: [
      { q: "Do you clean homes in Cary and Apex?", a: "Yes. We clean homes across Raleigh, Cary, Apex, Holly Springs and the rest of Wake County." },
      { q: "Can I do a move-out clean?", a: "Yes. A move-out clean includes inside the fridge, oven and cabinets, and you can add junk removal the same week." },
    ],
  },
  "interior-painting": {
    h1: "Interior Painting in Raleigh, NC",
    intro: [
      "Fresh paint changes how a room feels. We paint walls, ceilings, trim and doors with furniture moved, floors covered and holes patched.",
      "Accent walls and bathrooms are often done in a day, so your home isn't torn up for a week.",
    ],
    factors: [
      { title: "Rooms and size", body: "How many rooms and how big they are." },
      { title: "What gets painted", body: "Walls, ceilings, trim and doors." },
      { title: "Prep needed", body: "Patching and repair before paint." },
      { title: "Color changes", body: "Big color changes can need extra coats." },
    ],
    faqs: [
      { q: "Do you move the furniture?", a: "Yes. Furniture is moved and floors are covered before we paint, and we put the room back together when we finish." },
    ],
  },
  staining: {
    heroPosition: "right center",
    h1: "Deck, Fence and Door Staining in Raleigh, NC",
    intro: [
      "Carolina sun and rain fade and peel wood fast. We clean, prep and stain decks, fences and front doors in the right order so the stain soaks in instead of peeling.",
      "See stain samples on your own wood at your free walkthrough.",
    ],
    factors: [
      { title: "What gets stained", body: "Deck, fence, front door or a mix." },
      { title: "Size", body: "Square footage of the deck and feet of fence." },
      { title: "Condition", body: "How much old stain and gray wood needs prep." },
      { title: "Stain type", body: "The look and protection you choose." },
    ],
    faqs: [
      { q: "Do you clean the wood before staining?", a: "Yes. The wood is cleaned and dried first, then stained, so the stain soaks in." },
    ],
  },
  "junk-removal": {
    h1: "Junk Removal in Raleigh, NC",
    intro: [
      "Furniture, garage clutter, move-out leftovers and yard debris, hauled away with all the lifting done for you.",
      "Your quote is set before we lift anything, and we sweep up when we leave.",
    ],
    factors: [
      { title: "How much stuff", body: "The volume of items to haul." },
      { title: "What it is", body: "Furniture, appliances, yard debris and more." },
      { title: "Where it is", body: "Garage, attic, basement or curbside." },
      { title: "Timing", body: "When you need it gone." },
    ],
    faqs: [
      { q: "Do I need to carry anything out?", a: "No. All lifting is included, and we sweep up when we leave." },
    ],
  },
  "window-replacement": {
    h1: "Window Replacement in Raleigh, NC",
    intro: [
      "New energy-efficient windows seal out drafts, quiet the street and help with heating and cooling bills.",
      "We tell you which windows can wait, not just which ones to replace.",
    ],
    factors: [
      { title: "Number of windows", body: "How many windows you replace." },
      { title: "Size and style", body: "Window sizes and the styles you choose." },
      { title: "Install details", body: "Trim and any repair around the frames." },
      { title: "Timing", body: "When you want the work done." },
    ],
    faqs: [
      { q: "Do I have to replace every window?", a: "No. We tell you which windows can wait, not just which ones to replace." },
    ],
  },
};
