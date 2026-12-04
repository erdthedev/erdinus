import { useEffect, useState, type ReactNode } from "react";
import Admin from "./Admin";
import { defaultEntries, defaultProfile, defaultProjects, supabase } from "./lib";
import type { ContentItem, Profile } from "./lib";

const formatDate = (item: ContentItem) => {
  const value = item.published_at || item.created_at;
  return value ? new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";
};
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((t, i) => <p key={i}>{t}</p>);
const external = { target: "_blank", rel: "noreferrer" };

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [projects, setProjects] = useState(defaultProjects);
  const [entries, setEntries] = useState(defaultEntries);
  const [posts, setPosts] = useState<ContentItem[]>([]);
  const [lab, setLab] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const path = window.location.pathname;
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const article = path.match(/^\/(blog|lab)\/([^/]+)\/?$/);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("erdinus-theme", dark ? "dark" : "light"); } catch { /* penyimpanan diblokir */ }
  }, [dark]);

  useEffect(() => {
    if (!supabase || isAdmin) return;
    let alive = true;
    const published = (table: string) => supabase!.from(table).select("*").eq("published", true);
    const load = async () => {
      const [pr, p, e, a, l] = await Promise.all([
        supabase!.from("profile").select("*").maybeSingle(),
        published("projects").order("sort_order").order("created_at", { ascending: false }),
        published("entries").order("sort_order"),
        published("posts").order("published_at", { ascending: false }),
        published("lab_entries").order("created_at", { ascending: false })
      ]);
      if (!alive) return;
      if (pr.data) setProfile(pr.data as Profile);
      if (!p.error) setProjects(p.data as ContentItem[]);
      if (!e.error) setEntries(e.data as ContentItem[]);
      if (!a.error) setPosts(a.data as ContentItem[]);
      if (!l.error) setLab(l.data as ContentItem[]);
      setLoading(false);
    };
    void load().catch(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [isAdmin]);

  if (isAdmin) return <Admin dark={dark} setDark={setDark} />;

  const of = (section: ContentItem["section"]) => entries.filter(x => x.section === section);
  const home = article ? "/" : "";
  const nav = [
    ["Tentang", "about"],
    ...(posts.length ? [["Tulisan", "journal"]] : []),
    ...(projects.length ? [["Proyek", "projects"]] : []),
    ...(of("experience").length ? [["Pengalaman", "experience"]] : []),
    ["Kontak", "contact"]
  ];

  return <div className="page">
    <a className="skip" href="#main">Lompat ke konten</a>
    <header className="top">
      <a className="logo" href={home || "#"}>{profile.name}</a>
      <nav className={menu ? "nav open" : "nav"}>{nav.map(([label, id]) => <a key={id} href={`${home}#${id}`} onClick={() => setMenu(false)}>{label}</a>)}</nav>
      <button className="chip" onClick={() => setDark(!dark)}>{dark ? "Terang" : "Gelap"}</button>
      <button className="chip menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? "Tutup" : "Menu"}</button>
    </header>

    {article ? <Article item={(article[1] === "blog" ? posts : lab).find(x => x.slug === article[2])} loading={loading} /> : <main id="main">
      <section className={profile.photo_url ? "intro with-photo" : "intro"}>
        <div>
          <p className="eyebrow">{profile.headline}</p>
          <h1>Halo, saya {profile.name}.</h1>
          <p className="lead">{profile.intro}</p>
          <p className="muted">{profile.location}</p>
        </div>
        {profile.photo_url && <img src={profile.photo_url} alt={`Foto ${profile.name}`} />}
      </section>

      <Section id="about" title="Tentang">
        <div className="prose">{paragraphs(profile.about)}</div>
        {of("skill").length > 0 && <dl className="skills">{of("skill").map(s => <div key={s.id}><dt>{s.title}</dt><dd>{s.description}</dd></div>)}</dl>}
      </Section>

      {posts.length > 0 && <Writing id="journal" title="Tulisan" base="blog" items={posts} />}

      {projects.length > 0 && <Section id="projects" title="Proyek">
        <div className="projects">{projects.map(p => <article key={p.id}>
          {p.cover_image && <img src={p.cover_image} alt="" loading="lazy" />}
          <p className="eyebrow">{p.category}</p>
          <h3>{p.url ? <a href={p.url} {...external}>{p.title} ↗</a> : p.title}</h3>
          <p>{p.description}</p>
        </article>)}</div>
      </Section>}

      {lab.length > 0 && <Writing id="lab" title="Lab" base="lab" items={lab} />}

      {of("experience").length > 0 && <Section id="experience" title="Pengalaman"><Timeline items={of("experience")} /></Section>}
      {of("education").length > 0 && <Section id="education" title="Pendidikan"><Timeline items={of("education")} /></Section>}
      {of("certification").length > 0 && <Section id="certifications" title="Sertifikasi">
        <ul className="certs">{of("certification").map(c => <li key={c.id}>{c.url ? <a href={c.url} {...external}>{c.title} ↗</a> : c.title}{c.period && <span className="muted"> · {c.period}</span>}</li>)}</ul>
      </Section>}
    </main>}

    <footer id="contact">
      <h2>Mari berbincang.</h2>
      <div className="links">
        {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
        {profile.linkedin && <a href={profile.linkedin} {...external}>LinkedIn ↗</a>}
        {profile.github && <a href={profile.github} {...external}>GitHub ↗</a>}
      </div>
      <p className="muted">© {new Date().getFullYear()} {profile.name}</p>
    </footer>
  </div>;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="row" id={id}><h2>{title}</h2><div>{children}</div></section>;
}

function Timeline({ items }: { items: ContentItem[] }) {
  return <div className="list">{items.map(x => <article key={x.id}>
    <p className="eyebrow">{x.period}</p><h3>{x.title}</h3><p>{x.subtitle}</p>
    {x.description && <p className="muted">{x.description}</p>}
  </article>)}</div>;
}

function Writing({ id, title, base, items }: { id: string; title: string; base: "blog" | "lab"; items: ContentItem[] }) {
  return <Section id={id} title={title}><div className="list">{items.map(x => {
    const href = x.content?.trim() ? `/${base}/${x.slug}` : x.url;
    return <article key={x.id}>
      <p className="eyebrow">{[x.category, formatDate(x)].filter(Boolean).join(" · ")}</p>
      <h3>{href ? <a href={href}>{x.title}</a> : x.title}</h3>
      <p className="muted">{x.description}</p>
    </article>;
  })}</div></Section>;
}

function Article({ item, loading }: { item?: ContentItem; loading: boolean }) {
  useEffect(() => { if (item) document.title = `${item.title} — Erdinus`; }, [item]);
  return <main id="main" className="article">
    <a href="/">← Beranda</a>
    {!item ? <h1>{loading ? "Memuat…" : "Tulisan tidak ditemukan."}</h1> : <article>
      <p className="eyebrow">{[item.category, formatDate(item)].filter(Boolean).join(" · ")}</p>
      <h1>{item.title}</h1>
      {item.cover_image && <img src={item.cover_image} alt="" />}
      <div className="prose">{paragraphs(item.content || item.description)}</div>
      {item.url && <a href={item.url} target="_blank" rel="noreferrer">Tautan terkait ↗</a>}
    </article>}
  </main>;
}
