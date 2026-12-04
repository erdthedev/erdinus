import { useEffect, useState } from "react";
import Admin from "./Admin";
import { ArrowUpRight, Github, Linkedin, Menu, Moon, Sun, X } from "lucide-react";
import { demoProjects, supabase } from "./lib";
import type { ContentItem } from "./lib";

function App() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState<ContentItem[]>(demoProjects);
  const [posts, setPosts] = useState<ContentItem[]>([]);
  const [lab, setLab] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const path = window.location.pathname;
  const isAdminPath = path === "/admin" || path.startsWith("/admin/");
  const article = path.match(/^\/(blog|lab)\/([^/]+)\/?$/);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("erdinus-theme", dark ? "dark" : "light"); } catch { /* penyimpanan diblokir */ }
  }, [dark]);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    const load = async () => {
      const [p, a, l] = await Promise.all([
        supabase!.from("projects").select("*").eq("published", true).not("slug", "in", '("lo-sales","lo-facility")').order("sort_order").order("created_at", { ascending: false }),
        supabase!.from("posts").select("*").eq("published", true).order("published_at", { ascending: false }),
        supabase!.from("lab_entries").select("*").eq("published", true).order("created_at", { ascending: false })
      ]);
      if (alive) {
        if (!p.error) setProjects(p.data as ContentItem[]);
        if (!a.error) setPosts(a.data as ContentItem[]);
        if (!l.error) setLab(l.data as ContentItem[]);
        setLoading(false);
      }
    };
    void load().catch(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  if (isAdminPath) return <Admin dark={dark} setDark={setDark} />;

  const nav = [
    ["Tentang", "about"], ["Keahlian", "skills"], ["Portfolio", "projects"],
    ["Pengalaman", "experience"], ["Pendidikan", "education"],
    ...(posts.length ? [["Blog", "journal"]] : []),
    ...(lab.length ? [["Lab", "lab"]] : []),
    ["Kontak", "contact"]
  ];
  const home = article ? "/" : "";

  return <div className="site">
    <a className="skip-link" href="#main">Lompat ke konten</a>
    <header className="classic-header">
      <a className="classic-brand" href={home + "#home"}>ERDINUS<span>.</span></a>
      <button className="classic-menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? "Tutup menu" : "Buka menu"} aria-expanded={mobileOpen}>{mobileOpen ? <X/> : <Menu/>}</button>
      <nav className={mobileOpen ? "classic-nav classic-nav-open" : "classic-nav"}>
        {nav.map(([label, id]) => <a key={id} href={home + "#" + id} onClick={() => setMobileOpen(false)}>{label}</a>)}
      </nav>
      <button className="classic-theme" onClick={() => setDark(!dark)} aria-label="Ganti tema">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
    </header>

    {article ? <Article item={(article[1] === "blog" ? posts : lab).find(x => x.slug === article[2])} loading={loading}/> : <main id="main">
      <section className="classic-hero" id="home">
        <div className="classic-hero-copy">
          <span className="classic-greeting">Halo, saya</span>
          <h1>Erdinus<span>.</span></h1>
          <h2>Informatics Graduate <i>·</i> IT & Finance Administration</h2>
          <p>Saya tertarik pada pengembangan web, produk digital, dan bagaimana teknologi bisa membantu pekerjaan sehari-hari menjadi lebih sederhana.</p>
          <div className="classic-actions">
            <a className="classic-primary" href="#projects">Lihat Portfolio <ArrowUpRight size={17}/></a>
            <a className="classic-secondary" href="#contact">Hubungi Saya</a>
          </div>
          <div className="classic-location"><span/> Sleman, Yogyakarta, Indonesia</div>
        </div>
        <div className="classic-profile-wrap">
          <div className="classic-profile-frame">
            <div className="classic-profile-placeholder"><span>E.</span></div>
            <div className="classic-profile-caption"><strong>Erdinus</strong><span>Personal website</span></div>
          </div>
          <span className="classic-profile-decoration decoration-one"/>
          <span className="classic-profile-decoration decoration-two"/>
        </div>
      </section>

      <section className="classic-section" id="about">
        <div className="classic-section-title"><span>Tentang Saya</span><h2>Kenalan lebih dekat.</h2></div>
        <div className="classic-about-grid">
          <p className="classic-about-lead">Saya suka belajar, mencoba hal baru, dan mencari cara agar teknologi bisa menyelesaikan masalah yang nyata.</p>
          <div className="classic-about-copy">
            <p>Saya lulusan Informatika dari Universitas Mercu Buana Yogyakarta. Saat ini saya bekerja sebagai Finance Administrator di Lingkar Organik, dengan pengalaman di administrasi keuangan, operasional bisnis, dan pengembangan web.</p>
            <p>Di luar pekerjaan, saya senang mengembangkan website dan aplikasi kecil, mengeksplorasi ide produk digital, serta mendokumentasikan hal-hal yang sedang saya pelajari.</p>
            <div className="classic-socials">
              <a href="https://github.com/erdthedev" target="_blank" rel="noreferrer"><Github size={16}/> GitHub <ArrowUpRight size={13}/></a>
              <a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></a>
            </div>
          </div>
        </div>
      </section>

      <section className="classic-section classic-skills" id="skills">
        <div className="classic-section-title"><span>Keahlian</span><h2>Tools yang pernah saya gunakan.</h2></div>
        <div className="classic-skill-groups">
          <article><h3>Web Development</h3><div className="classic-tags"><span>PHP</span><span>Laravel</span><span>MySQL</span><span>PostgreSQL</span><span>HTML & CSS</span><span>JavaScript</span></div></article>
          <article><h3>Tools & Productivity</h3><div className="classic-tags"><span>Git & GitHub</span><span>Supabase</span><span>Cloudflare</span><span>Microsoft Excel</span></div></article>
          <article><h3>Finance & Operations</h3><div className="classic-tags"><span>Mekari Jurnal</span><span>Administrasi Keuangan</span><span>Rekapitulasi Data</span><span>Pelaporan</span></div></article>
        </div>
      </section>

      <section className="classic-section" id="projects">
        <div className="classic-section-title"><span>Portfolio</span><h2>Beberapa hal yang saya kerjakan.</h2><p>Proyek pribadi dan eksplorasi yang pernah saya bangun.</p></div>
        <div className="classic-project-grid">{projects.map((p,i)=>{
          const visual = <>
            {p.cover_image ? <img src={p.cover_image} alt="" loading="lazy"/> : <div className={i%2===0?"classic-project-art art-blue":"classic-project-art art-warm"}><span>{p.title.slice(0,1)}</span></div>}
            {p.url && <span className="classic-project-arrow"><ArrowUpRight size={18}/></span>}
          </>;
          return <article className="classic-project-card" key={p.id}>
            {p.url ? <a className="classic-project-image" href={p.url} target="_blank" rel="noreferrer" aria-label={"Buka " + p.title}>{visual}</a> : <div className="classic-project-image">{visual}</div>}
            <div className="classic-project-text"><span>{p.category || "Proyek"}</span><h3>{p.title}</h3><p>{p.description}</p>{p.url && <a href={p.url} target="_blank" rel="noreferrer">Lihat proyek <ArrowUpRight size={14}/></a>}</div>
          </article>;
        })}</div>
        {projects.length===0 && <p className="classic-empty">Belum ada proyek yang ditampilkan.</p>}
      </section>

      <section className="classic-section classic-timeline-section" id="experience">
        <div className="classic-section-title"><span>Pengalaman</span><h2>Pengalaman kerja.</h2></div>
        <div className="classic-timeline">
          <article><span className="classic-period">Mar 2021 — Sekarang</span><div><h3>Lingkar Organik</h3><p>Finance Administrator · Sleman, Yogyakarta</p><p className="classic-detail">Mengelola administrasi penjualan (sales order, dokumen pengiriman, ongkos kirim, invoice, dan verifikasi uang muka), pencatatan di Mekari Jurnal, laporan penjualan dan validasi data keuangan, membantu administrasi pajak termasuk faktur PPN keluaran, serta mendukung operasional lewat pengelolaan data dan alat digital.</p></div></article>
          <article><span className="classic-period">Jul 2019</span><div><h3>LKP Teknosmart Computer Course</h3><p>Teknisi Komputer · Pematangsiantar</p><p className="classic-detail">Instal ulang sistem operasi, memasang dan mengonfigurasi aplikasi, serta membantu perawatan dan troubleshooting komputer.</p></div></article>
          <article><span className="classic-period">Apr 2018</span><div><h3>Primekom</h3><p>Teknisi Komputer · Pematangsiantar</p><p className="classic-detail">Perawatan komputer, instalasi sistem operasi dan aplikasi, serta diagnosis masalah perangkat keras dan lunak.</p></div></article>
        </div>
      </section>

      <section className="classic-section classic-timeline-section" id="education">
        <div className="classic-section-title"><span>Pendidikan</span><h2>Riwayat pendidikan.</h2></div>
        <div className="classic-timeline">
          <article><span className="classic-period">Sep 2021 — Agu 2025</span><div><h3>Universitas Mercu Buana Yogyakarta</h3><p>S1 Informatika · Sarjana Komputer (S.Kom.)</p></div></article>
          <article><span className="classic-period">Jun 2018 — Apr 2020</span><div><h3>SMK GKPI 1 Pematangsiantar</h3><p>Teknik Komputer dan Jaringan</p></div></article>
        </div>
      </section>

      <section className="classic-section" id="certifications">
        <div className="classic-section-title"><span>Sertifikasi</span><h2>Pelatihan dan sertifikat.</h2></div>
        <div className="classic-tags"><span>PHP dan MySQL</span><span>Laravel Framework</span><span>Membangun Aplikasi Gen AI dengan Microsoft Azure</span><span>Belajar Penerapan Data Science dengan Microsoft Fabric</span><span>Gemini di Gmail</span></div>
      </section>

      {posts.length>0 && <EntryList id="journal" base="blog" label="Blog" title="Catatan dan tulisan." items={posts}/>}
      {lab.length>0 && <EntryList id="lab" base="lab" label="Lab" title="Eksperimen kecil." items={lab}/>}

      <section className="classic-contact" id="contact"><div><span>Kontak</span><h2>Ada yang ingin<br/>dibicarakan?</h2><p>Silakan hubungi saya untuk diskusi, kolaborasi, atau sekadar bertukar ide.</p></div><div className="classic-contact-links"><a href="mailto:erdinus19@gmail.com">Email <ArrowUpRight size={17}/></a><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={17}/></a><a href="https://github.com/erdthedev" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={17}/></a></div></section>
    </main>}

    <footer className="classic-footer"><a className="classic-brand" href={home + "#home"}>ERDINUS<span>.</span></a><span>© {new Date().getFullYear()} Erdinus</span><a href="#">Kembali ke atas ↑</a></footer>
  </div>;
}

const entryDate = (item: ContentItem) => {
  const value = item.published_at || item.created_at;
  return value ? " · " + new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";
};

function EntryList({ id, base, label, title, items }: { id: string; base: "blog" | "lab"; label: string; title: string; items: ContentItem[] }) {
  return <section className="classic-section" id={id}>
    <div className="classic-section-title"><span>{label}</span><h2>{title}</h2></div>
    <div className="classic-blog-list">{items.map(item => {
      const href = item.content?.trim() ? `/${base}/${item.slug}` : item.url;
      return <article key={item.id}>
        <div><span>{item.category || label}{entryDate(item)}</span><h3>{item.title}</h3><p>{item.description}</p></div>
        {href && <a href={href} aria-label={"Baca " + item.title}><ArrowUpRight size={19}/></a>}
      </article>;
    })}</div>
  </section>;
}

function Article({ item, loading }: { item?: ContentItem; loading: boolean }) {
  useEffect(() => { if (item) document.title = item.title + " — Erdinus"; }, [item]);
  return <main id="main" className="article">
    <a href="/">← Kembali ke beranda</a>
    {!item ? <h1>{loading ? "Memuat…" : "Tulisan tidak ditemukan."}</h1> : <article>
      <span>{item.category || "Tulisan"}{entryDate(item)}</span>
      <h1>{item.title}</h1>
      {(item.content || item.description).split(/\n\s*\n/).map((text, i) => <p key={i}>{text}</p>)}
      {item.url && <a href={item.url} target="_blank" rel="noreferrer">Buka tautan terkait <ArrowUpRight size={14}/></a>}
    </article>}
  </main>;
}

export default App;
