import Link from "next/link";
import { ArrowRight, FileDown, MapPin } from "lucide-react";
import HomeIcon from "@/presentation/components/shared/HomeIcon";
import { SITE, jsonLd } from "@/config/site";
import { getAboutContent, getHomepageContent, getProfile, getProjects, getSiteSettings } from "@/core/domain/portfolio/queries";

// Static page, refreshed when the About page or projects are saved in the admin (or daily).
export const revalidate = 86400;

/** How the About page writes the name: family name in capitals. */
const FULL_NAME = "Aime Serge UKOBIZABA";

// Text is edited in Admin → About page (src/config/about.ts). "Now" lists current projects automatically.

export async function generateMetadata() {
  const about = await getAboutContent();
  const title = about.seo.title || "About";
  const description = about.seo.description || about.intro.lead;
  return {
    title: { absolute: `${title} | ${FULL_NAME}` },
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      title: `${title} | ${FULL_NAME}`, description, url: "/about", type: "profile",
      ...(about.intro.photo ? { images: [{ url: about.intro.photo, alt: about.intro.photoAlt || FULL_NAME }] } : {}),
    },
  };
}

export default async function AboutPage() {
  const [about, home, profile, settings, projects] = await Promise.all([
    getAboutContent(), getHomepageContent(), getProfile(), getSiteSettings(), getProjects(),
  ]);
  const current = projects.filter((p) => p.isCurrent && p.isVisible !== false).slice(0, 6);
  const { intro, story, beliefs, now, people, cta } = about;

  const profileLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE.url}/about`,
    mainEntity: {
      "@type": "Person",
      name: SITE.name,
      url: SITE.url,
      description: intro.lead,
      jobTitle: "Software Engineer, Product Manager, Researcher and Founder",
      address: { "@type": "PostalAddress", addressLocality: "Kigali", addressCountry: "RW" },
      sameAs: Object.values(SITE.social),
      ...(intro.photo ? { image: new URL(intro.photo, SITE.url).toString() } : {}),
    },
  };

  return (
    <div className="container mx-auto max-w-6xl px-6 py-16 lg:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(profileLd) }} />

      {/* Intro: photo, who I am, next steps */}
      <section aria-labelledby="about-heading" className="grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {intro.photo && (
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-cyan-500/25 via-transparent to-emerald-500/20 blur-2xl" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element -- the photo can be any uploaded URL */}
            <img
              src={intro.photo}
              alt={intro.photoAlt || FULL_NAME}
              width={567}
              height={709}
              fetchPriority="high"
              className="relative aspect-[4/5] w-full rounded-3xl border border-slate-800 object-cover object-top shadow-2xl"
            />
          </div>
        )}
        <div className={intro.photo ? "" : "md:col-span-2"}>
          {intro.eyebrow && (
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-1.5 text-sm text-cyan-300">
              {intro.eyebrow}
            </p>
          )}
          <h1 id="about-heading" className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {intro.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-400">{intro.lead}</p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-slate-500">
            <MapPin className="h-4 w-4" aria-hidden="true" /> {profile.location || SITE.location}
            {profile.openToWork && (
              <span className="ml-2 inline-flex items-center gap-2 text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                {profile.availabilityNote || "Open to work"}
              </span>
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="group inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-3 font-semibold text-white transition hover:bg-cyan-500">
              Get in touch
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link href="/resume" className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:bg-slate-800">
              See my resume
            </Link>
            <a href={profile.cvUrl} download className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition hover:bg-slate-800">
              <FileDown className="h-4 w-4" aria-hidden="true" /> Download CV
            </a>
          </div>
        </div>
      </section>

      {/* Story */}
      {story.visible && story.paragraphs.length > 0 && (
        <section aria-labelledby="story-heading" className="mt-24 border-t border-slate-800/50 pt-16">
          <div className="grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id="story-heading" className="text-3xl font-bold text-white">{story.title}</h2>
            <div className="space-y-5 text-lg leading-relaxed text-slate-400">
              {story.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </section>
      )}

      {/* Beliefs */}
      {beliefs.visible && beliefs.items.length > 0 && (
        <section aria-labelledby="beliefs-heading" className="mt-24 border-t border-slate-800/50 pt-16">
          <h2 id="beliefs-heading" className="text-3xl font-bold text-white">{beliefs.title}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {beliefs.items.map(({ icon, title, body }) => (
              <article key={title} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-7">
                <HomeIcon name={icon} className="h-7 w-7 text-cyan-400" />
                <h3 className="mt-5 text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Now: current projects, straight from the projects list */}
      {now.visible && current.length > 0 && (
        <section aria-labelledby="now-heading" className="mt-24 border-t border-slate-800/50 pt-16">
          <h2 id="now-heading" className="text-3xl font-bold text-white">{now.title}</h2>
          {now.intro && <p className="mt-3 max-w-2xl text-slate-400">{now.intro}</p>}
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {current.map((p) => (
              <li key={p.id}>
                <Link href={`/projects/${p.slug || p.id}`} className="group flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/40 p-6 transition hover:border-cyan-500/50">
                  {p.category && <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">{p.category}</span>}
                  <span className="mt-2 text-lg font-semibold text-white group-hover:text-cyan-300">{p.title}</span>
                  {p.role && <span className="mt-1 text-xs text-slate-500">{p.role}</span>}
                  <span className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{p.tagline || p.summary}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-400">
                    Read the story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* People */}
      {people.visible && people.items.length > 0 && (
        <section aria-labelledby="people-heading" className="mt-24 border-t border-slate-800/50 pt-16">
          <h2 id="people-heading" className="text-3xl font-bold text-white">{people.title}</h2>
          {people.intro && <p className="mt-3 max-w-2xl text-slate-400">{people.intro}</p>}
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {people.items.map(({ name, role, href }) => {
              const inner = (
                <>
                  <span className="block font-semibold text-white">{name}</span>
                  <span className="mt-1 block text-sm text-slate-400">{role}</span>
                </>
              );
              const box = "block h-full rounded-xl border border-slate-800 bg-slate-900/40 px-5 py-4";
              return (
                <li key={name}>
                  {href ? (
                    href.startsWith("/")
                      ? <Link href={href} className={`${box} transition hover:border-cyan-500/50`}>{inner}</Link>
                      : <a href={href} target="_blank" rel="noopener noreferrer" className={`${box} transition hover:border-cyan-500/50`}>{inner}</a>
                  ) : <div className={box}>{inner}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Closing: the same contact options as the homepage */}
      {cta.visible && home.cta.items.length > 0 && (
        <section aria-labelledby="about-cta-heading" className="mt-24">
          <div className="rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/40 to-slate-900/40 p-8 md:p-14">
            <h2 id="about-cta-heading" className="text-center text-3xl font-bold text-white">{cta.title}</h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-slate-400">
              {cta.intro} {settings.contact.responseTime}
            </p>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              {home.cta.items.map(({ icon, title, body, topic }) => (
                <li key={title}>
                  <Link
                    href={`/contact?topic=${encodeURIComponent(topic)}`}
                    className="group flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-950/60 p-6 transition hover:border-cyan-500/50"
                  >
                    <HomeIcon name={icon} className="h-6 w-6 text-cyan-400" />
                    <span className="mt-4 text-lg font-semibold text-white group-hover:text-cyan-300">{title}</span>
                    <span className="mt-2 flex-1 text-sm text-slate-400">{body}</span>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-400">
                      Start here <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
