import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabaseReady = Boolean(url && key && !url.includes("YOUR_PROJECT_ID") && !key.includes("YOUR_SUPABASE"));
export const supabase = supabaseReady ? createClient(url!, key!) : null;

export type ContentKind = "projects" | "posts" | "lab_entries";
export type ContentItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category?: string | null;
  url?: string | null;
  cover_image?: string | null;
  published?: boolean;
  content?: string | null;
  published_at?: string | null;
  created_at?: string;
};

export const demoProjects: ContentItem[] = [
  { id: "p1", title: "ERDIXO", slug: "erdixo", description: "Kumpulan alat digital praktis untuk pekerjaan kreatif sehari-hari.", category: "Digital tools", url: "https://erdixo.pages.dev", published: true },
  { id: "p2", title: "MONTRA", slug: "montra", description: "Web pencatatan keuangan pribadi agar keputusan soal uang sehari-hari lebih jelas.", category: "Finance", url: "https://www.montra.my.id/", published: true }
];
