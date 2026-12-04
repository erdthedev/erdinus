import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, Github, Linkedin, LockKeyhole, LogOut, Menu, Moon, Plus, Pencil, Sun, Trash2, FlaskConical, X } from "lucide-react";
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

  return <div className="personal-site">
    <header className="site-header">
      <a className="site-wordmark" href="#home">ERDINUS<span>.</span></a>
      <button className="site-menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
      <nav className={mobileOpen ? "site-nav site-nav-open" : "site-nav"}>
        <a href="#home" onClick={() => setMobileOpen(false)}>Home</a>
        <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
        <a href="#projects" onClick={() => setMobileOpen(false)}>Portfolio</a>
        <a href="#journal" onClick={() => setMobileOpen(false)}>Journal</a>
        <a href="#lab" onClick={() => setMobileOpen(false)}>Lab</a>
        <a href="#contact" onClick={() => setMobileOpen(false)} className="nav-contact">Get in touch <ArrowUpRight size={14}/></a>
      </nav>
      <button className="site-theme" onClick={() => setDark(!dark)} aria-label="Toggle color theme">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button>
    </header>

    <main>
      <section className="personal-hero" id="home">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span/> INDEPENDENT DEVELOPER & DIGITAL EXPLORER</div>
          <h1>Building things<br/>for the <em>curious.</em></h1>
          <p className="hero-intro">Hi, I’m Erdinus — an informatics graduate who enjoys building digital products, exploring ideas, and making technology feel a little more human.</p>
          <div className="hero-links"><a className="hero-primary" href="#projects">Explore my work <ArrowUpRight size={16}/></a><a className="hero-text-link" href="#about">More about me <span>↗</span></a></div>
          <div className="hero-meta"><span>BASED IN YOGYAKARTA, INDONESIA</span><span>AVAILABLE FOR COLLABORATION</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract personal monogram artwork">
          <div className="hero-art-grid"/>
          <div className="hero-art-orbit orbit-a"/><div className="hero-art-orbit orbit-b"/>
          <div className="hero-art-letter">E<span>.</span></div>
          <div className="hero-art-note note-top">IDEAS INTO<br/>INTERFACES</div>
          <div className="hero-art-note note-bottom">EST. 2026<br/>YOGYAKARTA</div>
          <span className="hero-art-index">01 — 04</span>
        </div>
      </section>

      <div className="intro-strip"><span> A PERSONAL CORNER OF THE INTERNET </span><span>DEVELOPMENT · DESIGN · THOUGHTS · EXPERIMENTS</span></div>

      <section className="site-section about-section" id="about">
        <div className="section-aside"><span>01 / ABOUT</span><span>THE PERSON</span></div>
        <div className="section-main about-main">
          <div className="section-heading-row"><h2>A little context<br/><em>about me.</em></h2><span className="section-side-note">NOT JUST WHAT I BUILD,<br/>BUT WHY I BUILD IT.</span></div>
          <div className="about-columns"><p className="about-lead">I’m interested in the space between technology and everyday life — where thoughtful ideas become useful things.</p><div><p>I’m an Informatics graduate based in Yogyakarta, Indonesia. My background combines software development with hands-on experience in operational and financial administration.</p><p>I like learning how things work, finding ways to make them simpler, and documenting what I discover along the way. This website is where those different interests meet.</p><div className="about-socials"><a href="https://github.com/erdthedev" target="_blank" rel="noreferrer"><Github size={15}/> GitHub <ArrowUpRight size={13}/></a><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer"><Linkedin size={15}/> LinkedIn <ArrowUpRight size={13}/></a></div></div></div>
        </div>
      </section>

      <section className="site-section projects-section" id="projects">
        <div className="section-aside"><span>02 / PORTFOLIO</span><span>SELECTED WORK</span></div>
        <div className="section-main">
          <div className="section-heading-row"><h2>Things I’ve<br/><em>put into motion.</em></h2><p className="section-side-note">A SELECTION OF DIGITAL<br/>PRODUCTS & SIDE PROJECTS.</p></div>
          <div className="portfolio-grid">{projects.map((p,i)=><article className="portfolio-card" key={p.id}>
            <a className={i%2===0?"portfolio-visual visual-blue":"portfolio-visual visual-sand"} href={p.url || "#"} target={p.url?"_blank":undefined} rel={p.url?"noreferrer":undefined}>
              <span className="portfolio-count">0{i+1} / SELECTED PROJECT</span><span className="portfolio-glyph">{p.title.slice(0,1)}</span><span className="portfolio-open"><ArrowUpRight size={18}/></span>
            </a>
            <div className="portfolio-info"><div><span className="portfolio-type">{p.category || "DIGITAL PROJECT"}</span><h3>{p.title}</h3><p>{p.description}</p></div><span className="portfolio-year">2026</span></div>
          </article>)}</div>
          {projects.length===0&&<p className="site-empty">Projects will be added here soon.</p>}
        </div>
      </section>

      <section className="site-section journal-section" id="journal">
        <div className="section-aside"><span>03 / JOURNAL</span><span>WORDS & NOTES</span></div>
        <div className="section-main">
          <div className="section-heading-row"><h2>Thoughts along<br/><em>the way.</em></h2><span className="section-side-note">OCCASIONAL NOTES ON<br/>WORK, LIFE & CURIOSITY.</span></div>
          <div className="journal-list">{posts.map(post=><article className="journal-row" key={post.id}><span className="journal-date">{post.created_at?new Date(post.created_at).toLocaleDateString("en-US",{day:"2-digit",month:"short",year:"numeric"}):"NOTE"}</span><div><span className="journal-category">{post.category || "REFLECTION"}</span><h3>{post.title}</h3><p>{post.description}</p></div><a href={post.url || "#"} aria-label={`Read ${post.title}`}><ArrowUpRight size={18}/></a></article>)}</div>
          {posts.length===0&&<p className="site-empty">The first entry is still being written.</p>}
        </div>
      </section>

      <section className="site-section lab-section" id="lab">
        <div className="section-aside"><span>04 / THE LAB</span><span>IN PROGRESS</span></div>
        <div className="section-main">
          <div className="section-heading-row"><h2>A place to<br/><em>try things out.</em></h2><span className="section-side-note">SMALL EXPERIMENTS.<br/>OPEN-ENDED CURIOSITY.</span></div>
          <div className="lab-list">{lab.map((item,i)=><article className="lab-row" key={item.id}><span className="lab-number">0{i+1}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><span className="lab-category">{item.category || "EXPLORATION"}</span><FlaskConical size={18}/></article>)}</div>
        </div>
      </section>

      <section className="contact-panel" id="contact"><div><span className="contact-kicker">HAVE SOMETHING IN MIND?</span><h2>Let’s make<br/><em>something meaningful.</em></h2></div><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer">Get in touch <ArrowUpRight size={18}/></a><span className="contact-watermark">E.</span></section>
    </main>

    <footer className="site-footer"><a className="site-wordmark" href="#home">ERDINUS<span>.</span></a><span>A SPACE TO BUILD, EXPLORE, AND DOCUMENT.</span><div><a href="https://github.com/erdthedev" target="_blank" rel="noreferrer">GITHUB</a><a href="https://www.linkedin.com/in/erdinus-6b4a312a4/" target="_blank" rel="noreferrer">LINKEDIN</a><a href="/admin" aria-label="Admin login"><LockKeyhole size={13}/></a></div><small>© {new Date().getFullYear()} ERDINUS</small></footer>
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
