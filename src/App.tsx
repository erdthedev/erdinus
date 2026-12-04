import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, BookOpen, BriefcaseBusiness, Github, Home, Layers3, Linkedin, LockKeyhole, LogOut, Menu, Moon, Plus, Pencil, Sun, Trash2, X, FlaskConical, UserRound, Sparkles } from "lucide-react";
import { demoLab, demoPosts, demoProjects, supabase, supabaseReady } from "./lib";
import type { ContentItem, ContentKind } from "./lib";

const sections = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "about", label: "About", icon: UserRound },
  { id: "work", label: "Projects", icon: BriefcaseBusiness },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "lab", label: "Lab", icon: FlaskConical },
  { id: "now", label: "Now", icon: Activity }
];

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("erdinus-theme") === "dark");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState<ContentItem[]>(demoProjects);
  const [posts, setPosts] = useState<ContentItem[]>(demoPosts);
  const [lab, setLab] = useState<ContentItem[]>(demoLab);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState("overview");
  const isAdminPath = window.location.pathname.startsWith("/admin");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("erdinus-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    const load = async () => {
      setLoading(true);
      const [p, a, l] = await Promise.all([
        supabase!.from("projects").select("*").eq("published", true).not("slug", "in", '("lo-sales","lo-facility")').order("sort_order").order("created_at", { ascending: false }),
        supabase!.from("posts").select("*").eq("published", true).order("published_at", { ascending: false }),
        supabase!.from("lab_entries").select("*").eq("published", true).order("created_at", { ascending: false })
      ]);
      if (alive) {
        if (!p.error && p.data) setProjects(p.data as ContentItem[]);
        if (!a.error && a.data) setPosts(a.data as ContentItem[]);
        if (!l.error && l.data) setLab(l.data as ContentItem[]);
        setLoading(false);
      }
    };
    void load();
    return () => { alive = false; };
  }, []);

  if (isAdminPath) return <Admin dark={dark} setDark={setDark} />;

  const jump = (id: string) => {
    setActive(id);
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <a className="brand" href="#overview" onClick={() => jump("overview")}><span className="brand-mark">E.</span><span>ERDINUS<small>PERSONAL SPACE</small></span></a>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">{sections.map(item => {
        const Icon = item.icon;
        return <button key={item.id} className={active === item.id ? "side-link active" : "side-link"} onClick={() => jump(item.id)}><Icon size={17}/><span>{item.label}</span>{item.id === "work" && <small>{projects.length}</small>}</button>;
      })}</nav>
      <div className="sidebar-bottom">
        <div className="availability"><span className="status-dot"/><div><b>Available for ideas</b><small>Yogyakarta, Indonesia</small></div></div>
        <a className="side-social" href="https://github.com/erdthedev" target="_blank" rel="noreferrer"><Github size={16}/> GitHub <ArrowUpRight size={13}/></a>
        <a className="side-social" href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></a>
        <a className="admin-shortcut" href="/admin"><LockKeyhole size={14}/> Admin access</a>
      </div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
    <div className="main-area">
      <header className="app-topbar">
        <div className="top-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><span className="breadcrumb">Workspace <span>/</span> {sections.find(s => s.id === active)?.label || "Overview"}</span></div>
        <div className="top-right"><span className="live-chip"><i/> PERSONAL WEBSITE</span><button className="theme-toggle" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button><a className="avatar" href="#about">E</a></div>
      </header>
      <main className="dashboard-content">
        <section id="overview" className="welcome-panel">
          <div><div className="overline"><Sparkles size={14}/> YOUR SPACE ON THE INTERNET</div><h1>Hi, I’m Erdinus<span>.</span></h1><p>Informatics graduate, curious builder, and someone who enjoys turning ideas into useful digital things.</p><div className="welcome-actions"><button className="btn-primary" onClick={() => jump("work")}>Explore my work <ArrowUpRight size={16}/></button><button className="btn-secondary" onClick={() => jump("about")}>A little about me</button></div></div>
          <div className="welcome-graphic"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="graphic-core">E<span>.</span></div><span className="graphic-caption">BUILD · EXPLORE · DOCUMENT</span></div>
        </section>

        <section className="metric-grid" aria-label="Website overview">
          <article className="metric-card"><div className="metric-top"><span>SELECTED PROJECTS</span><BriefcaseBusiness size={16}/></div><strong>{String(projects.length).padStart(2,"0")}</strong><small><span className="metric-positive"><ArrowUpRight size={12}/> Active</span> things I’ve built</small></article>
          <article className="metric-card"><div className="metric-top"><span>JOURNAL NOTES</span><BookOpen size={16}/></div><strong>{String(posts.length).padStart(2,"0")}</strong><small>Thoughts & reflections</small></article>
          <article className="metric-card"><div className="metric-top"><span>LAB EXPERIMENTS</span><FlaskConical size={16}/></div><strong>{String(lab.length).padStart(2,"0")}</strong><small>Ideas in progress</small></article>
          <article className="metric-card metric-status"><div className="metric-top"><span>CURRENT STATUS</span><Activity size={16}/></div><strong className="status-word"><i/> Exploring</strong><small>Learning something new every day</small></article>
        </section>

        <section id="about" className="content-section">
          <div className="section-title"><div><span className="section-kicker">01 / PROFILE</span><h2>A little about me</h2></div><span className="section-hint">THE PERSON BEHIND THE SCREEN</span></div>
          <div className="about-card"><div className="about-monogram">E<span>.</span></div><div className="about-copy"><h3>Part builder, part observer.</h3><p>I’m an Informatics graduate based in Yogyakarta, Indonesia. My interests sit somewhere between software development, digital products, and the systems people use every day.</p><p>Outside of writing code, I work with operational and financial processes. That mix keeps me curious about how technology can make ordinary work feel a little simpler.</p><div className="skill-pills"><span>Web development</span><span>Digital products</span><span>Systems & operations</span><span>Finance operations</span></div></div><a className="card-arrow" href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile"><ArrowUpRight size={18}/></a></div>
        </section>

        <section id="work" className="content-section">
          <div className="section-title"><div><span className="section-kicker">02 / SELECTED WORK</span><h2>Things I’ve put into motion</h2></div><span className="section-hint">{projects.length} PROJECTS</span></div>
          <div className="project-grid">{projects.map((p, i) => <article className="project-card" key={p.id}><div className="project-card-head"><span className="project-index">0{i+1}</span><span className="project-category">{p.category || "PROJECT"}</span></div><div className="project-symbol">{p.title.slice(0,1)}</div><h3>{p.title}</h3><p>{p.description}</p><div className="project-card-foot"><span>{p.url ? "LIVE PROJECT" : "SELECTED WORK"}</span>{p.url ? <a href={p.url} target="_blank" rel="noreferrer" aria-label={`Open ${p.title}`}><ArrowUpRight size={17}/></a> : <span className="no-link">IN PROGRESS</span>}</div></article>)}</div>
          {projects.length === 0 && <div className="empty-state">Projects will appear here soon.</div>}
        </section>

        <section id="journal" className="content-section">
          <div className="section-title"><div><span className="section-kicker">03 / JOURNAL</span><h2>Notes from the process</h2></div><span className="section-hint">THOUGHTS & REFLECTIONS</span></div>
          <div className="journal-card">{posts.map(post => <article className="journal-entry" key={post.id}><div className="journal-date">{post.created_at ? new Date(post.created_at).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}) : "NOTE"}</div><div><h3>{post.title}</h3><p>{post.description}</p></div>{post.url ? <a href={post.url} target="_blank" rel="noreferrer"><ArrowUpRight size={17}/></a> : <span className="journal-dash">—</span>}</article>)}{posts.length === 0 && <p className="empty-state">Belum ada tulisan yang diterbitkan.</p>}</div>
        </section>

        <section id="lab" className="content-section">
          <div className="section-title"><div><span className="section-kicker">04 / THE LAB</span><h2>Experiments & explorations</h2></div><span className="section-hint">WORK IN PROGRESS</span></div>
          <div className="lab-grid">{lab.map((item, i) => <article className="lab-card" key={item.id}><div className="lab-card-top"><span>EXPERIMENT 0{i+1}</span><FlaskConical size={17}/></div><h3>{item.title}</h3><p>{item.description}</p><span className="lab-tag">{item.category || "Exploration"}</span></article>)}</div>
          {lab.length === 0 && <div className="empty-state">Experiments will appear here soon.</div>}
        </section>

        <section id="now" className="now-card"><div><span className="section-kicker">05 / NOW</span><h2>Building useful things.<br/><em>Learning as I go.</em></h2><p>Currently focused on improving my craft in web development, exploring product ideas, and documenting the process.</p></div><div className="now-side"><span className="now-pulse"/><b>Currently exploring</b><small>2026 — PRESENT</small><span className="now-decoration">E.</span></div></section>

        <footer className="dashboard-footer"><a className="footer-brand" href="#overview">ERDINUS<span>®</span></a><span>A SPACE TO BUILD, EXPLORE, AND DOCUMENT.</span><span>© {new Date().getFullYear()} ERDINUS</span><a href="#overview">BACK TO TOP ↑</a></footer>
      </main>
    </div>
    {loading && <div className="loading-toast">Syncing content…</div>}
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
