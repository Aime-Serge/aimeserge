import { getSiteSettings } from "@/core/domain/portfolio/queries";
import { getPosts } from "@/core/domain/portfolio/queries";
import Link from "next/link";
import { Clock, Globe, Heart } from "lucide-react";
import { cn } from "@/infrastructure/security/headers";
import { isAllowedIframeSrc } from '@/infrastructure/security/sanitizer';
import NewsletterSubscribe from "@/presentation/components/shared/NewsletterSubscribe";
import Image from "next/image";
import { SITE, jsonLd as toJsonLd } from "@/config/site";

// Static page, refreshed on admin save (on-demand) or at most daily.
export const revalidate = 86400;

export async function generateMetadata() {
  const page = (await getSiteSettings()).pages.blog;
  return {
    title: "Blog",
    description: page.seoDescription,
    alternates: { canonical: "/blog" },
    openGraph: { title: page.title, description: page.seoDescription, url: "/blog" },
  };
}

export default async function BlogPage() {
  const settings = await getSiteSettings();
  const page = settings.pages.blog;
  const posts = await getPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": `${SITE.name}: Blog`,
    "description": page.seoDescription,
    "url": `${SITE.url}/blog`,
    "creator": {
      "@type": "Person",
      "name": SITE.name,
      "jobTitle": "Senior Software Engineer, Product Manager, Researcher and Founder"
    },
    "blogPost": posts
      .filter(post => post.article)
      .map(post => ({
        "@type": "BlogPosting",
        "headline": post.article?.title || post.textContent?.substring(0, 100),
        "description": post.article?.excerpt || post.textContent?.substring(0, 200),
        "datePublished": post.article?.createdAt || post.createdAt,
        "author": {
          "@type": "Person",
          "name": SITE.name
        }
      }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
      <div className="container mx-auto px-6 py-12 lg:py-20">
      <div className="mb-16">
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">{page.title}</h1>
        <p className="mt-4 max-w-2xl text-slate-400 text-lg">
          {page.intro}
        </p>
      </div>

      <div className="mx-auto max-w-2xl space-y-8">
        {posts.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center">
            <p className="text-slate-300">New posts are on the way.</p>
            <p className="mt-2 text-sm text-slate-500">
              Subscribe below to get them by email, or read about{" "}
              <Link href="/projects" className="text-cyan-400 hover:underline">my ventures and projects</Link> meanwhile.
            </p>
          </div>
        )}
        {posts.map((post) => (
          <article
            key={post.id}
            className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50 shadow-xl backdrop-blur-sm transition hover:border-slate-700"
          >
            {/* Post Header */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                  <span className="text-xs font-bold text-cyan-500">AS</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">{SITE.name}</h3>
                  </div>
                  <p className="text-[10px] text-slate-500 line-clamp-1">{SITE.headline}</p>
                  <div className="flex items-center gap-1 text-[9px] text-slate-600 uppercase font-mono">
                    <span>{new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span>•</span>
                    <Globe className="h-2 w-2" />
                  </div>
                </div>
              </div>
            </div>

            {/* Post Content */}
            <div className="px-4 pb-4">
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                {post.textContent}
              </p>
              
              {post.hashtags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.hashtags.map(tag => (
                    <span key={tag} className="text-xs font-medium text-cyan-500/80">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* CASE 1: Article Preview Card */}
            {post.articleId && post.article && (
              <Link 
                href={`/blog/${post.article.slug}`}
                className="block mx-4 mb-4 overflow-hidden rounded-lg border border-slate-700 bg-slate-800/50 hover:bg-slate-800 transition group"
              >
                {post.article.coverImageUrl && (
                  <div className="relative aspect-[16/9] w-full">
                    <Image 
                      src={post.article.coverImageUrl} 
                      alt={post.article.coverImageAlt || post.article.title}
                      fill
                      className="object-cover transition group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Article</p>
                    <span className="px-2 py-0.5 text-[9px] font-mono text-cyan-500 bg-cyan-500/10 rounded border border-cyan-500/20">
                      {post.article.estimatedReadTime} min read
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition mb-2">
                    {post.article.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {post.article.excerpt}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500 uppercase font-mono">
                    <Clock className="h-3 w-3" />
                    <span>Published on {new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              </Link>
            )}

            {/* CASE 2: Video Post Payload */}
            {post.mediaType === 'VIDEO' && post.mediaPayload.videoUrl && (
              <div className="relative aspect-video w-full border-y border-slate-800 bg-black">
                {isAllowedIframeSrc(post.mediaPayload.videoUrl) ? (
                  <iframe
                    src={post.mediaPayload.videoUrl}
                    title="Post video content"
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    referrerPolicy="no-referrer"
                    sandbox="allow-scripts allow-popups"
                    allowFullScreen
                  />
                ) : (
                  <div className="p-4 text-sm text-slate-400">
                    <a href={post.mediaPayload.videoUrl} target="_blank" rel="noopener noreferrer" className="underline">
                      Open media in new tab
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* CASE 3: Standard Image Payload (Single or Carousel) */}
            {post.mediaType === 'IMAGE' && post.mediaPayload.images?.[0] && !post.articleId && (
              <div className="relative aspect-square w-full border-y border-slate-800 bg-black">
                <Image 
                  src={post.mediaPayload.images[0]} 
                  alt="Post media"
                  fill
                  className="object-contain"
                />
              </div>
            )}

            {post.mediaType === 'IMAGE_CAROUSEL' && post.mediaPayload.images && post.mediaPayload.images.length > 0 && (
              <div className={cn(
                "grid gap-1 border-y border-slate-800 bg-slate-900",
                post.mediaPayload.images.length === 1 ? "grid-cols-1" : "grid-cols-2"
              )}>
                {post.mediaPayload.images.slice(0, 4).map((img, idx) => (
                  <div key={idx} className={cn(
                    "relative bg-black overflow-hidden",
                    post.mediaPayload.images!.length === 3 && idx === 0 ? "row-span-2 aspect-auto" : "aspect-square"
                  )}>
                    <Image 
                      src={img} 
                      alt={`Post media ${idx + 1}`}
                      fill
                      className="object-cover hover:scale-105 transition duration-500"
                    />
                    {idx === 3 && post.mediaPayload.images!.length > 4 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-white font-bold text-xl">+{post.mediaPayload.images!.length - 4}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Engagement Stats */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-slate-800/50">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <div className="flex -space-x-1">
                    <div className="h-3.5 w-3.5 rounded-full bg-cyan-500 flex items-center justify-center border border-slate-900">
                       <Heart className="h-2 w-2 text-white fill-white" />
                    </div>
                  </div>
                  <span>{post.engagement.likes}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-slate-500">
                <span>{post.engagement.shares} shares</span>
                <span>•</span>
                <span>{post.engagement.views} views</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-20 border-t border-slate-800 pt-12 text-center">
        <NewsletterSubscribe />
      </div>
      </div>
    </>
  );
}
