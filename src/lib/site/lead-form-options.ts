export const serviceOptions = [
  "House Washing",
  "Soft Washing",
  "Roof Washing",
  "Window Cleaning",
  "Gutter Cleaning",
  "Concrete Cleaning",
  "Driveway Cleaning",
  "Sidewalk Cleaning",
  "Deck Cleaning",
  "Fence Cleaning",
  "Holiday Lights",
  "Permanent Lighting",
  "Exterior Painting",
  "House Cleaning",
  "Interior Painting",
  "Staining",
  "Junk Removal",
  "Window Replacement",
  "Something else",
] as const;

/** How often a recurring service repeats. Chosen per service in the quote form. */
export const recurringFrequencyOptions = [
  "Weekly",
  "Every 2 weeks",
  "Monthly",
  "Quarterly",
  "Twice a year",
  "Once a year",
] as const;
