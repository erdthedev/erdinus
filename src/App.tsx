import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, Github, Linkedin, LockKeyhole, LogOut, Menu, Moon, Plus, Pencil, Sun, Trash2, FlaskConical, X } from "lucide-react";
import { demoLab, demoPosts, demoProjects, supabase, supabaseReady } from "./lib";
import type { ContentItem, ContentKind } from "./lib";

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("erdinus-theme") === "dark");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState<ContentItem[]>(demoProjects);
  const [posts, setPosts] = useState<ContentItem[]>(demoPosts);
  const [lab, setLab] = useState<ContentItem[]>(demoLab);
  const isAdminPath = window.location.pathname.startsWith("/admin");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("erdinus-theme", dark ? "dark" : "light");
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
        if (!p.error && p.data?.length) setProjects(p.data as ContentItem[]);
        if (!a.error && a.data?.length) setPosts(a.data as ContentItem[]);
        if (!l.error && l.data?.length) setLab(l.data as ContentItem[]);
      }
    };
    void load();
    return () => { alive = false; };
  }, []);

  if (isAdminPath) return <Admin dark={dark} setDark={setDark} />;

  const nav = [
    ["Beranda", "#home"], ["Tentang", "#about"], ["Keahlian", "#skills"],
    ["Portfolio", "#projects"], ["Pendidikan", "#education"],
    ["Pengalaman", "#experience"], ["Blog", "#journal"], ["Kontak", "#contact"]
  ];

  return <div className="personal-site erdinus-classic">
    <header className="classic-header">
      <a className="classic-brand" href="#home">ERDINUS<span>.</span></a>
      <button className="classic-menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Buka menu">{mobileOpen ? <X/> : <Menu/>}</button>
      <nav className={mobileOpen ? "classic-nav classic-nav-open" : "classic-nav"}>
        {nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMobileOpen(false)}>{label}</a>)}
      </nav>
      <button className="classic-theme" onClick={() => setDark(!dark)} aria-label="Ganti tema">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
    </header>

    <main>
      <section className="classic-hero" id="home">
        <div className="classic-hero-copy">
          <span className="classic-greeting">Halo, saya</span>
          <h1>Erdinus <span>Chain</span></h1>
          <h2>Informatics Graduate <i>·</i> IT & Finance Administration</h2>
          <p>Saya tertarik pada pengembangan web, produk digital, dan bagaimana teknologi bisa membantu pekerjaan sehari-hari menjadi lebih sederhana.</p>
          <div className="classic-actions">
            <a className="classic-primary" href="#projects">Lihat Portfolio <ArrowUpRight size={17}/></a>
            <a className="classic-secondary" href="#contact">Hubungi Saya</a>
          </div>
          <div className="classic-location"><span/> Yogyakarta, Indonesia</div>
        </div>
        <div className="classic-profile-wrap">
          <div className="classic-profile-frame">
            <div className="classic-profile-placeholder"><span>E.</span></div>
            <div className="classic-profile-caption"><strong>Erdinus Chain</strong><span>Personal website</span></div>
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
            <p>Saya lulusan Informatika dari Universitas Mercu Buana Yogyakarta. Saat ini saya bekerja di Lingkar Organik Indonesia, dengan pengalaman yang menggabungkan administrasi keuangan, operasional, dan dukungan teknologi informasi.</p>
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
          <article><h3>Web Development</h3><div className="classic-tags"><span>PHP</span><span>Laravel</span><span>MySQL</span><span>HTML & CSS</span><span>JavaScript</span></div></article>
          <article><h3>Tools & Productivity</h3><div className="classic-tags"><span>Git & GitHub</span><span>Supabase</span><span>Cloudflare</span><span>Microsoft Excel</span></div></article>
          <article><h3>Finance & Operations</h3><div className="classic-tags"><span>Mekari Jurnal</span><span>Administrasi Keuangan</span><span>Rekapitulasi Data</span><span>Pelaporan</span></div></article>
        </div>
      </section>

      <section className="classic-section" id="projects">
        <div className="classic-section-title"><span>Portfolio</span><h2>Beberapa hal yang saya kerjakan.</h2><p>Proyek pribadi dan eksplorasi yang pernah saya bangun.</p></div>
        <div className="classic-project-grid">{projects.map((p,i)=><article className="classic-project-card" key={p.id}>
          <a className={p.cover_image ? "classic-project-image has-cover" : "classic-project-image"} href={p.url || "#"} target={p.url ? "_blank" : undefined} rel={p.url ? "noreferrer" : undefined}>
            {p.cover_image ? <img src={p.cover_image} alt={p.title}/> : <div className={i%2===0?"classic-project-art art-blue":"classic-project-art art-warm"}><span>{p.title.slice(0,1)}</span><small>{p.category || "PROJECT"}</small></div>}
            <span className="classic-project-arrow"><ArrowUpRight size={18}/></span>
          </a>
          <div className="classic-project-text"><span>{p.category || "Project"}</span><h3>{p.title}</h3><p>{p.description}</p>{p.url && <a href={p.url} target="_blank" rel="noreferrer">Lihat proyek <ArrowUpRight size={14}/></a>}</div>
        </article>)}</div>
        {projects.length===0 && <p className="classic-empty">Belum ada proyek yang ditampilkan.</p>}
      </section>

      <section className="classic-section classic-timeline-section" id="education">
        <div className="classic-section-title"><span>Pendidikan</span><h2>Riwayat pendidikan.</h2></div>
        <div className="classic-timeline">
          <article><span className="classic-period">2020 — 2025</span><div><h3>Universitas Mercu Buana Yogyakarta</h3><p>S1 Informatika · Sarjana Komputer (S.Kom.)</p></div></article>
        </div>
      </section>

      <section className="classic-section classic-timeline-section" id="experience">
        <div className="classic-section-title"><span>Pengalaman</span><h2>Pengalaman kerja.</h2></div>
        <div className="classic-timeline">
          <article><span className="classic-period">2025 — Sekarang</span><div><h3>PT Lingkar Organik Indonesia</h3><p>Administrasi Keuangan & Dukungan TI</p><p className="classic-detail">Mengelola administrasi dan rekapitulasi keuangan, menggunakan Mekari Jurnal, serta membantu kebutuhan teknologi dan operasional.</p></div></article>
          <article><span className="classic-period">2021 — 2023</span><div><h3>Lingkar Organik Indonesia</h3><p>Operasional Packing House</p><p className="classic-detail">Terlibat dalam kegiatan operasional, penanganan produk, pengemasan, dan pelabelan.</p></div></article>
        </div>
      </section>

      <section className="classic-section" id="journal">
        <div className="classic-section-title"><span>Blog</span><h2>Catatan dan tulisan.</h2><p>Hal-hal yang ingin saya simpan dan bagikan.</p></div>
        <div className="classic-blog-list">{posts.map(post=><article key={post.id}><div><span>{post.category || "Tulisan"}{post.created_at ? " · " + new Date(post.created_at).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}) : ""}</span><h3>{post.title}</h3><p>{post.description}</p></div><a href={post.url || "#"} aria-label={"Baca "+post.title}><ArrowUpRight size={19}/></a></article>)}</div>
        {posts.length===0 && <p className="classic-empty">Tulisan akan ditambahkan di sini.</p>}
      </section>

      {lab.length>0 && <section className="classic-section" id="lab"><div className="classic-section-title"><span>Lab</span><h2>Eksperimen kecil.</h2></div><div className="classic-blog-list">{lab.map(item=><article key={item.id}><div><span>{item.category || "Eksperimen"}</span><h3>{item.title}</h3><p>{item.description}</p></div><FlaskConical size={19}/></article>)}</div></section>}

      <section className="classic-contact" id="contact"><div><span>Kontak</span><h2>Ada yang ingin<br/>dibicarakan?</h2><p>Silakan hubungi saya untuk diskusi, kolaborasi, atau sekadar bertukar ide.</p></div><div className="classic-contact-links"><a href="mailto:erdinus.chain@gmail.com">Email <ArrowUpRight size={17}/></a><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={17}/></a><a href="https://github.com/erdthedev" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={17}/></a></div></section>
    </main>

    <footer className="classic-footer"><a className="classic-brand" href="#home">ERDINUS<span>.</span></a><span>© {new Date().getFullYear()} Erdinus Chain</span><a href="#home">Kembali ke atas ↑</a><a className="classic-admin" href="/admin" aria-label="Admin"><LockKeyhole size={14}/></a></footer>
  </div>;
}

function Admin({dark,setDark}:{dark:boolean;setDark:(v:boolean)=>void}) {
  const [session,setSession] = useState<any>(null);
  const [allowed,setAllowed] = useState(false);
  const [checking,setChecking] = useState(true);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [kind,setKind] = useState<ContentKind>("projects");
  const [items,setItems] = useState<ContentItem[]>([]);
  const [editing,setEditing] = useState<ContentItem|null>(null);
  const [form,setForm] = useState({title:"",slug:"",description:"",category:"",url:"",cover_image:"",published:true});
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");

  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getSession().then(({data})=>setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s)=>setSession(s));
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(() => {
    let live=true;
    const check=async()=>{
      if (!supabase || !session?.user) {setAllowed(false);setChecking(false);return;}
      const {data,error:err}=await supabase.from("admin_users").select("user_id").eq("user_id",session.user.id).maybeSingle();
      if(live){setAllowed(Boolean(data)&&!err);setChecking(false);}
    };
    void check();
    return ()=>{live=false;};
  },[session]);
  const loadItems=async()=>{
    if(!supabase||!allowed)return;
    const {data,error:err}=await supabase.from(kind).select("*").order("created_at",{ascending:false});
    if(err){setError(err.message);return;}
    setItems((data||[]) as ContentItem[]);
  };
  useEffect(()=>{void loadItems();},[kind,allowed]);
  const heading=useMemo(()=>kind==="projects"?"Projects":kind==="posts"?"Journal":"Lab entries",[kind]);
  const login=async(e:FormEvent)=>{
    e.preventDefault();setError("");
    if(!supabase){setError("Supabase belum dikonfigurasi. Tambahkan environment variables di Cloudflare Pages.");return;}
    const {error:err}=await supabase.auth.signInWithPassword({email,password});
    if(err)setError(err.message);
  };
  const save=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase)return;setBusy(true);setError("");
    const payload={...form,slug:form.slug||slugify(form.title),updated_at:new Date().toISOString()};
    const result=editing?await supabase.from(kind).update(payload).eq("id",editing.id):await supabase.from(kind).insert(payload);
    setBusy(false);
    if(result.error){setError(result.error.message);return;}
    setNotice("Konten berhasil disimpan.");setEditing(null);setForm({title:"",slug:"",description:"",category:"",url:"",cover_image:"",published:true});void loadItems();
  };
  const startEdit=(item:ContentItem)=>{
    setEditing(item);setForm({title:item.title,slug:item.slug,description:item.description,category:item.category||"",url:item.url||"",cover_image:item.cover_image||"",published:Boolean(item.published)});
  };
  const remove=async(id:string)=>{
    if(!supabase||!window.confirm("Hapus konten ini?"))return;
    const {error:err}=await supabase.from(kind).delete().eq("id",id);
    if(err)setError(err.message);else{setNotice("Konten dihapus.");void loadItems();}
  };
  const logout=async()=>{await supabase?.auth.signOut();setSession(null);setAllowed(false);};
  if(checking)return <div className="admin-screen"><p>Memeriksa sesi…</p></div>;
  if(!session||!allowed)return <div className="admin-screen"><div className="admin-login"><a className="brand" href="/"><span className="brand-mark">E.</span><span>ERDINUS<small>PERSONAL SPACE</small></span></a><div className="login-icon"><LockKeyhole/></div><span className="section-kicker">PRIVATE AREA / ADMIN</span><h1>Welcome<br/><em>back.</em></h1><p>Masuk untuk mengelola konten website.</p>{!supabaseReady&&<div className="notice warning">Supabase belum terhubung. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Cloudflare Pages, lalu deploy ulang.</div>}<form onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="btn-primary" type="submit">Sign in <ArrowUpRight size={16}/></button></form>{error&&<p className="error-text">{error}</p>}<a className="back-link" href="/">← Back to website</a></div></div>;
  return <div className="admin-shell"><header className="admin-top"><a className="brand" href="/"><span className="brand-mark">E.</span><span>ERDINUS<small>CONTENT STUDIO</small></span></a><span className="section-kicker">CONTENT MANAGEMENT</span><div><button className="theme-toggle" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button><button className="theme-toggle" onClick={logout} aria-label="Sign out"><LogOut/></button></div></header><div className="admin-layout"><aside className="admin-sidebar"><span className="section-kicker">WORKSPACE</span>{(["projects","posts","lab_entries"] as ContentKind[]).map(k=><button className={kind===k?"active":""} key={k} onClick={()=>{setKind(k);setEditing(null);}}>{k==="projects"?"Projects":k==="posts"?"Journal":"Lab"}</button>)}<a href="/">← View website</a></aside><main className="admin-main"><div className="admin-heading"><div><span className="section-kicker">MANAGE CONTENT</span><h1>{heading}</h1></div><button className="btn-primary" onClick={()=>{setEditing(null);setForm({title:"",slug:"",description:"",category:"",url:"",cover_image:"",published:true});}}><Plus size={16}/> New item</button></div>{notice&&<div className="notice">{notice}</div>}{error&&<p className="error-text">{error}</p>}<div className="admin-content-grid"><section className="admin-items">{items.map(item=><article className="admin-item" key={item.id}><div><span className={item.published?"publish-state published":"publish-state"}>{item.published?"Published":"Draft"}</span><h3>{item.title}</h3><p>{item.description}</p></div><div className="admin-item-actions"><button className="theme-toggle" onClick={()=>startEdit(item)} aria-label="Edit"><Pencil size={16}/></button><button className="theme-toggle danger" onClick={()=>void remove(item.id)} aria-label="Delete"><Trash2 size={16}/></button></div></article>)}{items.length===0&&<p className="empty-state">Belum ada konten. Tambahkan item pertama.</p>}</section><form className="editor-form" onSubmit={save}><span className="section-kicker">{editing?"EDIT ITEM":"NEW ITEM"}</span><h2>{editing?"Update content":"Create content"}</h2><label>Title<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></label><label>Slug<input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="otomatis-dari-judul"/></label><label>Description<textarea rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required/></label><label>Category<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>Link / URL<input type="url" value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://"/></label><label>Cover image URL<input type="url" value={form.cover_image} onChange={e=>setForm({...form,cover_image:e.target.value})} placeholder="https://"/></label><label className="check-label"><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Publish immediately</label><button className="btn-primary" disabled={busy} type="submit">{busy?"Saving…":"Save content"} <ArrowUpRight size={16}/></button>{editing&&<button className="plain-btn" type="button" onClick={()=>setEditing(null)}>Cancel edit</button>}</form></div></main></div></div>;
}
function slugify(s:string){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
export default App;
