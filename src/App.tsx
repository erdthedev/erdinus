import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, Github, Linkedin, Menu, Moon, Sun, X, LockKeyhole, LogOut, Plus, Pencil, Trash2 } from "lucide-react";
import { demoLab, demoPosts, demoProjects, supabase, supabaseReady } from "./lib";
import type { ContentItem, ContentKind } from "./lib";

const nav = [{ label: "About", id: "about" }, { label: "Work", id: "work" }, { label: "Journal", id: "journal" }, { label: "Lab", id: "lab" }, { label: "Now", id: "now" }];

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("erdinus-theme") === "dark");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState<ContentItem[]>(demoProjects);
  const [posts, setPosts] = useState<ContentItem[]>(demoPosts);
  const [lab, setLab] = useState<ContentItem[]>(demoLab);
  const [loading, setLoading] = useState(false);
  const isAdminPath = window.location.pathname.startsWith("/admin");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("erdinus-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      const [p, a, l] = await Promise.all([
        supabase!.from("projects").select("*").eq("published", true).order("sort_order").order("created_at", { ascending: false }),
        supabase!.from("posts").select("*").eq("published", true).order("published_at", { ascending: false }),
        supabase!.from("lab_entries").select("*").eq("published", true).order("created_at", { ascending: false })
      ]);
      if (active) {
        if (!p.error && p.data) setProjects(p.data as ContentItem[]);
        if (!a.error && a.data) setPosts(a.data as ContentItem[]);
        if (!l.error && l.data) setLab(l.data as ContentItem[]);
        setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  if (isAdminPath) return <Admin dark={dark} setDark={setDark} />;
  return <div className="site-shell">
    <header className="topbar wrap">
      <a className="wordmark" href="#top" aria-label="Erdinus home">ERDINUS<span>®</span></a>
      <nav className="desktop-nav">{nav.map(n => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}</nav>
      <div className="top-actions">
        <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
        <a className="contact-pill" href="#contact">Let’s talk <ArrowUpRight size={15}/></a>
        <button className="icon-btn mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>
    {mobileOpen && <nav className="mobile-nav">{nav.map(n => <a key={n.id} href={`#${n.id}`} onClick={() => setMobileOpen(false)}>{n.label}</a>)}<a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a></nav>}
    <main id="top">
      <section className="hero wrap">
        <div className="eyebrow"><span className="status-dot"/> PERSONAL WEBSITE <span className="mono">/ EST. 2026</span></div>
        <h1>A space to <em>build,</em><br/>explore & document.</h1>
        <div className="hero-bottom">
          <p className="hero-copy">Hi, I’m Erdinus — an informatics graduate interested in technology, thoughtful systems, and the little details that make things work.</p>
          <a className="round-link" href="#about" aria-label="Scroll to about"><ArrowDown size={20}/></a>
        </div>
        <div className="hero-index mono"><span>01 — INTRODUCTION</span><span>YOGYAKARTA, INDONESIA</span></div>
      </section>

      <section className="intro-band"><div className="wrap intro-grid"><span className="section-no mono">A NOTE</span><p>I like turning ideas into useful things — from digital products and internal tools to notes about what I’m learning along the way.</p><span className="intro-mark">✳</span></div></section>

      <section id="about" className="section wrap">
        <SectionHead number="01" label="A LITTLE ABOUT ME" title="Curious by nature."/>
        <div className="about-grid">
          <p className="display-copy">Part builder,<br/>part <em>observer.</em></p>
          <div className="about-body"><p>I’m an Informatics graduate based in Yogyakarta, Indonesia. My interests sit somewhere between software development, digital products, and the systems people use every day.</p><p>Outside of writing code, I work with operational and financial processes. That mix keeps me curious about how technology can make ordinary work feel a little simpler.</p><div className="text-link-row"><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer">More about me <ArrowUpRight size={15}/></a><span className="mono">INFORMATICS / SYSTEMS / DESIGN</span></div></div>
        </div>
      </section>

      <section id="work" className="section wrap">
        <SectionHead number="02" label="SELECTED WORK" title="Things I’ve put into motion."/>
        <div className="section-note"><span>Selected projects & ongoing work</span><span className="mono">{String(projects.length).padStart(2,"0")} PROJECTS</span></div>
        <div className="project-list">{projects.map((p,i)=><article className="project-row" key={p.id}><span className="project-number mono">{String(i+1).padStart(2,"0")}</span><div className="project-main"><h3>{p.title}</h3><p>{p.description}</p><span className="tag">{p.category || "Project"}</span></div><a className="project-arrow" href={p.url || "#contact"} target={p.url ? "_blank" : undefined} rel="noreferrer" aria-label={`Open ${p.title}`}><ArrowUpRight/></a></article>)}</div>
      </section>

      <section id="journal" className="section journal-section"><div className="wrap"><SectionHead number="03" label="JOURNAL" title="Thoughts along the way."/><div className="journal-list">{posts.map((p)=><a className="journal-row" href={p.url || `#journal-${p.slug}`} key={p.id}><span className="mono journal-date">{p.created_at ? new Date(p.created_at).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}) : "NOTE"}</span><div><h3>{p.title}</h3><p>{p.description}</p></div><ArrowUpRight size={19}/></a>)}</div>{posts.length===0&&<p className="muted">Belum ada tulisan yang diterbitkan.</p>}</div></section>

      <section id="lab" className="section wrap"><SectionHead number="04" label="THE LAB" title="A place for unfinished ideas."/><div className="lab-grid">{lab.map((item,i)=><article className="lab-card" key={item.id}><div className="lab-card-top"><span className="mono">EXPERIMENT / {String(i+1).padStart(2,"0")}</span><ArrowUpRight size={17}/></div><h3>{item.title}</h3><p>{item.description}</p><span className="tag">{item.category || "Exploration"}</span></article>)}</div></section>

      <section id="now" className="now-band"><div className="wrap now-grid"><span className="mono section-no">05 / NOW</span><div><div className="now-status"><span className="status-dot"/> CURRENTLY EXPLORING</div><h2>Building useful things.<br/><em>Learning as I go.</em></h2><p>Currently focused on improving my craft in web development, exploring product ideas, and documenting the process.</p></div><span className="now-year mono">2026<br/>— PRESENT</span></div></section>

      <section id="contact" className="section wrap contact-section"><span className="mono section-no">06 / CONTACT</span><div className="contact-grid"><h2>Have something<br/>in <em>mind?</em></h2><div><p>Always open to thoughtful conversations, interesting collaborations, and ideas worth exploring.</p><a className="contact-link" href="https://github.com/erdthedev" target="_blank" rel="noreferrer">Find me on GitHub <ArrowUpRight/></a><div className="social-links"><a href="https://github.com/erdthedev" target="_blank" rel="noreferrer"><Github size={17}/> GitHub</a><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a></div></div></div></section>
    </main>
    <footer className="footer wrap"><a className="wordmark" href="#top">ERDINUS<span>®</span></a><span className="mono">A SPACE TO BUILD, EXPLORE, AND DOCUMENT.</span><span className="mono">© {new Date().getFullYear()} ERDINUS</span></footer>
    {loading && <span className="loading-indicator">Updating content…</span>}
  </div>;
}

function SectionHead({number,label,title}:{number:string;label:string;title:string}) {
  return <div className="section-head"><div className="section-meta mono"><span>{number}</span><span>{label}</span></div><h2>{title}</h2></div>;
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
    if(!supabase){setError("Supabase belum dikonfigurasi. Isi file environment terlebih dahulu.");return;}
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
  if(!session||!allowed)return <div className="admin-screen"><div className="admin-login"><a className="wordmark" href="/">ERDINUS<span>®</span></a><div className="login-icon"><LockKeyhole/></div><span className="mono">PRIVATE AREA / ADMIN</span><h1>Welcome<br/><em>back.</em></h1><p>Masuk untuk mengelola konten website.</p>{!supabaseReady&&<div className="notice warning">Supabase belum terhubung. Lengkapi konfigurasi environment terlebih dahulu.</div>}<form onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="primary-btn" type="submit">Sign in <ArrowUpRight size={16}/></button></form>{error&&<p className="error-text">{error}</p>}<a className="back-link" href="/">← Back to website</a></div></div>;
  return <div className="admin-shell"><header className="admin-top"><a className="wordmark" href="/">ERDINUS<span>®</span></a><span className="mono">CONTENT MANAGEMENT</span><div><button className="icon-btn" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button><button className="icon-btn" onClick={logout} aria-label="Sign out"><LogOut/></button></div></header><div className="admin-layout"><aside className="admin-sidebar"><span className="mono">WORKSPACE</span>{(["projects","posts","lab_entries"] as ContentKind[]).map(k=><button className={kind===k?"active":""} key={k} onClick={()=>{setKind(k);setEditing(null);}}>{k==="projects"?"Projects":k==="posts"?"Journal":"Lab"}</button>)}<a href="/">← View website</a></aside><main className="admin-main"><div className="admin-heading"><div><span className="mono">MANAGE CONTENT</span><h1>{heading}</h1></div><button className="primary-btn" onClick={()=>{setEditing(null);setForm({title:"",slug:"",description:"",category:"",url:"",cover_image:"",published:true});}}><Plus size={16}/> New item</button></div>{notice&&<div className="notice">{notice}</div>}{error&&<p className="error-text">{error}</p>}<div className="admin-content-grid"><section className="admin-items">{items.map(item=><article className="admin-item" key={item.id}><div><span className={`publish-state ${item.published?"published":""}`}>{item.published?"Published":"Draft"}</span><h3>{item.title}</h3><p>{item.description}</p></div><div className="admin-item-actions"><button className="icon-btn" onClick={()=>startEdit(item)} aria-label="Edit"><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>void remove(item.id)} aria-label="Delete"><Trash2 size={16}/></button></div></article>)}{items.length===0&&<p className="muted">Belum ada konten. Tambahkan item pertama.</p>}</section><form className="editor-form" onSubmit={save}><span className="mono">{editing?"EDIT ITEM":"NEW ITEM"}</span><h2>{editing?"Update content":"Create content"}</h2><label>Title<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></label><label>Slug<input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="otomatis-dari-judul"/></label><label>Description<textarea rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required/></label><label>Category<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>Link / URL<input type="url" value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://"/></label><label>Cover image URL<input type="url" value={form.cover_image} onChange={e=>setForm({...form,cover_image:e.target.value})} placeholder="https://"/></label><label className="check-label"><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Publish immediately</label><button className="primary-btn" disabled={busy} type="submit">{busy?"Saving…":"Save content"} <ArrowUpRight size={16}/></button>{editing&&<button className="plain-btn" type="button" onClick={()=>setEditing(null)}>Cancel edit</button>}</form></div></main></div></div>;
}
function slugify(s:string){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
export default App;