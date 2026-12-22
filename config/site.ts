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
  /** package name (Launch / Store / Signature, or an AI receptionist tier) */
  name: string;
  /** inserted into the pre-filled WhatsApp quote message */
  subject: string;
  /** one/two-line description */
  description: string;
  /** price line shown on the card */
  price: string;
}

export interface Phase {
  /** phase label, e.g. "Day 0" */
  label: string;
  /** phase title */
  title: string;
  /** phase description */
  text: string;
}

export interface Feature {
  title: string;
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
    short: "Websites from $200 · live in 2 working days · see your new website first, before you pay anything",
    line: "Websites from $200, live in 2 working days. WhatsApp AI receptionists from AED\u00a01,000 setup + AED\u00a0500/mo. See your new website first, before you pay anything.",
  },

  /** Company details for the footer (trust). */
  company: "Web Smith FZCO · IFZA licence 90841 · Dubai Silicon Oasis, Dubai, UAE",

  /** Pre-filled WhatsApp messages. `{service}` is swapped for the package name. */
  whatsapp: {
    general: "Hi Websmith, I'd like to see a working version for my business.",
    quoteTemplate: "Hi Websmith, I'm interested in the {service} package. Can you show me my new website first?",
    receptionistTemplate:
      "Hi Websmith, I'm interested in the {service} package. Can you show me a live WhatsApp AI receptionist demo for my business?",
  },

  /** SEO / metadata */
  meta: {
    title: "Websmith — Websites & WhatsApp AI Receptionists, Dubai",
    description:
      "Custom websites from $200 and 24/7 WhatsApp AI receptionists for UAE businesses. See your new website first, before you pay anything. Websmith, a Web Smith FZCO company in Dubai.",
    url: "https://websmith.ae",
    themeColor: "#F6F4EF",
  },

  /** HERO — the wordmark is drawn by the intro; these are the lines beneath it */
  hero: {
    tagline: "Websites and WhatsApp AI receptionists.",
    support:
      "Custom websites and 24/7 WhatsApp AI receptionists for businesses — one independent studio in Dubai, no agency overhead. See a working version for your business before you pay.",
    cta: "See a working version",
  },

  /** PORTFOLIO — exactly three projects, each a full-viewport moment */
  portfolio: [
    {
      slug: "sumou-jet",
      name: "Sumou Jet",
      blurb: "Private jet charter, forged for the Gulf's most demanding travellers.",
      liveUrl: "https://sumoujet.com",
      kind: "Client",
      tint: "#EDF0F3",
    },
    {
      slug: "grailhaus",
      name: "Grailhaus",
      blurb: "A one-of-one trading-card vault where collectors make offers, not orders.",
      // Live link hidden: grailhaus.com returns Cloudflare error 1014 (CNAME
      // cross-user banned). Put "https://grailhaus.com" back once DNS is fixed.
      liveUrl: "",
      kind: "Client",
      tint: "#F4EFE6",
    },
    {
      slug: "maison-padel",
      name: "Maison Padel",
      blurb: "A private padel club in Dubai — brand, booking, and a bilingual members' world.",
      liveUrl: "https://maisonpadel.ae",
      kind: "Client",
      tint: "#ECF1EE",
    },
  ] as Project[],

  /** WEBSITES — the full picture, then the three website tiers */
  websites: {
    title: "Every Websmith website, from first visit to launch.",
    intro:
      "A custom site that makes the business look established, works on every phone, and speaks Arabic and English. You see a working concept built from your own business before you pay anything.",
    features: [
      {
        title: "Custom design, real motion",
        text: "Mobile-first, with native Arabic and English — a site built for how UAE customers actually browse.",
      },
      {
        title: "See it before you pay",
        text: "We build a working concept from your own business, content, and photos. You review it first.",
      },
      {
        title: "Live in 2 working days",
        text: "On your domain, checked on every device, with two rounds of changes included.",
      },
    ] as Feature[],
  },

  /** WEBSITE PACKAGES */
  packages: [
    {
      name: "Launch",
      subject: "Launch",
      price: "$200 · one-off · live in 2 working days",
      description:
        "A custom brand site that makes you look established from the first visit — structure, design, and content, done properly.",
    },
    {
      name: "Store",
      subject: "Store",
      price: "$500 · one-off",
      description:
        "A storefront that's ready to sell — products, payments, and a checkout that actually converts.",
    },
    {
      name: "Signature",
      subject: "Signature",
      price: "$1,000 · one-off",
      description:
        "Brand-level art direction and custom motion, built from the ground up — a site nobody scrolls past.",
    },
  ] as Package[],

  /** WHATSAPP AI RECEPTIONIST */
  receptionist: {
    title: "A 24/7 WhatsApp receptionist that never invents a price.",
    intro:
      "Customers message your business number. The receptionist replies in natural English and Arabic, day or night, using only the services, prices, and hours you approved.",
    features: [
      {
        title: "Replies 24/7, in English and Arabic",
        text: "Natural WhatsApp conversations at any hour, so an enquiry never waits until morning.",
      },
      {
        title: "Trained on your approved details",
        text: "Services, prices, and hours only. It never invents a price, a policy, or an opening time.",
      },
      {
        title: "Bookings in, complex questions to you",
        text: "It captures booking requests and hands anything that needs a person straight to your team.",
      },
      {
        title: "Inbound only",
        text: "It answers customers who message you. No outbound blasts, no spam.",
      },
      {
        title: "See a live demo first",
        text: "We build an interactive demo for your business so you can try it before you pay.",
      },
      {
        title: "Built for service businesses",
        text: "Garages and detailing studios, home maintenance, salons, barbershops, spas, gyms, and padel clubs.",
      },
    ] as Feature[],
    cta: "Ask for a custom demo",
    packages: [
      {
        name: "Founding Pilot",
        subject: "Founding Pilot",
        price: "AED 1,000 setup + AED 500/mo · rate locked for 6 months · limited early spots",
        description:
          "Early-partner WhatsApp AI receptionist setup on your business number, trained on your approved services, prices, and hours.",
      },
      {
        name: "AI Receptionist",
        subject: "AI Receptionist",
        price: "AED 1,500 setup + AED 750/mo",
        description:
          "A 24/7 bilingual English and Arabic WhatsApp receptionist that answers enquiries, captures booking requests, and hands complex questions straight to your team.",
      },
      {
        name: "Website + AI Receptionist Bundle",
        subject: "Website + AI Receptionist Bundle",
        price: "AED 750 one-off + AED 750/mo · receptionist setup fee waived",
        description:
          "A custom Websmith website and a 24/7 WhatsApp AI receptionist, built and launched together. The receptionist setup fee is waived when bundled with a website; the website is priced as Launch, Store, or Signature.",
      },
    ] as Package[],
  },

  /** ABOUT / PROCESS — matches the outreach offer: preview first, then 2 working days */
  about: {
    title: "One smith. Websites and receptionists, built properly.",
    body: "Websmith is one independent studio in Dubai — custom websites and WhatsApp AI receptionists under one roof. No agency overhead, no drawn-out timelines. You talk to Mansour, the person doing the work. For a website, you see your new site first and it goes live in 2 working days. For a receptionist, you try a live demo built for your business before you pay.",
  },
  process: [
    {
      label: "Day 0",
      title: "Your new website, first",
      text: "We design a concept of your new site from your own content and photos. You see it before you pay anything.",
    },
    {
      label: "Day 1",
      title: "You approve, we build",
      text: "Say yes, pay by Stripe link, and we build the full site with your pages, text and photos.",
    },
    {
      label: "Day 2",
      title: "Live on your domain",
      text: "Checked on every device, then live on your own domain. Two rounds of changes included.",
    },
  ] as Phase[],

  /** CLOSE — where the dot lands, in the WhatsApp CTA */
  close: {
    title: "Tell us about your business. We'll show you a working version first.",
    support: "Websites from $200 · WhatsApp AI receptionists from AED\u00a01,000 setup + AED\u00a0500/mo · see a working version first, before you pay anything.",
    cta: "Message on WhatsApp",
  },

  /** FOOTER */
  footer: {
    legal: "Websmith is a Web Smith FZCO company",
    terms:
      "Pay 50% to start (or 100% up front) by Stripe link · 2 rounds of changes included · full refund if we don't deliver the agreed site.",
    copyright: "© 2026 Web Smith FZCO. All rights reserved.",
  },
};

export type Site = typeof site;
