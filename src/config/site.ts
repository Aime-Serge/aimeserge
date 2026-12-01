/**
 * Single source of truth for identity, URLs and contact details.
 * Every page, metadata block, sitemap and JSON-LD reads from here,
 * so a change of domain or headline is a one-line edit.
 */
export const SITE = {
  name: "Aime Serge Ukobizaba",
  shortName: "Aime Serge",
  headline: "Senior Software Engineer · Product Manager · Researcher · Founder",
  description:
    "Senior software engineer, product manager, researcher and founder in Kigali, Rwanda. I study the problems facing communities, people and organisations, then lead and build safe, practical products that reduce their risk and cost.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://aimeserge.vercel.app").replace(/\/$/, ""),
  email: "aimeserge51260@gmail.com",
  location: "Kigali, Rwanda",
  responseTime: "I reply within 1–2 working days.",
  /** One-line positioning used on the homepage, in metadata and by the AI assistant. */
  positioning: "I research the problems that hold people back, then lead and build products that reduce risk and cost.",
  social: {
    github: "https://github.com/aime-serge",
    linkedin: "https://www.linkedin.com/in/aimesergeukobizaba/",
    x: "https://x.com/aime__serge",
    instagram: "https://www.instagram.com/_aime_serge/",
  },
} as const;

/** Serialise JSON-LD safely: escapes "<" so DB content can't close the <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
