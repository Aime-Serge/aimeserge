import { z } from "zod";
import { HOME_ICONS } from "./homepage";

/*
 * The About page (Admin → About page). ABOUT_DEFAULT is what the site shows
 * until something is saved, and the fallback if the database can't be reached.
 *
 * Copy rules (docs/CONTENT_GUIDE.md): plain language, every claim checkable,
 * no numbers we can't prove. The "Now" list comes from current projects
 * automatically, and the closing options reuse the homepage contact options.
 */

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, msg: string) => z.string().trim().min(1, msg).max(max);
const icon = z.enum(HOME_ICONS);
/** Internal path (/projects) or full https link. */
const link = z.string().trim().max(300).regex(/^(\/[^\s]*|https:\/\/[^\s]+)$/, "Links must start with / or https://");
const optionalLink = link.or(z.literal(""));

export const aboutSchema = z.object({
  intro: z.object({
    eyebrow: text(60),
    title: required(120, "The page needs a heading."),
    lead: required(400, "Add a short introduction."),
    photo: optionalLink,
    photoAlt: text(160),
  }),
  story: z.object({
    visible: z.boolean(),
    title: required(120, "The story needs a heading."),
    /** One paragraph per item. */
    paragraphs: z.array(required(1200, "A paragraph is empty.")).max(8),
  }),
  beliefs: z.object({
    visible: z.boolean(),
    title: required(120, "This section needs a heading."),
    items: z.array(z.object({
      icon, title: required(80, "A belief has no title."), body: required(400, "A belief has no text."),
    })).max(6),
  }),
  now: z.object({
    visible: z.boolean(),
    title: required(120, "This section needs a heading."),
    intro: text(300),
  }),
  people: z.object({
    visible: z.boolean(),
    title: required(120, "This section needs a heading."),
    intro: text(300),
    items: z.array(z.object({
      name: required(80, "A name is empty."), role: required(160, "Say how you work together."), href: optionalLink,
    })).max(12),
  }),
  cta: z.object({
    visible: z.boolean(),
    title: required(120, "This section needs a heading."),
    intro: text(300),
  }),
  seo: z.object({
    title: text(70),
    description: text(300),
  }),
});

export type AboutContent = z.infer<typeof aboutSchema>;

export const ABOUT_DEFAULT: AboutContent = {
  intro: {
    eyebrow: "About me",
    title: "I'm Aime Serge. I start with the risk, then build what reduces it.",
    lead:
      "I'm a senior software engineer, product manager, researcher and founder in Kigali, Rwanda. I study the problems that put people at risk, in health, small business, climate and online safety, and lead safe, simple products from idea to launch that cut risk and cost for the people who face them.",
    photo: "/uploads/aime-serge-portrait.jpg",
    photoAlt: "Aime Serge Ukobizaba, in a light blue shirt with arms crossed",
  },
  story: {
    visible: true,
    title: "How I got here",
    paragraphs: [
      "I studied Mathematics, Physics and Computer Science at Ecole Secondaire Bumbogo and graduated with honours in 2024, after a bootcamp in embedded systems and robotics.",
      "I trained as a software engineer with ALX Africa, then in cybersecurity. Security changed how I build: before writing code, I ask what could go wrong, and for whom. I worked as a software engineer and developer with teams at ALX, EF NEXUS, Bittwork Technology and Innovation Hacks, and led volunteer technology work for Rwanda Cancer Relief.",
      "The problems I have taken on since share a pattern: the biggest risks people face are often not technical at all. A referral that never comes back. A shop's records kept in a notebook. A crowded venue nobody is counting. So I research the problem first, and build only once I understand it.",
      "Today I lead and co-found ventures that come out of that work: INEZA AI for clinics, DukaAI for small shops, SokoTrust for bean cooperatives selling to Kigali buyers, Sentinel for venue safety and E-Vuzi CarePath for referrals in primary health care. I also publish the research behind them.",
    ],
  },
  beliefs: {
    visible: true,
    title: "What I believe",
    items: [
      { icon: "Microscope", title: "Prove the problem first", body: "Research comes before code. If the evidence shows the problem is already solved, the right move is not to build." },
      { icon: "Lock", title: "Safety and privacy are part of the product", body: "Consent before data is kept, the minimum data needed, and people blurred in saved pictures. Not features added at the end." },
      { icon: "Users", title: "Build with the people who face the risk", body: "Health workers, shop owners and venue staff shape what I build. It should fit how they already work, not add to their day." },
      { icon: "Target", title: "Be honest about where things stand", body: "Every project says what works, what is still a prototype and what comes next. No impact numbers I can't show a source for." },
    ],
  },
  now: {
    visible: true,
    title: "What I'm working on now",
    intro: "Ventures and projects in progress. Each page explains the problem, what is built and what comes next.",
  },
  people: {
    visible: true,
    title: "Who I build with",
    intro: "Nothing here is built alone.",
    items: [
      { name: "Pierre Bahati", role: "Co-founder of INEZA AI", href: "/projects/ineza-ai" },
      { name: "Joseph Nsabimana", role: "Co-founder and lead researcher, E-Vuzi CarePath", href: "/projects/evuzi-carepath" },
      { name: "Adejumo Kemisola Esther", role: "Research and requirements lead, SokoTrust", href: "/projects/sokotrust" },
      { name: "The DukaAI team", role: "2nd place at Hacktoberfest Hack Day Kigali 2026", href: "/projects/dukaai" },
      { name: "ALU Center for Health Innovation and Impact (CHII)", role: "Where INEZA AI is being built, part of the Africa Health Collaborative", href: "" },
      { name: "ALX Ventures", role: "I represent its programme for founders in Rwanda as an ambassador", href: "" },
      { name: "Rwanda Cancer Relief", role: "Volunteer technical lead", href: "" },
    ],
  },
  cta: {
    visible: true,
    title: "Let's work together",
    intro: "I'm open to roles, partnerships, pilots and research collaborations.",
  },
  seo: {
    title: "About",
    description:
      "Aime Serge Ukobizaba: senior software engineer, product manager, researcher and founder in Kigali, Rwanda. How I got here, what I believe and what I'm building now.",
  },
};

/** Merge saved content over the defaults section by section, so a partial save never empties a section. */
export function mergeAbout(saved: unknown): AboutContent {
  if (!saved || typeof saved !== "object") return ABOUT_DEFAULT;
  const out = { ...ABOUT_DEFAULT } as Record<string, unknown>;
  for (const key of Object.keys(ABOUT_DEFAULT) as Array<keyof AboutContent>) {
    const part = aboutSchema.shape[key].safeParse((saved as Record<string, unknown>)[key]);
    if (part.success) out[key] = part.data;
  }
  return out as AboutContent;
}
