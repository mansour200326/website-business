/**
 * config/site.ts — single source of truth for the whole site.
 *
 *  - studioName:      name used in <title> / metadata. The visual wordmark
 *                     ("Websmith.") renders from the Instrument Serif treatment
 *                     (components/Logo.tsx), not this string.
 *  - whatsappNumber:  the business WhatsApp number. Every WhatsApp CTA builds a
 *                     wa.me link from this, with a pre-filled message.
 */

export interface Project {
  /** url-safe id; screenshot lives at /public/portfolio/${slug}.(jpg|jpeg|png) */
  slug: string;
  /** project name, shown in oversized serif */
  name: string;
  /** one-line description */
  blurb: string;
  /** live site URL. Leave "" to hide the "Visit live site" link (e.g. while DNS is broken). */
  liveUrl: string;
  /** small label above the name, e.g. "Client" */
  kind?: string;
  /** very-low-saturation background tint for this project's moment */
  tint: string;
}

export interface Package {
  /** package name (Launch / Store / Signature, or an AI Concierge tier) */
  name: string;
  /** inserted into the pre-filled WhatsApp quote message */
  subject: string;
  /** large display price, e.g. "AED 750" */
  price: string;
  /** short meta under the price, e.g. "one-off" or "setup + AED 750/mo" */
  priceMeta: string;
  /** optional line above the bullets, e.g. "Everything in Starter, plus" */
  lead?: string;
  /** ultra-short scannable bullets */
  bullets: string[];
}

export interface Phase {
  /** phase label, e.g. "Day 0" */
  label: string;
  /** phase title */
  title: string;
  /** phase description */
  text: string;
}

export interface ChatLine {
  from: "them" | "ai";
  text: string;
}

export const site = {
  /** Studio name for <title> / metadata. The visual wordmark is rendered separately. */
  studioName: "Websmith",

  /** Business WhatsApp number. Every CTA builds a wa.me link from this. */
  whatsappNumber: "+971 58 546 1253",

  /** Contact email for data / privacy questions. Replace with your real address. */
  contactEmail: "privacy@websmith.ae",

  /** Main contact email, shown in the footer and contact block. */
  email: "mansour@websmith.ae",

  /** The offer, exactly as in the outreach emails. */
  offer: {
    short: "See a working version first",
    line: "See your new website first, before you pay anything.",
  },

  /** Company details for the footer (trust). */
  company: "Web Smith FZCO · IFZA licence 90841 · Dubai Silicon Oasis, Dubai, UAE",

  /** Pre-filled WhatsApp messages. `{service}` is swapped for the package name. */
  whatsapp: {
    general: "Hi Websmith, I'd like to see a working version for my business.",
    quoteTemplate: "Hi Websmith, I'm interested in the {service} package. Can you show me my new website first?",
    receptionistTemplate:
      "Hi Websmith, I'm interested in the {service} package. Can you show me a live AI Concierge demo for my business?",
  },

  /** SEO / metadata */
  meta: {
    title: "Websmith — Websites & AI Concierge, Dubai",
    description:
      "Custom websites and 24/7 AI Concierge for WhatsApp & Instagram. See your new website first, before you pay anything. Websmith, a Web Smith FZCO company in Dubai.",
    url: "https://websmith.ae",
    themeColor: "#F6F4EF",
  },

  /** HERO — the wordmark is drawn by the intro; these are the lines beneath it */
  hero: {
    tagline: "Websites and AI Concierge.",
    cta: "See a working version",
  },

  /** PORTFOLIO — client projects, each a full-viewport moment */
  portfolio: [
    {
      slug: "sumou-jet",
      name: "Sumou Jet",
      blurb: "Private jet charter.",
      liveUrl: "https://sumoujet.com",
      kind: "Client",
      tint: "#EDF0F3",
    },
    {
      slug: "grailhaus",
      name: "Grailhaus",
      blurb: "Collector trading-card vault.",
      // Live link hidden: grailhaus.com returns Cloudflare error 1014 (CNAME
      // cross-user banned). Put "https://grailhaus.com" back once DNS is fixed.
      liveUrl: "",
      kind: "Client",
      tint: "#F4EFE6",
    },
    {
      slug: "maison-padel",
      name: "Maison Padel",
      blurb: "Private padel club.",
      liveUrl: "https://maisonpadel.ae",
      kind: "Client",
      tint: "#ECF1EE",
    },
    {
      slug: "luum-active",
      name: "LUUM Active",
      blurb: "Activewear launch site with a waitlist.",
      liveUrl: "https://luumstudio.co.uk",
      kind: "Client",
      tint: "#F3EEE8",
    },
    {
      slug: "prairies-fodder",
      name: "Prairies Fodder Trading",
      blurb: "Bilingual English–Arabic site for a UAE fodder trader.",
      liveUrl: "https://prairiesfodder.ae",
      kind: "Client",
      tint: "#F1EEE4",
    },
  ] as Project[],

  /** WEBSITES — the full picture, then the three website tiers */
  websites: {
    title: "See your site first.",
    chips: ["Custom design", "Real motion", "Arabic & English", "Live in 2 days"],
  },

  /** WEBSITE PACKAGES */
  packages: [
    {
      name: "Launch",
      subject: "Launch",
      price: "AED 750",
      priceMeta: "one-off · live in 2 working days",
      bullets: ["Custom brand site", "Mobile-first", "Arabic & English", "Two change rounds"],
    },
    {
      name: "Store",
      subject: "Store",
      price: "AED 1,850",
      priceMeta: "one-off",
      bullets: ["Products & payments", "Checkout that converts", "Mobile-first", "Arabic & English"],
    },
    {
      name: "Signature",
      subject: "Signature",
      price: "AED 3,670",
      priceMeta: "one-off",
      bullets: ["Art direction", "Custom motion", "Built from scratch", "Brand-level craft"],
    },
  ] as Package[],

  /** AI CONCIERGE — WhatsApp & Instagram DMs */
  receptionist: {
    title: "WhatsApp & Instagram, 24/7.",
    chips: ["WhatsApp & Instagram", "English & Arabic", "Approved prices only", "Booking requests", "Inbound only"],
    demo: {
      name: "Detailing studio",
      lines: [
        { from: "them", text: "Full detail tomorrow?" },
        { from: "ai", text: "Yes — 4:30pm is open. Book it?" },
        { from: "them", text: "كم السعر؟" },
        { from: "ai", text: "Full detail is AED 350." },
        { from: "ai", text: "Booking request sent to the team." },
      ] as ChatLine[],
    },
    cta: "Try a live demo",
    packages: [
      {
        name: "Starter",
        subject: "Starter",
        price: "AED 1,500",
        priceMeta: "setup + AED 750/mo",
        bullets: [
          "One location",
          "24/7 WhatsApp & Instagram",
          "English & Arabic",
          "Approved prices, services, hours",
          "Leads saved for your team",
          "Booking request or your link",
          "Instant team hand-off",
          "1,500 conversations / month",
          "1 catalogue update / month",
        ],
      },
      {
        name: "Growth",
        subject: "Growth",
        price: "AED 2,500",
        priceMeta: "setup + AED 1,450/mo",
        lead: "Everything in Starter, plus",
        bullets: [
          "Live booking: Google, Cal.com, Fresha",
          "Missed-inquiry follow-up in 24h",
          "Monthly review and tuning",
          "4,000 conversations / month",
          "Deeper service catalogues",
          "Priority catalogue updates",
        ],
      },
      {
        name: "Multi-Branch",
        subject: "Multi-Branch",
        price: "AED 4,500",
        priceMeta: "setup + AED 2,500/mo",
        lead: "Everything in Growth, plus",
        bullets: [
          "Several branches",
          "Routes to the right branch",
          "Hours, prices, services per branch",
          "CRM or POS, scoped per client",
          "Priority support",
          "Quarterly review",
        ],
      },
    ] as Package[],
  },

  /** ABOUT / PROCESS — matches the outreach offer: preview first, then 2 working days */
  about: {
    title: "One smith. Dubai.",
  },
  process: [
    { label: "Day 0", title: "See it first", text: "Before you pay." },
    { label: "Day 1", title: "We build", text: "You approve." },
    { label: "Day 2", title: "Live", text: "On your domain." },
  ] as Phase[],

  /** CLOSE — where the dot lands, in the WhatsApp CTA */
  close: {
    title: "See a working version first.",
    cta: "Message on WhatsApp",
  },

  /** FOOTER */
  footer: {
    legal: "Websmith is a Web Smith FZCO company",
    terms: "50% to start · 2 change rounds · refund if we don't deliver.",
    copyright: "© 2026 Web Smith FZCO. All rights reserved.",
  },
};

export type Site = typeof site;
