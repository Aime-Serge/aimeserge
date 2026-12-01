"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, ImagePlus, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { ABOUT_DEFAULT, type AboutContent } from "@/config/about";
import { HOME_ICONS } from "@/config/homepage";
import { getAboutForAdmin, resetAbout, saveAbout } from "@/core/domain/admin/site-mutations";
import { uploadArtifact } from "@/core/domain/admin/mutations";
import HomeIcon from "@/presentation/components/shared/HomeIcon";

const input = "w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none";
const label = "mb-1 block text-xs font-medium text-slate-400";
const card = "space-y-5 rounded-3xl border border-slate-800 bg-slate-900/40 p-6";
const addBtn = "flex items-center gap-2 rounded-xl border border-dashed border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-cyan-500/50 hover:text-white";
const iconBtn = "rounded p-1.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30";

type Toggle = "story" | "beliefs" | "now" | "people" | "cta";

/** Move item i one place up (-1) or down (1). */
function moved<T>(list: T[], i: number, d: -1 | 1): T[] {
  const next = [...list];
  [next[i], next[i + d]] = [next[i + d], next[i]];
  return next;
}

/** Edit the About page: intro and photo, story, beliefs, people, closing text and Google text. */
export default function AboutEditor() {
  const [data, setData] = useState<AboutContent | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    setLoadError(null);
    getAboutForAdmin().then((r) => {
      if (r.success && r.data) {
        setData(r.data.content);
        setSaved(r.data.saved);
      } else {
        setLoadError(r.message);
        setData((prev) => prev ?? ABOUT_DEFAULT);
      }
    });
  };

  useEffect(load, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!data) return <p className="rounded-3xl border border-slate-800 p-10 text-center text-sm text-slate-500">Loading the About page…</p>;

  const update = (next: AboutContent) => {
    setData(next);
    setDirty(true);
  };
  const setSection = <K extends keyof AboutContent>(key: K, patch: Partial<AboutContent[K]>) =>
    update({ ...data, [key]: { ...data[key], ...patch } });

  const onSave = async () => {
    setBusy(true);
    const r = await saveAbout(data);
    setBusy(false);
    if (r.success) {
      toast.success(r.message);
      setDirty(false);
      setSaved(true);
    } else toast.error(r.message);
  };

  const onReset = async () => {
    if (!confirm("Go back to the built-in About page? Your saved changes will be removed.")) return;
    setBusy(true);
    const r = await resetAbout();
    setBusy(false);
    if (!r.success) return void toast.error(r.message);
    toast.success(r.message);
    const fresh = await getAboutForAdmin();
    if (fresh.success && fresh.data) {
      setData(fresh.data.content);
      setSaved(false);
      setDirty(false);
    }
  };

  const uploadPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    const r = await uploadArtifact({ file, path: "about" });
    setUploading(false);
    if (r.success && "url" in r && r.url) {
      setSection("intro", { photo: r.url as string });
      toast.success("Photo uploaded. Save to publish it.");
    } else toast.error(`Couldn't upload the photo: ${"error" in r ? r.error : "unknown error"}`);
    if (fileRef.current) fileRef.current.value = "";
  };

  const header = (key: Toggle, name: string, withIntro = true) => {
    const sec = data[key] as { visible: boolean; title: string; intro?: string };
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-white">{name}</h3>
          <button
            type="button"
            onClick={() => setSection(key, { visible: !sec.visible } as never)}
            aria-pressed={sec.visible}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${sec.visible ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-800 text-slate-400"}`}
          >
            {sec.visible ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
            {sec.visible ? "Shown" : "Hidden"}
          </button>
        </div>
        <div className={withIntro ? "grid gap-3 md:grid-cols-2" : ""}>
          <div>
            <label className={label} htmlFor={`${key}-title`}>Heading</label>
            <input id={`${key}-title`} className={input} value={sec.title} onChange={(e) => setSection(key, { title: e.target.value } as never)} />
          </div>
          {withIntro && (
            <div>
              <label className={label} htmlFor={`${key}-intro`}>Line under the heading</label>
              <input id={`${key}-intro`} className={input} value={sec.intro ?? ""} onChange={(e) => setSection(key, { intro: e.target.value } as never)} />
            </div>
          )}
        </div>
      </div>
    );
  };

  const { intro, story, beliefs, people, seo } = data;

  return (
    <div className="space-y-6">
      {loadError && (
        <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 text-sm text-slate-300">
          <p className="font-semibold text-white">Couldn&apos;t load your saved About page, so saving is off</p>
          <p className="mt-1">{loadError}</p>
          <p className="mt-1 text-slate-400">Below is the built-in About page, for reference. Check Overview: the database may not be connected yet.</p>
          <button type="button" onClick={load} className="mt-3 rounded-xl bg-slate-800 px-4 py-2 text-white hover:bg-slate-700">Try again</button>
        </div>
      )}

      {/* Save bar */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/90 px-5 py-3 backdrop-blur">
        <p className="text-sm text-slate-400">
          {dirty ? "You have unsaved changes." : saved ? "Showing your saved About page." : "Showing the built-in About page. Save to start managing it here."}
        </p>
        <div className="flex gap-2">
          <a href="/about" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> View page
          </a>
          {saved && (
            <button type="button" onClick={onReset} disabled={busy} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
            </button>
          )}
          <button type="button" onClick={onSave} disabled={busy || uploading || !dirty || Boolean(loadError)} className="flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            Save About page
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-500">
        &quot;What I&apos;m working on now&quot; lists your current projects automatically (Projects &amp; ventures → &quot;I&apos;m still working on this&quot;). The closing options are the same as the homepage&apos;s, edited in <strong className="text-slate-300">Homepage sections</strong>.
      </p>

      {/* Intro and photo */}
      <section className={card}>
        <h3 className="text-base font-semibold text-white">Intro and photo</h3>
        <div className="grid gap-5 md:grid-cols-[180px_1fr]">
          <div className="space-y-2">
            {intro.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={intro.photo} alt="" className="aspect-[4/5] w-full rounded-2xl border border-slate-800 object-cover object-top" />
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl border border-dashed border-slate-700 text-xs text-slate-500">No photo</div>
            )}
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-3 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-60">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
              {intro.photo ? "Replace photo" : "Upload photo"}
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => uploadPhoto(e.target.files?.[0])} />
            {intro.photo && (
              <button type="button" onClick={() => setSection("intro", { photo: "" })} className="w-full rounded-xl px-3 py-1.5 text-xs text-slate-400 hover:bg-red-500/10 hover:text-red-400">Remove photo</button>
            )}
          </div>
          <div className="space-y-3">
            <div className="grid gap-3 md:grid-cols-[1fr_2fr]">
              <div>
                <label className={label} htmlFor="ab-eyebrow">Small label</label>
                <input id="ab-eyebrow" className={input} value={intro.eyebrow} onChange={(e) => setSection("intro", { eyebrow: e.target.value })} />
              </div>
              <div>
                <label className={label} htmlFor="ab-alt">Photo description (for screen readers)</label>
                <input id="ab-alt" className={input} value={intro.photoAlt} onChange={(e) => setSection("intro", { photoAlt: e.target.value })} />
              </div>
            </div>
            <div>
              <label className={label} htmlFor="ab-title">Heading</label>
              <input id="ab-title" className={input} value={intro.title} onChange={(e) => setSection("intro", { title: e.target.value })} />
            </div>
            <div>
              <label className={label} htmlFor="ab-lead">Introduction</label>
              <textarea id="ab-lead" rows={4} className={input} value={intro.lead} onChange={(e) => setSection("intro", { lead: e.target.value })} />
            </div>
            <div>
              <label className={label} htmlFor="ab-photo">Photo link <span className="text-slate-600">(filled in by Upload, or paste /uploads/… or https://…)</span></label>
              <input id="ab-photo" className={input} value={intro.photo} onChange={(e) => setSection("intro", { photo: e.target.value })} />
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className={card}>
        {header("story", "Your story", false)}
        <div className="space-y-3">
          {story.paragraphs.map((p, i) => (
            <div key={i} className="flex gap-2">
              <textarea aria-label={`Paragraph ${i + 1}`} rows={4} className={input} value={p}
                onChange={(e) => setSection("story", { paragraphs: story.paragraphs.map((x, j) => (j === i ? e.target.value : x)) })} />
              <span className="flex flex-col gap-1">
                <button type="button" disabled={i === 0} onClick={() => setSection("story", { paragraphs: moved(story.paragraphs, i, -1) })} aria-label="Move up" className={iconBtn}><ArrowUp className="h-4 w-4" /></button>
                <button type="button" disabled={i === story.paragraphs.length - 1} onClick={() => setSection("story", { paragraphs: moved(story.paragraphs, i, 1) })} aria-label="Move down" className={iconBtn}><ArrowDown className="h-4 w-4" /></button>
                <button type="button" onClick={() => setSection("story", { paragraphs: story.paragraphs.filter((_, j) => j !== i) })} aria-label="Remove paragraph" className="rounded p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
              </span>
            </div>
          ))}
          {story.paragraphs.length < 8 && (
            <button type="button" onClick={() => setSection("story", { paragraphs: [...story.paragraphs, ""] })} className={addBtn}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add paragraph
            </button>
          )}
        </div>
      </section>

      {/* Beliefs */}
      <section className={card}>
        {header("beliefs", "What I believe", false)}
        <div className="space-y-3">
          {beliefs.items.map((b, i) => {
            const set = (patch: Partial<typeof b>) => setSection("beliefs", { items: beliefs.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            return (
              <div key={i} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-200"><HomeIcon name={b.icon} className="h-4 w-4 text-cyan-400" />{b.title || "New belief"}</span>
                  <span className="flex gap-1">
                    <button type="button" disabled={i === 0} onClick={() => setSection("beliefs", { items: moved(beliefs.items, i, -1) })} aria-label="Move up" className={iconBtn}><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" disabled={i === beliefs.items.length - 1} onClick={() => setSection("beliefs", { items: moved(beliefs.items, i, 1) })} aria-label="Move down" className={iconBtn}><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" onClick={() => setSection("beliefs", { items: beliefs.items.filter((_, j) => j !== i) })} aria-label="Remove belief" className="rounded p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-[180px_1fr]">
                  <div>
                    <label className={label} htmlFor={`b-${i}-icon`}>Icon</label>
                    <select id={`b-${i}-icon`} className={input} value={b.icon} onChange={(e) => set({ icon: e.target.value as typeof b.icon })}>
                      {HOME_ICONS.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label} htmlFor={`b-${i}-title`}>Title</label>
                    <input id={`b-${i}-title`} className={input} value={b.title} onChange={(e) => set({ title: e.target.value })} />
                  </div>
                  <div className="md:col-span-2">
                    <label className={label} htmlFor={`b-${i}-body`}>Text</label>
                    <textarea id={`b-${i}-body`} rows={2} className={input} value={b.body} onChange={(e) => set({ body: e.target.value })} />
                  </div>
                </div>
              </div>
            );
          })}
          {beliefs.items.length < 6 && (
            <button type="button" onClick={() => setSection("beliefs", { items: [...beliefs.items, { icon: "Target", title: "", body: "" }] })} className={addBtn}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add belief
            </button>
          )}
        </div>
      </section>

      <section className={card}>{header("now", "What I'm working on now (current projects, automatic)")}</section>

      {/* People */}
      <section className={card}>
        {header("people", "Who I build with")}
        <div className="space-y-2">
          {people.items.map((p, i) => {
            const set = (patch: Partial<typeof p>) => setSection("people", { items: people.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            return (
              <div key={i} className="grid gap-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 md:grid-cols-[1fr_1.4fr_1fr_auto]">
                <input aria-label="Name" placeholder="Name or organisation" className={input} value={p.name} onChange={(e) => set({ name: e.target.value })} />
                <input aria-label="How you work together" placeholder="How you work together" className={input} value={p.role} onChange={(e) => set({ role: e.target.value })} />
                <input aria-label="Link" placeholder="Link (optional): /projects/… or https://…" className={input} value={p.href} onChange={(e) => set({ href: e.target.value })} />
                <span className="flex gap-1">
                  <button type="button" disabled={i === 0} onClick={() => setSection("people", { items: moved(people.items, i, -1) })} aria-label="Move up" className={iconBtn}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" disabled={i === people.items.length - 1} onClick={() => setSection("people", { items: moved(people.items, i, 1) })} aria-label="Move down" className={iconBtn}><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setSection("people", { items: people.items.filter((_, j) => j !== i) })} aria-label="Remove" className="rounded p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                </span>
              </div>
            );
          })}
          {people.items.length < 12 && (
            <button type="button" onClick={() => setSection("people", { items: [...people.items, { name: "", role: "", href: "" }] })} className={addBtn}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add person or organisation
            </button>
          )}
        </div>
      </section>

      <section className={card}>{header("cta", "Closing call to action (options come from the homepage)")}</section>

      {/* Google */}
      <section className={card}>
        <h3 className="text-base font-semibold text-white">How the page appears on Google</h3>
        <div className="grid gap-3 md:grid-cols-[1fr_2fr]">
          <div>
            <label className={label} htmlFor="ab-seo-title">Page title <span className="text-slate-600">(max 70)</span></label>
            <input id="ab-seo-title" className={input} value={seo.title} onChange={(e) => setSection("seo", { title: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="ab-seo-desc">Description <span className="text-slate-600">(max 300)</span></label>
            <textarea id="ab-seo-desc" rows={2} className={input} value={seo.description} onChange={(e) => setSection("seo", { description: e.target.value })} />
          </div>
        </div>
      </section>
    </div>
  );
}
