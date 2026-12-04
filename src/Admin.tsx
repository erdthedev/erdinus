import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, LockKeyhole, LogOut, Moon, Plus, Pencil, Sun, Trash2 } from "lucide-react";
import { supabase, supabaseReady } from "./lib";
import type { ContentItem, ContentKind } from "./lib";

const emptyForm = { title: "", slug: "", description: "", content: "", category: "", url: "", cover_image: "", published: false };
const labels: Record<ContentKind, string> = { projects: "Projects", posts: "Journal", lab_entries: "Lab" };

export default function Admin({dark,setDark}:{dark:boolean;setDark:(v:boolean)=>void}) {
  const [session,setSession] = useState<any>(undefined);
  const [allowed,setAllowed] = useState(false);
  const [checking,setChecking] = useState(true);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [kind,setKind] = useState<ContentKind>("projects");
  const [items,setItems] = useState<ContentItem[]>([]);
  const [editing,setEditing] = useState<ContentItem|null>(null);
  const [form,setForm] = useState(emptyForm);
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
      if (supabase && session===undefined) return;
      setChecking(true);
      if (!supabase || !session?.user) {setAllowed(false);setChecking(false);return;}
      const {data,error:err}=await supabase.from("admin_users").select("user_id").eq("user_id",session.user.id).maybeSingle();
      if(live){setAllowed(Boolean(data)&&!err);setChecking(false);}
    };
    void check();
    return ()=>{live=false;};
  },[session]);
  const resetForm=()=>{setEditing(null);setForm(emptyForm);};
  const loadItems=async()=>{
    if(!supabase||!allowed)return;
    const {data,error:err}=await supabase.from(kind).select("*").order("created_at",{ascending:false});
    if(err){setError(err.message);return;}
    setItems((data||[]) as ContentItem[]);
  };
  useEffect(()=>{setItems([]);setError("");setNotice("");resetForm();void loadItems();},[kind,allowed]);
  const login=async(e:FormEvent)=>{
    e.preventDefault();setError("");
    if(!supabase){setError("Supabase belum dikonfigurasi. Tambahkan environment variables di Cloudflare Pages.");return;}
    const {error:err}=await supabase.auth.signInWithPassword({email,password});
    if(err)setError(err.message);
  };
  const save=async(e:FormEvent)=>{
    e.preventDefault();if(!supabase)return;setBusy(true);setError("");
    const slug=slugify(form.slug||form.title);
    if(!slug){setBusy(false);setError("Slug harus berisi huruf atau angka.");return;}
    const {content,...base}=form;
    const payload={...base,slug,updated_at:new Date().toISOString(),
      ...(kind!=="projects"&&{content}),
      ...(kind==="posts"&&form.published&&!editing?.published_at&&{published_at:new Date().toISOString()})};
    const result=editing?await supabase.from(kind).update(payload).eq("id",editing.id):await supabase.from(kind).insert(payload);
    setBusy(false);
    if(result.error){setError(result.error.message);return;}
    setNotice("Konten berhasil disimpan.");resetForm();void loadItems();
  };
  const startEdit=(item:ContentItem)=>{
    setEditing(item);setForm({title:item.title,slug:item.slug,description:item.description,content:item.content||"",category:item.category||"",url:item.url||"",cover_image:item.cover_image||"",published:Boolean(item.published)});
  };
  const remove=async(id:string)=>{
    if(!supabase||!window.confirm("Hapus konten ini?"))return;
    const {error:err}=await supabase.from(kind).delete().eq("id",id);
    if(err)setError(err.message);else{if(editing?.id===id)resetForm();setNotice("Konten dihapus.");void loadItems();}
  };
  const logout=async()=>{await supabase?.auth.signOut();setSession(null);setAllowed(false);};
  if(checking)return <div className="admin-screen"><p>Memeriksa sesi…</p></div>;
  if(!session||!allowed)return <div className="admin-screen"><div className="admin-login"><a className="brand" href="/"><span className="brand-mark">E.</span><span>ERDINUS<small>PERSONAL SPACE</small></span></a><div className="login-icon"><LockKeyhole/></div><span className="section-kicker">PRIVATE AREA / ADMIN</span><h1>Welcome<br/><em>back.</em></h1><p>Masuk untuk mengelola konten website.</p>{!supabaseReady&&<div className="notice warning">Supabase belum terhubung. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Cloudflare Pages, lalu deploy ulang.</div>}<form onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="btn-primary" type="submit">Sign in <ArrowUpRight size={16}/></button></form>{error&&<p className="error-text" role="alert">{error}</p>}{session&&!allowed&&<p className="error-text">Akun ini belum terdaftar sebagai admin. <button className="plain-btn" onClick={logout}>Keluar</button></p>}<a className="back-link" href="/">← Back to website</a></div></div>;
  return <div className="admin-shell"><header className="admin-top"><a className="brand" href="/"><span className="brand-mark">E.</span><span>ERDINUS<small>CONTENT STUDIO</small></span></a><span className="section-kicker">CONTENT MANAGEMENT</span><div><button className="theme-toggle" onClick={()=>setDark(!dark)} aria-label="Ganti tema">{dark?<Sun/>:<Moon/>}</button><button className="theme-toggle" onClick={logout} aria-label="Sign out"><LogOut/></button></div></header><div className="admin-layout"><aside className="admin-sidebar"><span className="section-kicker">WORKSPACE</span>{(Object.keys(labels) as ContentKind[]).map(k=><button className={kind===k?"active":""} key={k} onClick={()=>setKind(k)}>{labels[k]}</button>)}<a href="/">← View website</a></aside><main className="admin-main"><div className="admin-heading"><div><span className="section-kicker">MANAGE CONTENT</span><h1>{labels[kind]}</h1></div><button className="btn-primary" onClick={resetForm}><Plus size={16}/> New item</button></div>{notice&&<div className="notice">{notice}</div>}{error&&<p className="error-text">{error}</p>}<div className="admin-content-grid"><section className="admin-items">{items.map(item=><article className="admin-item" key={item.id}><div><span className={item.published?"publish-state published":"publish-state"}>{item.published?"Published":"Draft"}</span><h3>{item.title}</h3><p>{item.description}</p></div><div className="admin-item-actions"><button className="theme-toggle" onClick={()=>startEdit(item)} aria-label="Edit"><Pencil size={16}/></button><button className="theme-toggle danger" onClick={()=>void remove(item.id)} aria-label="Delete"><Trash2 size={16}/></button></div></article>)}{items.length===0&&<p className="empty-state">Belum ada konten. Tambahkan item pertama.</p>}</section><form className="editor-form" onSubmit={save}><span className="section-kicker">{editing?"EDIT ITEM":"NEW ITEM"}</span><h2>{editing?"Update content":"Create content"}</h2><label>Title<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></label><label>Slug<input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="otomatis-dari-judul"/></label><label>Description<textarea rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required/></label>{kind!=="projects"&&<label>Isi tulisan<textarea rows={12} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} placeholder="Pisahkan paragraf dengan baris kosong"/></label>}<label>Category<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>Link / URL<input type="url" value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://"/></label><label>Cover image URL<input type="url" value={form.cover_image} onChange={e=>setForm({...form,cover_image:e.target.value})} placeholder="https://"/></label><label className="check-label"><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Publish immediately</label><button className="btn-primary" disabled={busy} type="submit">{busy?"Saving…":"Save content"} <ArrowUpRight size={16}/></button>{editing&&<button className="plain-btn" type="button" onClick={resetForm}>Cancel edit</button>}</form></div></main></div></div>;
}
function slugify(s:string){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
