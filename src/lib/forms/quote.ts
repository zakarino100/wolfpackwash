export type QuoteRequest = {
  firstName: string;
  lastName: string;
  address: string;
  services: string[];
  frequency?: string;
  stories?: string;
  approxSqft?: string;
  phone: string;
  email?: string;
  notes?: string;
  /** Which services repeat and how often. */
  recurringServices?: { service: string; frequency: string }[];
  /** The visitor's own words, if the form asks for them. */
  message?: string;
  /** Preferred time, e.g. "This week". */
  timing?: string;
  /** Form-specific answers, label to value. */
  details?: Record<string, string>;
  /** The optional marketing texts box. */
  marketingOptIn?: boolean;
  source?: string;
  pagePath?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  landingPage?: string;
  sessionId?: string;
};

export const quoteDefaults = {
  source: "wolf_pack_wash_website",
} as const;
