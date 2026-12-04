import { useEffect, useState, type FormEvent } from "react";
import { defaultProfile, supabase } from "./lib";
import type { ContentItem } from "./lib";

type Field = [key: string, label: string, type?: "area" | "url" | "number" | "email" | "section"];
type Tab = { label: string; table: string; fields: Field[] };

const writing: Field[] = [["title", "Judul"], ["slug", "Slug (kosongkan agar otomatis)"], ["description", "Ringkasan", "area"], ["content", "Isi tulisan (pisahkan paragraf dengan baris kosong)", "area"], ["category", "Kategori"], ["url", "Tautan terkait", "url"], ["cover_image", "URL gambar sampul", "url"]];
const tabs: Tab[] = [
  { label: "Tulisan", table: "posts", fields: writing },
  { label: "Proyek", table: "projects", fields: [["title", "Nama proyek"], ["slug", "Slug (kosongkan agar otomatis)"], ["description", "Deskripsi", "area"], ["category", "Kategori"], ["url", "Link proyek", "url"], ["cover_image", "URL screenshot", "url"], ["sort_order", "Urutan", "number"]] },
  { label: "Lab", table: "lab_entries", fields: writing },
  { label: "Riwayat & skill", table: "entries", fields: [["section", "Bagian", "section"], ["title", "Judul (tempat, sekolah, kelompok skill, atau sertifikat)"], ["subtitle", "Jabatan / jurusan"], ["period", "Periode"], ["description", "Keterangan (untuk skill: daftar dipisah koma)", "area"], ["url", "Link sertifikat", "url"], ["sort_order", "Urutan", "number"]] },
  { label: "Profil", table: "profile", fields: [["name", "Nama"], ["headline", "Judul singkat"], ["intro", "Perkenalan", "area"], ["about", "Tentang saya", "area"], ["location", "Lokasi"], ["email", "Email", "email"], ["github", "GitHub", "url"], ["linkedin", "LinkedIn", "url"], ["photo_url", "URL foto", "url"]] }
];
const sections = { experience: "Pengalaman", education: "Pendidikan", skill: "Skill", certification: "Sertifikasi" };
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function Admin({ dark, setDark }: { dark: boolean; setDark: (v: boolean) => void }) {
  const [userId, setUserId] = useState<string | null | undefined>(supabase ? undefined : null);
  const [allowed, setAllowed] = useState<boolean | undefined>(undefined);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(tabs[0]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }: any) => setUserId(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e: unknown, s: any) => setUserId(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setAllowed(undefined);
    if (!supabase || !userId) return;
    let alive = true;
    supabase.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle()
      .then(({ data }: any) => { if (alive) setAllowed(Boolean(data)); });
    return () => { alive = false; };
  }, [userId]);

  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const result = await supabase!.auth.signInWithPassword({ email: String(data.get("email")), password: String(data.get("password")) });
    if (result.error) setError(result.error.message);
  };
  const logout = () => void supabase?.auth.signOut();

  if (userId === undefined || (userId && allowed === undefined)) return <div className="login"><p>Memeriksa sesi…</p></div>;
  if (!userId || !allowed) return <div className="login">
    <h1>Masuk admin</h1>
    {!supabase && <p className="notice">Supabase belum terhubung. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY, lalu deploy ulang.</p>}
    {userId ? <><p className="error">Akun ini belum terdaftar sebagai admin.</p><button className="button" onClick={logout}>Keluar</button></> :
      <form onSubmit={login}>
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required /></label>
        <button className="button" disabled={!supabase}>Masuk</button>
      </form>}
    {error && <p className="error" role="alert">{error}</p>}
    <a href="/">← Kembali ke website</a>
  </div>;

  return <div className="admin">
    <header className="top">
      <a className="logo" href="/">Lihat website ↗</a>
      <button className="chip" onClick={() => setDark(!dark)}>{dark ? "Terang" : "Gelap"}</button>
      <button className="chip" onClick={logout}>Keluar</button>
    </header>
    <div className="tabs">{tabs.map(t => <button key={t.table} className={t === tab ? "chip active" : "chip"} onClick={() => setTab(t)}>{t.label}</button>)}</div>
    <Editor key={tab.table} tab={tab} />
  </div>;
}

// Satu editor untuk semua tab. `key` di atas membuat form selalu bersih saat pindah tab.
function Editor({ tab }: { tab: Tab }) {
  const single = tab.table === "profile";
  const blank = (): Record<string, any> => ({
    ...Object.fromEntries(tab.fields.map(([k, , type]) => [k, type === "number" ? 0 : type === "section" ? "experience" : ""])),
    ...(!single && { published: false })
  });
  const [items, setItems] = useState<ContentItem[]>([]);
  const [form, setForm] = useState<Record<string, any>>(single ? { ...defaultProfile } : blank);
  const [editing, setEditing] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(!single);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const pick = (item: any) => Object.fromEntries(Object.entries(blank()).map(([k, v]) => [k, item[k] ?? v]));
  const reset = () => { setEditing(null); setForm(blank()); };

  const load = async () => {
    if (single) {
      const { data, error: err } = await supabase!.from("profile").select("*").maybeSingle();
      if (err) return setError(err.message);
      if (data) setForm(pick(data));
      return setReady(true);
    }
    const { data, error: err } = await supabase!.from(tab.table).select("*").order("created_at", { ascending: false });
    if (err) return setError(err.message);
    setItems(data as ContentItem[]);
  };
  useEffect(() => { void load(); }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(""); setNotice("");
    const payload: Record<string, any> = { ...form, updated_at: new Date().toISOString() };
    if ("slug" in form) {
      payload.slug = slugify(form.slug || form.title);
      if (!payload.slug) { setBusy(false); return setError("Slug harus berisi huruf atau angka."); }
    }
    if (tab.table === "posts" && form.published && !editing?.published_at) payload.published_at = new Date().toISOString();
    const table = supabase!.from(tab.table);
    const result = single ? await table.upsert({ ...payload, id: 1 }) : editing ? await table.update(payload).eq("id", editing.id) : await table.insert(payload);
    setBusy(false);
    if (result.error) return setError(result.error.message);
    setNotice("Tersimpan.");
    if (!single) { reset(); void load(); }
  };

  const remove = async (item: ContentItem) => {
    if (!window.confirm(`Hapus "${item.title}"?`)) return;
    const { error: err } = await supabase!.from(tab.table).delete().eq("id", item.id);
    if (err) return setError(err.message);
    if (editing?.id === item.id) reset();
    setNotice("Dihapus.");
    void load();
  };

  return <div className={single ? "editor single" : "editor"}>
    <form onSubmit={save}>
      <h2>{single ? "Edit profil" : editing ? "Edit" : "Tambah baru"}</h2>
      {tab.fields.map(([k, label, type]) => <label key={k}>{label}
        {type === "area" ? <textarea rows={k === "content" ? 14 : 4} value={form[k] ?? ""} onChange={e => setForm({ ...form, [k]: e.target.value })} />
          : type === "section" ? <select value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}>{Object.entries(sections).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          : <input type={type ?? "text"} required={k === "title" || k === "name"} value={form[k] ?? ""} onChange={e => setForm({ ...form, [k]: type === "number" ? Number(e.target.value) : e.target.value })} />}
      </label>)}
      {!single && <label className="check"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} /> Terbitkan</label>}
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <button className="button" disabled={busy || !ready}>{busy ? "Menyimpan…" : "Simpan"}</button>
      {editing && <button type="button" className="chip" onClick={reset}>Batal</button>}
    </form>
    {!single && <div className="list">{items.map(item => <article key={item.id}>
      <p className="eyebrow">{item.published ? "Terbit" : "Draft"}{item.section && ` · ${sections[item.section]}`}</p>
      <h3>{item.title}</h3>
      <button className="chip" onClick={() => { setEditing(item); setForm(pick(item)); setNotice(""); window.scrollTo(0, 0); }}>Edit</button>{" "}
      <button className="chip" onClick={() => void remove(item)}>Hapus</button>
    </article>)}{items.length === 0 && <p className="muted">Belum ada isi.</p>}</div>}
  </div>;
}
